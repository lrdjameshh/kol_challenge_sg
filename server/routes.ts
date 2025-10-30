import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertChallengeSchema, registerUserSchema, registerWithSocialSchema, registerWithSocialApiSchema, loginUserSchema, insertPrizeSchema, insertPrizeDistributionSchema, insertSocialAccountSchema, createSocialAccountSchema, insertRestaurantRequestSchema, prizes, socialAccounts, users, posts } from "@shared/schema";
import { z } from "zod";
import { db } from "./db";
import { eq, count, sum, desc, sql, and, ne } from "drizzle-orm";
import { calculatePostPoints } from "./points-calculator";
import { ObjectStorageService, ObjectNotFoundError, objectStorageClient } from "./objectStorage";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { spawn } from "child_process";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { createMongoPost } from "./mongodb";

// Helper function to parse object path
function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");

  return {
    bucketName,
    objectName,
  };
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});




export async function registerRoutes(app: Express): Promise<Server> {


  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const registrationData = registerWithSocialApiSchema.parse(req.body);
      
      // Use database transaction to ensure atomicity
      const result = await db.transaction(async (tx) => {
        // Create user
        const { socialAccounts: socialAccountsData, ...userData } = registrationData;
        
        // Check if user already exists
        const existingUser = await tx.select().from(users).where(eq(users.email, userData.email));
        if (existingUser.length > 0) {
          throw new Error('User with this email already exists');
        }

        const hashedPassword = bcrypt.hashSync(userData.password, 10);
        const [user] = await tx
          .insert(users)
          .values({
            email: userData.email,
            password: hashedPassword,
            fullName: userData.fullName,
            nickname: userData.nickname,
            photo: userData.photo || null,
            name: userData.fullName, // For backward compatibility
          })
          .returning();
        
        // Create social accounts for the user
        for (const socialAccountData of socialAccountsData) {
          await tx.insert(socialAccounts).values({
            ...socialAccountData,
            userId: user.id,
            isActive: true
          });
        }
        
        return user;
      });
      
      // Auto-login after successful registration
      const session = await storage.createSession(result.id);
      
      const { password, ...userWithoutPassword } = result;
      res.status(201).json({ user: userWithoutPassword, token: session.token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid registration data", errors: error.errors });
      } else {
        res.status(400).json({ message: error instanceof Error ? error.message : "Registration failed" });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const credentials = loginUserSchema.parse(req.body);
      const result = await storage.loginUser(credentials);
      
      if (!result) {
        res.status(401).json({ message: "Invalid email or password" });
        return;
      }

      const { password, ...userWithoutPassword } = result.user;
      res.json({ user: userWithoutPassword, token: result.token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid login data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Login failed" });
      }
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        await storage.deleteSession(token);
      }
      res.json({ message: "Logout successful" });
    } catch (error) {
      res.status(500).json({ message: "Logout failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const session = await storage.getSessionByToken(token);
      if (!session) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
      }

      const user = await storage.getUser(session.userId);
      if (!user) {
        res.status(401).json({ message: "User not found" });
        return;
      }

      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  // Users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUser(id);
      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid user data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create user" });
      }
    }
  });

  // Profile photo upload endpoint
  app.post("/api/users/profile/photo", upload.single('photo'), async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const session = await storage.getSessionByToken(token);
      if (!session) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
      }

      if (!req.file) {
        res.status(400).json({ message: "No photo file uploaded" });
        return;
      }

      const user = await storage.getUser(session.userId);
      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }

      try {
        // Upload to object storage
        const objectStorage = new ObjectStorageService();
        const privateDir = objectStorage.getPrivateObjectDir();
        const filename = `profile-photos/${user.id}-${Date.now()}.${req.file.originalname.split('.').pop()}`;
        const fullPath = `${privateDir}/${filename}`;
        
        // Parse the path to get bucket and object name
        const { bucketName, objectName } = parseObjectPath(fullPath);
        const bucket = objectStorageClient.bucket(bucketName);
        const file = bucket.file(objectName);
        
        // Upload the file buffer directly
        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype,
          },
        });
        
        // Create the public URL for the uploaded file
        const photoUrl = `/objects/${filename}`;

        // Update user's photo in database
        await db.update(users)
          .set({ photo: photoUrl })
          .where(eq(users.id, user.id));

        res.json({ photoUrl });
      } catch (uploadError) {
        console.error('Photo upload error:', uploadError);
        res.status(500).json({ message: "Failed to upload photo to storage" });
      }
    } catch (error) {
      console.error('Profile photo upload error:', error);
      res.status(500).json({ message: "Failed to update profile photo" });
    }
  });


  // Serve photos from object storage
  app.get("/objects/:path(*)", async (req, res) => {
    try {
      const objectPath = req.params.path;
      const objectStorage = new ObjectStorageService();
      const privateDir = objectStorage.getPrivateObjectDir();
      const fullPath = `${privateDir}/${objectPath}`;
      
      // Parse the path to get bucket and object name
      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);
      
      // Check if file exists
      const [exists] = await file.exists();
      if (!exists) {
        res.status(404).json({ message: "Photo not found" });
        return;
      }
      
      // Stream the file
      const [metadata] = await file.getMetadata();
      res.set({
        'Content-Type': metadata.contentType || 'image/jpeg',
        'Cache-Control': 'public, max-age=3600'
      });
      
      file.createReadStream().pipe(res);
    } catch (error) {
      console.error('Error serving photo:', error);
      res.status(500).json({ message: "Failed to serve photo" });
    }
  });

  // Challenges
  app.get("/api/challenges", async (req, res) => {
    try {
      const challenges = await storage.getAllChallenges();
      res.json(challenges);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.get("/api/challenges/active", async (req, res) => {
    try {
      const challenges = await storage.getActiveChallenges();
      res.json(challenges);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active challenges" });
    }
  });

  app.get("/api/challenges/week/:week", async (req, res) => {
    try {
      const week = parseInt(req.params.week);
      const challenges = await storage.getChallengesByWeek(week);
      res.json(challenges);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch challenges for week" });
    }
  });

  app.get("/api/challenges/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const challenge = await storage.getChallenge(id);
      if (!challenge) {
        res.status(404).json({ message: "Challenge not found" });
        return;
      }
      res.json(challenge);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch challenge" });
    }
  });

  app.post("/api/challenges", async (req, res) => {
    try {
      const challengeData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(challengeData);
      res.status(201).json(challenge);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid challenge data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create challenge" });
      }
    }
  });

  // Posts
  app.get("/api/posts", async (req, res) => {
    try {
      const postsList = await db
        .select({
          id: posts.id,
          userId: posts.userId,
          challengeId: posts.challengeId,
          challengeName: posts.challengeName,
          platform: posts.platform,
          contentType: posts.contentType,
          socialAccountId: posts.socialAccountId,
          postUrl: posts.postUrl,
          photoUrl: posts.photoUrl,
          status: posts.status,
          views: posts.views,
          engagements: posts.engagements,
          earnings: posts.earnings,
          points: posts.points,
          rewards: posts.rewards,
          createdAt: posts.createdAt,
          customDescription: posts.customDescription,
          userName: users.fullName,

          socialAccountUsername: socialAccounts.username,
          socialAccountDisplayName: socialAccounts.displayName,
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .leftJoin(socialAccounts, eq(posts.socialAccountId, socialAccounts.id))
        .orderBy(desc(posts.createdAt));
      
      res.json(postsList);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  // Paginated posts endpoint for infinite scroll
  app.get("/api/posts/paginated", async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 0;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = page * limit;

      const postsList = await db
        .select({
          id: posts.id,
          userId: posts.userId,
          challengeId: posts.challengeId,
          challengeName: posts.challengeName,
          platform: posts.platform,
          contentType: posts.contentType,
          socialAccountId: posts.socialAccountId,
          postUrl: posts.postUrl,
          photoUrl: posts.photoUrl,
          status: posts.status,
          views: posts.views,
          engagements: posts.engagements,
          earnings: posts.earnings,
          points: posts.points,
          rewards: posts.rewards,
          createdAt: posts.createdAt,
          customDescription: posts.customDescription,
          userName: users.fullName,

          socialAccountUsername: socialAccounts.username,
          socialAccountDisplayName: socialAccounts.displayName,
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .leftJoin(socialAccounts, eq(posts.socialAccountId, socialAccounts.id))
        .orderBy(desc(posts.createdAt))
        .limit(limit + 1) // Get one extra to check if there are more
        .offset(offset);

      const hasMore = postsList.length > limit;
      const posts_data = hasMore ? postsList.slice(0, limit) : postsList;

      res.json({
        posts: posts_data,
        hasMore,
        page,
      });
    } catch (error) {
      console.error("Error fetching paginated posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const post = await storage.getPost(id);
      if (!post) {
        res.status(404).json({ message: "Post not found" });
        return;
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  app.get("/api/posts/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const posts = await storage.getPostsByUser(userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user posts" });
    }
  });

  // Video posts feed for mobile interface
  app.get("/api/posts/video-feed", async (req, res) => {
    try {
      const videoPosts = await db
        .select()
        .from(posts)
        .where(sql`${posts.contentType} = 'video' OR ${posts.platform} = 'TikTok'`)
        .orderBy(desc(posts.createdAt));
      
      res.json(videoPosts);
    } catch (error) {
      console.error("Error fetching video posts:", error);
      res.status(500).json({ message: "Failed to fetch video posts" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      console.log("Received post data:", req.body);
      let postData = insertPostSchema.parse(req.body);
      
      // Auto-assign default review social account for review content type
      if (postData.contentType === "review" && !postData.socialAccountId) {
        // Find or create default review account
        let reviewAccount = await db
          .select()
          .from(socialAccounts)
          .where(and(
            eq(socialAccounts.platform, "other"),
            eq(socialAccounts.username, "reviewshh")
          ))
          .limit(1);
          
        if (reviewAccount.length === 0) {
          // Find or create a system user first (use first available user as fallback)
          let systemUser = await db
            .select()
            .from(users)
            .where(eq(users.email, "system@hungryhub.com"))
            .limit(1);
            
          if (systemUser.length === 0) {
            // Get the first available user as a fallback
            const firstUser = await db
              .select()
              .from(users)
              .limit(1);
              
            if (firstUser.length === 0) {
              throw new Error("No users available to create system social account");
            }
            systemUser = firstUser;
          }
          
          // Create default review account with proper user reference
          const [newAccount] = await db
            .insert(socialAccounts)
            .values({
              userId: systemUser[0].id,
              platform: "other",
              username: "reviewshh",
              displayName: "HungryHub Review Platform",
              profileUrl: "https://reviewshh.com",
              createdForCampaign: false,
              isActive: true,
            })
            .returning();
          reviewAccount = [newAccount];
        }
        
        postData.socialAccountId = reviewAccount[0].id;
      }
      
      // Check for duplicate post URL (only if postUrl is provided)
      if (postData.postUrl) {
        const existingPost = await db
          .select()
          .from(posts)
          .where(eq(posts.postUrl, postData.postUrl))
          .limit(1);
        
        if (existingPost.length > 0) {
          const postUser = await db
            .select({ userName: users.fullName })
            .from(users)
            .where(eq(users.id, existingPost[0].userId))
            .limit(1);
          
          res.status(409).json({ 
            message: "This social media link has already been submitted",
            duplicatePost: {
              platform: existingPost[0].platform,
              challengeName: existingPost[0].challengeName,
              userName: postUser[0]?.userName || "Unknown",
              submittedAt: existingPost[0].createdAt
            }
          });
          return;
        }
      }
      
      const post = await storage.createPost(postData);
      
      // Write to MongoDB for external tool access (n8n, etc.)
      try {
        await createMongoPost({
          postId: post.id,
          userId: post.userId,
          challengeId: post.challengeId || undefined,
          challengeName: post.challengeName,
          platform: post.platform,
          contentType: post.contentType,
          socialAccountId: post.socialAccountId || undefined,
          postUrl: post.postUrl || undefined,
          photoUrl: post.photoUrl || undefined,
          status: post.status,
          views: post.views,
          engagements: post.engagements,
          earnings: post.earnings,
          points: post.points,
          rewards: post.rewards || undefined,
          createdAt: post.createdAt || new Date(),
          customDescription: post.customDescription || undefined,
          restaurantName: post.restaurantName || undefined,
        });
      } catch (mongoError) {
        // Don't fail the post creation if MongoDB write fails
        console.error('⚠️ Failed to write post to MongoDB (non-critical):', mongoError);
      }
      
      // Send webhook notification to external system
      try {
        const webhookUrl = process.env.KOL_WEBHOOK_URL;
        if (webhookUrl) {
          // Get user information for the webhook
          const user = await storage.getUser(post.userId);
          
          // Get social account information if available
          let socialAccount = null;
          if (post.socialAccountId) {
            const [account] = await db
              .select()
              .from(socialAccounts)
              .where(eq(socialAccounts.id, post.socialAccountId))
              .limit(1);
            socialAccount = account || null;
          }
          
          const webhookData = {
            postId: post.id,
            userId: post.userId,
            userName: user?.fullName || user?.name || 'Unknown',
            userEmail: user?.email,
            postUrl: post.postUrl,
            photoUrl: post.photoUrl,
            platform: post.platform,
            challengeId: post.challengeId,
            challengeName: post.challengeName,
            contentType: post.contentType,
            status: post.status,
            views: post.views,
            engagements: post.engagements,
            earnings: post.earnings,
            points: post.points,
            rewards: post.rewards,
            submittedAt: post.createdAt,
            customDescription: post.customDescription,
            restaurantName: post.restaurantName,
            socialAccount: socialAccount ? {
              platform: socialAccount.platform,
              username: socialAccount.username,
              displayName: socialAccount.displayName,
              profileUrl: socialAccount.profileUrl
            } : null
          };
          
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(webhookData)
          });
          
          if (response.ok) {
            console.log(`Webhook notification sent successfully for post ${post.id} to ${webhookUrl}`);
          } else {
            console.error(`Webhook failed with status ${response.status}:`, await response.text());
          }
        } else {
          console.log('No webhook URL configured (KOL_WEBHOOK_URL not set)');
        }
      } catch (webhookError) {
        // Don't fail the post creation if webhook fails
        console.error('Failed to send webhook notification:', webhookError);
      }
      
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log("Validation errors:", error.errors);
        res.status(400).json({ message: "Invalid post data", errors: error.errors });
      } else {
        console.error("Post creation error:", error);
        res.status(500).json({ message: "Failed to create post" });
      }
    }
  });

  // Webhook endpoint to receive analyzed data from external system - FIXED FIELD NAMES
  app.post("/api/webhooks/post-analysis", async (req, res) => {
    try {
      console.log('Received webhook data:', JSON.stringify(req.body, null, 2));
      
      // Handle array-wrapped data (webhook sends [{...}] instead of {...})
      const webhookData = Array.isArray(req.body) ? req.body[0] : req.body;
      
      // Use exact field names from webhook (no renaming)
      const {
        postID,
        postURL,
        postDate,
        views,
        comments,
        shares,
        saves,
        caption,
        transcript,
        CaptionLanguage,
        sentimentAnalysis,
        username,
        Engagements,
        social_media,
        "restaurant name": restaurantName
      } = webhookData;
      
      let existingPost;
      
      // Try to find post by ID first, then by URL if ID is missing  
      if (postID) {
        const postIdNumber = parseInt(postID);
        const result = await db
          .select()
          .from(posts)
          .where(eq(posts.id, postIdNumber))
          .limit(1);
        existingPost = result[0];
      } else if (postURL) {
        // Try to find by URL - check both the original URL and potential variations
        console.log('Looking for post with URL:', postURL);
        const result = await db
          .select()
          .from(posts)
          .where(eq(posts.postUrl, postURL))
          .limit(1);
        existingPost = result[0];
        
        // If not found with exact URL, try to find by URL pattern matching
        if (!existingPost) {
          const allPosts = await db
            .select()
            .from(posts)
            .where(ne(posts.postUrl, ''));
            
          // Try to match by extracting video ID from URLs
          const getVideoIdFromUrl = (url: string) => {
            const match = url.match(/video\/(\d+)/);
            return match ? match[1] : null;
          };
          
          const incomingVideoId = getVideoIdFromUrl(postURL);
          if (incomingVideoId) {
            existingPost = allPosts.find(post => {
              const postVideoId = getVideoIdFromUrl(post.postUrl || '');
              return postVideoId === incomingVideoId;
            });
          }
        }
      }
      
      if (!existingPost) {
        console.log('Post not found for URL:', postURL);
        res.status(404).json({ message: "Post not found", searchedUrl: postURL });
        return;
      }
      
      console.log('Found post:', existingPost.id, 'for URL:', postURL);
      
      // Prepare update data
      const updateData: any = {};
      
      // Update standardized URL if provided
      if (postURL && postURL !== existingPost.postUrl) {
        updateData.postUrl = postURL;
      }
      
      // Update social media metrics
      if (views !== undefined) updateData.views = views;
      if (comments !== undefined) updateData.comments = comments;
      if (shares !== undefined) updateData.shares = shares;
      if (saves !== undefined) updateData.saves = saves;
      if (Engagements !== undefined) updateData.engagements = Engagements;
      
      // Update post content data
      if (caption !== undefined) updateData.caption = caption;
      if (transcript !== undefined) updateData.transcript = transcript;
      if (CaptionLanguage !== undefined) updateData.captionLanguage = CaptionLanguage;
      if (sentimentAnalysis !== undefined) updateData.sentimentAnalysis = sentimentAnalysis;
      if (username !== undefined) updateData.username = username;
      if (restaurantName !== undefined) updateData.restaurantName = restaurantName;
      
      // Parse and update post date if provided
      if (postDate) {
        try {
          updateData.postDate = new Date(postDate);
        } catch (dateError) {
          console.error('Invalid postDate format:', postDate);
        }
      }
      
      // Convert string numbers to integers
      if (views !== undefined) updateData.views = parseInt(views) || 0;
      if (comments !== undefined) updateData.comments = parseInt(comments) || 0;
      if (shares !== undefined) updateData.shares = parseInt(shares) || 0;
      if (saves !== undefined) updateData.saves = parseInt(saves) || 0;
      if (Engagements !== undefined) updateData.engagements = parseInt(Engagements) || 0;
      
      // Only update if there's data to update
      if (Object.keys(updateData).length === 0) {
        console.log(`No updates to apply for post ${existingPost.id}`);
        res.json({ 
          success: true, 
          message: "No updates needed", 
          postId: existingPost.id
        });
        return;
      }

      // Update the post with analyzed data
      const [updatedPost] = await db
        .update(posts)
        .set(updateData)
        .where(eq(posts.id, existingPost.id))
        .returning();
      
      if (!updatedPost) {
        console.error(`Failed to update post ${existingPost.id}`);
        res.status(500).json({ message: "Failed to update post" });
        return;
      }
      
      console.log(`Post ${existingPost.id} updated with analyzed data:`, updateData);
      
      res.json({ 
        success: true, 
        message: "Post updated successfully", 
        postId: existingPost.id,
        originalUrl: existingPost.postUrl,
        updatedUrl: postURL,
        updatedFields: Object.keys(updateData)
      });
    } catch (error) {
      console.error("Error processing webhook data:", error);
      res.status(500).json({ message: "Failed to process webhook data" });
    }
  });

  app.patch("/api/posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { views, engagements } = req.body;
      
      if (views !== undefined || engagements !== undefined) {
        const updateData: any = {};
        if (views !== undefined) updateData.views = views;
        if (engagements !== undefined) updateData.engagements = engagements;
        
        const [updatedPost] = await db
          .update(posts)
          .set(updateData)
          .where(eq(posts.id, id))
          .returning();
        
        if (!updatedPost) {
          res.status(404).json({ message: "Post not found" });
          return;
        }
        
        res.json(updatedPost);
      } else {
        res.status(400).json({ message: "No valid fields to update" });
      }
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Failed to update post" });
    }
  });

  app.patch("/api/posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const post = await storage.updatePost(id, updates);
      res.json(post);
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update post" });
      }
    }
  });


  // Challenge leaderboard with posts
  app.get("/api/challenges/:challengeId/leaderboard", async (req, res) => {
    try {
      const challengeId = parseInt(req.params.challengeId);
      
      // Get challenge posts with user details (only approved posts)
      const challengePosts = await db
        .select({
          id: posts.id,
          userName: users.fullName,
          platform: posts.platform,
          postUrl: posts.postUrl,
          photoUrl: posts.photoUrl,
          contentType: posts.contentType,
          points: posts.points,
          views: posts.views,
          engagements: posts.engagements,
          socialAccountId: posts.socialAccountId,
          status: posts.status,
          createdAt: posts.createdAt
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(sql`${posts.challengeId} = ${challengeId} AND (${posts.status} = 'approved' OR ${posts.status} = 'validated')`)
        .orderBy(desc(posts.points));

      res.json({
        challengeId,
        posts: challengePosts
      });
    } catch (error) {
      console.error("Error fetching challenge leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch challenge leaderboard" });
    }
  });

  // Leaderboard
  app.get("/api/leaderboard/individual", async (req, res) => {
    try {
      const leaderboard = await storage.getIndividualLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch individual leaderboard" });
    }
  });

  app.get("/api/leaderboard/team", async (req, res) => {
    try {
      const leaderboard = await storage.getTeamLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch team leaderboard" });
    }
  });



  // Prizes
  app.get("/api/prizes", async (req, res) => {
    try {
      const prizes = await storage.getAllPrizes();
      res.json(prizes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prizes" });
    }
  });

  app.get("/api/prizes/week/:week", async (req, res) => {
    try {
      const week = parseInt(req.params.week);
      const prizes = await storage.getPrizesByWeek(week);
      res.json(prizes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prizes for week" });
    }
  });

  app.get("/api/prizes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const prize = await storage.getPrize(id);
      if (!prize) {
        res.status(404).json({ message: "Prize not found" });
        return;
      }
      res.json(prize);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prize" });
    }
  });

  app.post("/api/prizes", async (req, res) => {
    try {
      const prizeData = insertPrizeSchema.parse(req.body);
      const prize = await storage.createPrize(prizeData);
      res.status(201).json(prize);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid prize data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create prize" });
      }
    }
  });

  app.patch("/api/prizes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const prize = await storage.updatePrize(id, updates);
      res.json(prize);
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update prize" });
      }
    }
  });

  app.delete("/api/prizes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const prize = await storage.getPrize(id);
      if (!prize) {
        res.status(404).json({ message: "Prize not found" });
        return;
      }
      if (prize.isDistributed) {
        res.status(400).json({ message: "Cannot delete distributed prize" });
        return;
      }
      await db.delete(prizes).where(eq(prizes.id, id));
      res.json({ message: "Prize deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete prize" });
    }
  });

  app.post("/api/prizes/:id/distribute", async (req, res) => {
    try {
      const prizeId = parseInt(req.params.id);
      const { winnerId, winnerTeamId, notes } = req.body;
      const prize = await storage.distributePrize(prizeId, winnerId, notes);
      res.json(prize);
    } catch (error) {
      console.error("Prize distribution error:", error);
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to distribute prize", error: error instanceof Error ? error.message : String(error) });
      }
    }
  });

  // Prize Distributions
  app.get("/api/prize-distributions", async (req, res) => {
    try {
      const distributions = await storage.getAllPrizeDistributions();
      res.json(distributions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prize distributions" });
    }
  });

  app.get("/api/prize-distributions/week/:week", async (req, res) => {
    try {
      const week = parseInt(req.params.week);
      const distributions = await storage.getPrizeDistributionsByWeek(week);
      res.json(distributions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prize distributions for week" });
    }
  });

  app.post("/api/prize-distributions", async (req, res) => {
    try {
      const distributionData = insertPrizeDistributionSchema.parse(req.body);
      const distribution = await storage.createPrizeDistribution(distributionData);
      res.status(201).json(distribution);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid distribution data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create prize distribution" });
      }
    }
  });

  app.patch("/api/prize-distributions/:id/complete", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { adminUserId } = req.body;
      const distribution = await storage.completePrizeDistribution(id, adminUserId);
      res.json(distribution);
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to complete prize distribution" });
      }
    }
  });

  // Points System API
  app.get("/api/points-system", async (req, res) => {
    try {
      // Return the current tranche-based points system structure
      const trancheBasedSystem = [
        {
          contentType: "video",
          displayName: "Video content",
          basePoints: 100,
          description: "Posting a video",
          viewTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 views" },
            { min: 10, max: 9999, points: 200, description: "10 - 9,999 views" },
            { min: 10000, max: 49999, points: 300, description: "10k - 49,999 views" },
            { min: 50000, max: 99999, points: 800, description: "50k - 99,999 views" },
            { min: 100000, max: 199999, points: 1400, description: "100k - 199,999 views" },
            { min: 200000, max: 699999, points: 1400, description: "200k - 699,999 views" },
            { min: 700000, max: Infinity, points: 5400, description: "700k+ views" }
          ],
          engagementTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 engagements" },
            { min: 10, max: 99, points: 200, description: "10 - 99 engagements" },
            { min: 100, max: 499, points: 300, description: "100 - 499 engagements" },
            { min: 500, max: 999, points: 480, description: "500 - 999 engagements" },
            { min: 1000, max: 2499, points: 800, description: "1k - 2,499 engagements" },
            { min: 2500, max: 6999, points: 1600, description: "2.5k - 6,999 engagements" },
            { min: 7000, max: Infinity, points: 4000, description: "7k+ engagements" }
          ],
          campaignAccountBonus: 1.5,
          minimumThreshold: "Posts need ≥10 views AND ≥10 engagements to earn tier points"
        },
        {
          contentType: "blog",
          displayName: "Blog Article (min 300 words)",
          basePoints: 500,
          description: "Posting blog Article",
          viewTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 views" },
            { min: 10, max: 9999, points: 200, description: "10 - 9,999 views" },
            { min: 10000, max: 49999, points: 300, description: "10k - 49,999 views" },
            { min: 50000, max: 99999, points: 800, description: "50k - 99,999 views" },
            { min: 100000, max: 199999, points: 1400, description: "100k - 199,999 views" },
            { min: 200000, max: 699999, points: 1400, description: "200k - 699,999 views" },
            { min: 700000, max: Infinity, points: 5400, description: "700k+ views" }
          ],
          engagementTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 engagements" },
            { min: 10, max: 99, points: 200, description: "10 - 99 engagements" },
            { min: 100, max: 499, points: 300, description: "100 - 499 engagements" },
            { min: 500, max: 999, points: 480, description: "500 - 999 engagements" },
            { min: 1000, max: 2499, points: 800, description: "1k - 2,499 engagements" },
            { min: 2500, max: 6999, points: 1600, description: "2.5k - 6,999 engagements" },
            { min: 7000, max: Infinity, points: 4000, description: "7k+ engagements" }
          ],
          campaignAccountBonus: 1.5,
          minimumThreshold: "Posts need ≥10 views AND ≥10 engagements to earn tier points"
        },
        {
          contentType: "photo",
          displayName: "Photo Post",
          basePoints: 50,
          description: "Posting a Photo",
          viewTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 views" },
            { min: 10, max: 9999, points: 200, description: "10 - 9,999 views" },
            { min: 10000, max: 49999, points: 300, description: "10k - 49,999 views" },
            { min: 50000, max: 99999, points: 800, description: "50k - 99,999 views" },
            { min: 100000, max: 199999, points: 1400, description: "100k - 199,999 views" },
            { min: 200000, max: 699999, points: 1400, description: "200k - 699,999 views" },
            { min: 700000, max: Infinity, points: 5400, description: "700k+ views" }
          ],
          engagementTiers: [
            { min: 0, max: 9, points: 0, description: "< 10 engagements" },
            { min: 10, max: 99, points: 200, description: "10 - 99 engagements" },
            { min: 100, max: 499, points: 300, description: "100 - 499 engagements" },
            { min: 500, max: 999, points: 480, description: "500 - 999 engagements" },
            { min: 1000, max: 2499, points: 800, description: "1k - 2,499 engagements" },
            { min: 2500, max: 6999, points: 1600, description: "2.5k - 6,999 engagements" },
            { min: 7000, max: Infinity, points: 4000, description: "7k+ engagements" }
          ],
          campaignAccountBonus: 1.5,
          minimumThreshold: "Posts need ≥10 views AND ≥10 engagements to earn tier points"
        },
        {
          contentType: "review",
          displayName: "Reviews",
          basePoints: 50,
          description: "Per Review",
          viewTiers: [],
          engagementTiers: [],
          campaignAccountBonus: 1,
          minimumThreshold: "No view/engagement requirements for reviews",
          additionalInfo: "Reviews are posted to https://reviewshh.com and don't require social account selection"
        }
      ];
      
      res.json(trancheBasedSystem);
    } catch (error) {
      console.error("Error fetching points system:", error);
      res.status(500).json({ message: "Failed to fetch points system" });
    }
  });

  app.post("/api/points-system", async (req, res) => {
    try {
      const { pointsSystem, insertPointsSystemSchema } = await import("@shared/schema");
      const pointsData = insertPointsSystemSchema.parse(req.body);
      const [newPoints] = await db.insert(pointsSystem).values(pointsData).returning();
      res.status(201).json(newPoints);
    } catch (error) {
      console.error("Error creating points system:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid points system data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create points system" });
      }
    }
  });

  app.put("/api/points-system/:id", async (req, res) => {
    try {
      const { pointsSystem, insertPointsSystemSchema } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      const id = parseInt(req.params.id);
      const pointsData = insertPointsSystemSchema.parse(req.body);
      
      const [updatedPoints] = await db
        .update(pointsSystem)
        .set({ ...pointsData, updatedAt: new Date() })
        .where(eq(pointsSystem.id, id))
        .returning();
      
      if (!updatedPoints) {
        res.status(404).json({ message: "Points system not found" });
        return;
      }
      
      res.json(updatedPoints);
    } catch (error) {
      console.error("Error updating points system:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid points system data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update points system" });
      }
    }
  });

  // Points calculation endpoints
  app.post("/api/calculate-points", async (req, res) => {
    try {
      console.log("Manual points calculation triggered");
      const results = await calculatePostPoints();
      res.json({ 
        message: "Points calculation completed successfully",
        processedPosts: results.length,
        results: results.slice(0, 10) // Return first 10 results for feedback
      });
    } catch (error) {
      console.error("Error during manual points calculation:", error);
      res.status(500).json({ message: "Points calculation failed" });
    }
  });

  // Send posts to n8n webhook
  app.post("/api/send-posts-webhook", async (req, res) => {
    try {
      console.log("Sending posts to n8n webhook");
      
      // Fetch all posts with user and social account information
      const allPosts = await db
        .select({
          // Post fields
          id: posts.id,
          userId: posts.userId,
          challengeId: posts.challengeId,
          challengeName: posts.challengeName,
          platform: posts.platform,
          contentType: posts.contentType,
          socialAccountId: posts.socialAccountId,
          postUrl: posts.postUrl,
          photoUrl: posts.photoUrl,
          status: posts.status,
          views: posts.views,
          engagements: posts.engagements,
          earnings: posts.earnings,
          points: posts.points,
          rewards: posts.rewards,
          createdAt: posts.createdAt,
          customDescription: posts.customDescription,
          restaurantName: posts.restaurantName,
          postDate: posts.postDate,
          comments: posts.comments,
          shares: posts.shares,
          saves: posts.saves,
          caption: posts.caption,
          transcript: posts.transcript,
          captionLanguage: posts.captionLanguage,
          sentimentAnalysis: posts.sentimentAnalysis,
          username: posts.username,
          // User fields
          userName: users.name,
          userEmail: users.email,
          userFullName: users.fullName,
          userNickname: users.nickname,
          userPhoto: users.photo,
          // Social account fields
          socialAccountUsername: socialAccounts.username,
          socialAccountPlatform: socialAccounts.platform,
          socialAccountDisplayName: socialAccounts.displayName,
          socialAccountProfileUrl: socialAccounts.profileUrl,
          socialAccountCreatedForCampaign: socialAccounts.createdForCampaign,
          socialAccountIsActive: socialAccounts.isActive,
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .leftJoin(socialAccounts, eq(posts.socialAccountId, socialAccounts.id))
        .orderBy(desc(posts.createdAt));

      // Send to n8n webhook
      const webhookUrl = "https://n8n.hungryhub.com/webhook/KOL_campaign";
      const webhookResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          posts: allPosts,
          totalCount: allPosts.length,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!webhookResponse.ok) {
        throw new Error(`Webhook returned ${webhookResponse.status}: ${webhookResponse.statusText}`);
      }

      const webhookResult = await webhookResponse.json();
      
      res.json({ 
        message: "Posts sent to webhook successfully",
        totalPosts: allPosts.length,
        webhookResponse: webhookResult
      });
    } catch (error: any) {
      console.error("Error sending posts to webhook:", error);
      res.status(500).json({ 
        message: "Failed to send posts to webhook",
        error: error.message 
      });
    }
  });

  // Social accounts endpoints
  app.get("/api/social-accounts", async (req, res) => {
    try {
      // Get userId from authentication session
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const session = await storage.getSessionByToken(token);
      if (!session) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
      }

      // Only return social accounts for the authenticated user
      const accounts = await storage.getSocialAccounts(session.userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching social accounts:", error);
      res.status(500).json({ message: "Failed to fetch social accounts" });
    }
  });

  app.get("/api/social-accounts/:id", async (req, res) => {
    try {
      const accountId = parseInt(req.params.id);
      if (isNaN(accountId)) {
        res.status(400).json({ message: "Invalid account ID" });
        return;
      }
      
      const [account] = await db
        .select()
        .from(socialAccounts)
        .where(eq(socialAccounts.id, accountId))
        .limit(1);
        
      if (!account) {
        res.status(404).json({ message: "Social account not found" });
        return;
      }
      
      res.json(account);
    } catch (error) {
      console.error("Error fetching social account:", error);
      res.status(500).json({ message: "Failed to fetch social account" });
    }
  });


  app.post("/api/social-accounts", async (req, res) => {
    try {
      // Get userId from authentication session
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const session = await storage.getSessionByToken(token);
      if (!session) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
      }

      const user = await storage.getUser(session.userId);
      if (!user) {
        res.status(401).json({ message: "User not found" });
        return;
      }

      // Parse request body without userId (it comes from auth)
      const accountData = createSocialAccountSchema.parse(req.body);
      
      // Check for duplicate profile URL
      const existingAccount = await db
        .select()
        .from(socialAccounts)
        .where(eq(socialAccounts.profileUrl, accountData.profileUrl))
        .limit(1);
      
      if (existingAccount.length > 0) {
        res.status(409).json({ 
          message: "An account with this profile URL already exists",
          duplicateAccount: {
            platform: existingAccount[0].platform,
            displayName: existingAccount[0].displayName,
          }
        });
        return;
      }
      
      // Add userId from session to the account data
      const socialAccountData = {
        ...accountData,
        userId: session.userId
      };
      
      const [newAccount] = await db
        .insert(socialAccounts)
        .values(socialAccountData)
        .returning();
      res.status(201).json(newAccount);
    } catch (error) {
      console.error("Error creating social account:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid social account data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create social account" });
      }
    }
  });

  // Restaurant Request endpoints
  app.post("/api/restaurant-requests", async (req, res) => {
    try {
      const requestData = insertRestaurantRequestSchema.parse(req.body);
      const newRequest = await storage.createRestaurantRequest(requestData);
      res.status(201).json(newRequest);
    } catch (error) {
      console.error("Error creating restaurant request:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid request data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to submit restaurant request" });
      }
    }
  });

  app.get("/api/restaurant-requests", async (req, res) => {
    try {
      const requests = await storage.getAllRestaurantRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching restaurant requests:", error);
      res.status(500).json({ message: "Failed to fetch restaurant requests" });
    }
  });

  app.get("/api/restaurant-requests/:id", async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      if (isNaN(requestId)) {
        res.status(400).json({ message: "Invalid request ID" });
        return;
      }
      
      const request = await storage.getRestaurantRequest(requestId);
      if (!request) {
        res.status(404).json({ message: "Restaurant request not found" });
        return;
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error fetching restaurant request:", error);
      res.status(500).json({ message: "Failed to fetch restaurant request" });
    }
  });

  app.put("/api/restaurant-requests/:id/status", async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      if (isNaN(requestId)) {
        res.status(400).json({ message: "Invalid request ID" });
        return;
      }

      const { status, notes } = req.body;
      if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
        res.status(400).json({ message: "Invalid status. Must be 'pending', 'approved', or 'rejected'" });
        return;
      }

      const updatedRequest = await storage.updateRestaurantRequestStatus(requestId, status, notes);
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating restaurant request:", error);
      res.status(500).json({ message: "Failed to update restaurant request" });
    }
  });

  // Object storage endpoints
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.put("/api/profile-images", async (req, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(
        req.body.imageURL,
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting profile image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Test endpoint for new points calculation system
  app.post("/api/calculate-points-test", async (req, res) => {
    try {
      const { views, engagements } = req.body;
      
      // New points calculation: points = views (1:1 mapping)
      const totalPoints = views || 0;
      
      res.json({
        views,
        engagements,
        totalPoints,
        calculation: "points = views (1:1 direct mapping)",
        breakdown: {
          formula: "points = views",
          viewsProvided: views,
          pointsCalculated: totalPoints
        }
      });
    } catch (error) {
      console.error("Error testing points calculation:", error);
      res.status(500).json({ message: "Failed to calculate test points" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
