import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertChallengeSchema, registerUserSchema, loginUserSchema, insertPrizeSchema, insertPrizeDistributionSchema, insertSocialAccountSchema, insertDepartmentSchema, extractAudioSchema, audioExtractions, prizes, socialAccounts, users, posts, departments, challengeSnapshots } from "@shared/schema";
import { z } from "zod";
import { db } from "./db";
import { eq, count, sum, desc, sql } from "drizzle-orm";
import { calculatePostPoints } from "./points-calculator";
import { ObjectStorageService, ObjectNotFoundError, objectStorageClient } from "./objectStorage";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { spawn } from "child_process";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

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

// Rate limiter for audio extraction
const audioExtractionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute per IP
  message: { error: "Too many audio extraction requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

// Temporary directory for audio processing
const TMP_DIR = path.join(os.tmpdir(), 'tiktok-audio');

// In-memory TTL index for cleanup management
const ttlIndex = new Map<string, string>(); // token -> filepath

// Utility functions for audio extraction
function isTikTokUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vt.tiktok.com'].includes(urlObj.hostname);
  } catch {
    return false;
  }
}

function runCommand(cmd: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const process = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    
    process.stdout.on('data', (data) => stdout += data.toString());
    process.stderr.on('data', (data) => stderr += data.toString());
    
    process.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(stderr || `Process exited with code ${code}`));
      }
    });
  });
}

async function ensureTmpDir(): Promise<void> {
  try {
    await fs.access(TMP_DIR);
  } catch {
    await fs.mkdir(TMP_DIR, { recursive: true });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = registerUserSchema.parse(req.body);
      const user = await storage.registerUser(userData);
      const { password, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword });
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

  // Review photo upload endpoint
  app.post("/api/upload/review-photo", upload.single('photo'), async (req, res) => {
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
        const filename = `review-photos/${user.id}-${Date.now()}.${req.file.originalname.split('.').pop()}`;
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

        res.json({ photoUrl });
      } catch (uploadError) {
        console.error('Review photo upload error:', uploadError);
        res.status(500).json({ message: "Failed to upload photo to storage" });
      }
    } catch (error) {
      console.error('Review photo upload error:', error);
      res.status(500).json({ message: "Failed to upload review photo" });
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
          userDepartment: users.department,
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
          userDepartment: users.department,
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
          .where(eq(socialAccounts.platform, "other"))
          .where(eq(socialAccounts.username, "reviewshh"))
          .limit(1);
          
        if (reviewAccount.length === 0) {
          // Create default review account
          const [newAccount] = await db
            .insert(socialAccounts)
            .values({
              platform: "other",
              username: "reviewshh",
              displayName: "HungryHub Review Platform",
              profileUrl: "https://reviewshh.com",
              teamId: 1,
              teamName: "Marketing team",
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
            .select({ userName: users.fullName, department: users.department })
            .from(users)
            .where(eq(users.id, existingPost[0].userId))
            .limit(1);
          
          res.status(409).json({ 
            message: "This social media link has already been submitted",
            duplicatePost: {
              platform: existingPost[0].platform,
              challengeName: existingPost[0].challengeName,
              userName: postUser[0]?.userName || "Unknown",
              department: postUser[0]?.department || "Unknown",
              submittedAt: existingPost[0].createdAt
            }
          });
          return;
        }
      }
      
      const post = await storage.createPost(postData);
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

  // Audio extraction routes
  app.post("/api/extract-audio", audioExtractionLimiter, async (req, res) => {
    try {
      // Check authentication
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const session = await storage.getSessionByToken(token);
      if (!session) {
        return res.status(401).json({ error: "Invalid or expired token" });
      }

      const requestData = extractAudioSchema.parse(req.body);
      const { url, format } = requestData;

      // Ensure temp directory exists
      await ensureTmpDir();

      // Create unique work directory
      const workId = crypto.randomBytes(8).toString('hex');
      const workDir = path.join(TMP_DIR, workId);
      await fs.mkdir(workDir, { recursive: true });

      try {
        // 1) Download audio using yt-dlp
        const dlOutput = path.join(workDir, '%(id)s.%(ext)s');
        await runCommand('yt-dlp', [
          '-f', 'bestaudio/best',
          '--extract-audio', '--audio-format', 'wav',
          '--audio-quality', '0',
          '-o', dlOutput,
          url
        ]);

        // 2) Find the downloaded WAV file
        const files = await fs.readdir(workDir);
        const wavFile = files.find(f => f.endsWith('.wav'));
        if (!wavFile) {
          throw new Error('No WAV file produced by yt-dlp');
        }

        const wavPath = path.join(workDir, wavFile);

        // 3) Convert to desired format using ffmpeg
        const finalFilename = `tiktok_audio.${format}`;
        const finalPath = path.join(workDir, finalFilename);

        const ffmpegArgs = ['-y', '-i', wavPath];
        if (format === 'wav') {
          ffmpegArgs.push('-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le');
        } else if (format === 'mp3') {
          ffmpegArgs.push('-ac', '1', '-ar', '16000', '-c:a', 'libmp3lame');
        } else if (format === 'm4a') {
          ffmpegArgs.push('-ac', '1', '-ar', '16000', '-c:a', 'aac', '-b:a', '128k');
        }
        ffmpegArgs.push(finalPath);

        await runCommand('ffmpeg', ffmpegArgs);

        // 4) Create download token and store in database
        const downloadToken = `${workId}-${crypto.randomBytes(6).toString('hex')}`;
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes TTL

        const audioExtraction = await storage.createAudioExtraction({
          userId: session.userId,
          tiktokUrl: url,
          downloadToken,
          audioFormat: format,
          status: 'completed',
          filePath: finalPath,
          expiresAt,
        });

        // 5) Set up TTL cleanup
        ttlIndex.set(downloadToken, workDir);
        setTimeout(async () => {
          try {
            await fs.rm(workDir, { recursive: true, force: true });
          } catch {}
          ttlIndex.delete(downloadToken);
        }, 15 * 60 * 1000);

        res.json({
          ok: true,
          audioUrl: `/api/download-audio/${downloadToken}`,
          format,
          extractionId: audioExtraction.id,
        });

      } catch (error) {
        // Cleanup on failure
        try {
          await fs.rm(workDir, { recursive: true, force: true });
        } catch {}

        const errorMessage = String(error);
        const isBlocked = /private|403|copyright|sign in/i.test(errorMessage);
        
        // Update database with error status
        try {
          await storage.createAudioExtraction({
            userId: session.userId,
            tiktokUrl: url,
            downloadToken: `error-${crypto.randomBytes(4).toString('hex')}`,
            audioFormat: format,
            status: 'failed',
            errorMessage: isBlocked ? 'Unable to fetch media. Video may be private/region-locked.' : 'Audio extraction failed.',
            expiresAt: new Date(Date.now() + 60 * 1000), // Short expiry for error records
          });
        } catch {}

        return res.status(isBlocked ? 422 : 500).json({
          ok: false,
          error: isBlocked ? 'Unable to fetch media. Video may be private/region-locked.' : 'Audio extraction failed.'
        });
      }

    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ ok: false, error: "Invalid request data", details: error.errors });
      }
      console.error("Audio extraction error:", error);
      return res.status(500).json({ ok: false, error: "Internal server error" });
    }
  });

  // Download audio file
  app.get("/api/download-audio/:token", async (req, res) => {
    try {
      const token = req.params.token;
      const extraction = await storage.getAudioExtractionByToken(token);
      
      if (!extraction || !extraction.filePath) {
        return res.status(404).json({ error: "Audio file not found or expired" });
      }

      if (extraction.status !== 'completed') {
        return res.status(404).json({ error: "Audio extraction not completed" });
      }

      // Check if file still exists
      try {
        await fs.access(extraction.filePath);
      } catch {
        return res.status(404).json({ error: "Audio file no longer available" });
      }

      // Set appropriate headers
      const format = extraction.audioFormat;
      const contentType = format === 'wav' ? 'audio/wav' : 
                         format === 'mp3' ? 'audio/mpeg' : 'audio/mp4';
      
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="tiktok_audio.${format}"`);
      
      // Stream the file
      const fileBuffer = await fs.readFile(extraction.filePath);
      res.send(fileBuffer);

    } catch (error) {
      console.error("Audio download error:", error);
      res.status(500).json({ error: "Failed to download audio file" });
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

  // Departments
  app.get("/api/departments", async (req, res) => {
    try {
      const departmentsList = await db
        .select({
          id: departments.id,
          name: departments.name,
          teamLeadId: departments.teamLeadId,
          teamLeadName: users.fullName,
          teamLeadEmail: users.email,
          totalPosts: departments.totalPosts,
          totalViews: departments.totalViews,
          totalEarnings: departments.totalEarnings,
          memberCount: departments.memberCount,
          trackingLink: departments.trackingLink,
          createdAt: departments.createdAt,
        })
        .from(departments)
        .leftJoin(users, eq(departments.teamLeadId, users.id));
      
      res.json(departmentsList);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.get("/api/departments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const [department] = await db
        .select({
          id: departments.id,
          name: departments.name,
          teamLeadId: departments.teamLeadId,
          teamLeadName: users.fullName,
          teamLeadEmail: users.email,
          totalPosts: departments.totalPosts,
          totalViews: departments.totalViews,
          totalEarnings: departments.totalEarnings,
          memberCount: departments.memberCount,
          createdAt: departments.createdAt,
        })
        .from(departments)
        .leftJoin(users, eq(departments.teamLeadId, users.id))
        .where(eq(departments.id, id));
      
      if (!department) {
        res.status(404).json({ message: "Department not found" });
        return;
      }
      res.json(department);
    } catch (error) {
      console.error("Error fetching department:", error);
      res.status(500).json({ message: "Failed to fetch department" });
    }
  });

  app.post("/api/departments", async (req, res) => {
    try {
      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.status(201).json(department);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid department data", errors: error.errors });
      } else {
        console.error("Error creating department:", error);
        res.status(500).json({ message: "Failed to create department" });
      }
    }
  });

  app.patch("/api/departments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const department = await storage.updateDepartment(id, updates);
      res.json(department);
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        console.error("Error updating department:", error);
        res.status(500).json({ message: "Failed to update department" });
      }
    }
  });

  app.delete("/api/departments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Check if department exists
      const department = await storage.getDepartment(id);
      if (!department) {
        res.status(404).json({ message: "Department not found" });
        return;
      }
      
      // Delete department
      await db.delete(departments).where(eq(departments.id, id));
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      console.error("Error deleting department:", error);
      res.status(500).json({ message: "Failed to delete department" });
    }
  });

  // Get department by name
  app.get("/api/departments/by-name/:name", async (req, res) => {
    try {
      const name = req.params.name;
      const department = await storage.getDepartmentByName(name);
      
      if (!department) {
        res.status(404).json({ message: "Department not found" });
        return;
      }
      
      res.json(department);
    } catch (error) {
      console.error("Error fetching department by name:", error);
      res.status(500).json({ message: "Failed to fetch department" });
    }
  });

  // Get users by department
  app.get("/api/users/by-department/:department", async (req, res) => {
    try {
      const department = req.params.department;
      const departmentUsers = await db
        .select()
        .from(users)
        .where(eq(users.department, department));
      
      res.json(departmentUsers);
    } catch (error) {
      console.error("Error fetching users by department:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get posts by department
  app.get("/api/posts/by-department/:department", async (req, res) => {
    try {
      const department = req.params.department;
      const departmentPosts = await db
        .select()
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(eq(users.department, department))
        .orderBy(desc(posts.createdAt));
      
      res.json(departmentPosts.map(row => row.posts));
    } catch (error) {
      console.error("Error fetching posts by department:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  // Team details with posts
  app.get("/api/teams/:teamName/details", async (req, res) => {
    try {
      const teamName = req.params.teamName;
      
      // Get team posts with challenge details and points
      const teamPosts = await db
        .select({
          id: posts.id,
          challengeName: posts.challengeName,
          platform: posts.platform,
          postUrl: posts.postUrl,
          photoUrl: posts.photoUrl,
          contentType: posts.contentType,
          points: posts.points,
          views: posts.views,
          engagements: posts.engagements,
          socialAccountId: posts.socialAccountId,
          status: posts.status,
          createdAt: posts.createdAt,
          userName: users.fullName,
          challengeId: posts.challengeId
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(eq(users.department, teamName))
        .orderBy(posts.createdAt);

      // Calculate team totals (exclude rejected posts)
      const teamTotals = await db
        .select({
          totalPosts: count(posts.id),
          totalPoints: sum(posts.points),
          totalViews: sum(posts.views)
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(sql`${users.department} = ${teamName} AND ${posts.status} = 'approved'`);

      res.json({
        teamName,
        posts: teamPosts,
        totals: teamTotals[0] || { totalPosts: 0, totalPoints: 0, totalViews: 0 }
      });
    } catch (error) {
      console.error("Error fetching team details:", error);
      res.status(500).json({ message: "Failed to fetch team details" });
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
          department: users.department,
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
        .where(sql`${posts.challengeId} = ${challengeId} AND ${posts.status} = 'approved'`)
        .orderBy(desc(posts.points));

      // Calculate leaderboard by department for this challenge (only approved posts)
      const departmentStats = await db
        .select({
          department: users.department,
          totalPosts: count(posts.id),
          totalPoints: sum(posts.points),
          totalViews: sum(posts.views)
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(sql`${posts.challengeId} = ${challengeId} AND ${users.department} IS NOT NULL AND ${posts.status} = 'approved'`)
        .groupBy(users.department)
        .orderBy(desc(sum(posts.points)));

      res.json({
        challengeId,
        posts: challengePosts,
        leaderboard: departmentStats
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
      // Get team leaderboard based on points sum (only approved posts)
      const teamLeaderboard = await db
        .select({
          teamName: users.department,
          totalPosts: count(posts.id),
          totalPoints: sum(posts.points),
          totalViews: sum(posts.views),
          memberCount: sql<number>`count(distinct ${users.id})`
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(sql`${users.department} IS NOT NULL AND ${posts.status} = 'approved'`)
        .groupBy(users.department)
        .orderBy(desc(sum(posts.points)));

      res.json(teamLeaderboard);
    } catch (error) {
      console.error("Error fetching team leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch team leaderboard" });
    }
  });

  // Challenge snapshots
  app.get("/api/challenges/snapshots/:week", async (req, res) => {
    try {
      const week = parseInt(req.params.week);
      const snapshots = await db
        .select()
        .from(challengeSnapshots)
        .where(eq(challengeSnapshots.week, week))
        .orderBy(desc(challengeSnapshots.totalPoints));

      res.json(snapshots);
    } catch (error) {
      console.error("Error fetching challenge snapshots:", error);
      res.status(500).json({ message: "Failed to fetch challenge snapshots" });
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
      const prize = await storage.distributePrize(prizeId, winnerId, winnerTeamId, notes);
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

  // Social accounts endpoints
  app.get("/api/social-accounts", async (req, res) => {
    try {
      const accounts = await db.select().from(socialAccounts).where(eq(socialAccounts.isActive, true));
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

  app.get("/api/social-accounts/team/:teamName", async (req, res) => {
    try {
      const { and } = await import("drizzle-orm");
      const teamName = req.params.teamName;
      const accounts = await db
        .select()
        .from(socialAccounts)
        .where(and(
          eq(socialAccounts.teamName, teamName),
          eq(socialAccounts.isActive, true)
        ));
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching team social accounts:", error);
      res.status(500).json({ message: "Failed to fetch team social accounts" });
    }
  });

  app.post("/api/social-accounts", async (req, res) => {
    try {
      const accountData = insertSocialAccountSchema.parse(req.body);
      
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
            teamName: existingAccount[0].teamName
          }
        });
        return;
      }
      
      const [newAccount] = await db
        .insert(socialAccounts)
        .values(accountData)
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
      
      // Import the calculation functions
      const { VIEW_POINT_TRANCHES, ENGAGEMENT_POINT_TRANCHES } = await import("./points-calculator");
      
      // Calculate view points
      let viewPoints = 0;
      if (views >= 10) {
        for (const tranche of VIEW_POINT_TRANCHES) {
          if (views >= tranche.min && views <= tranche.max) {
            viewPoints = tranche.points;
            break;
          }
        }
        if (viewPoints === 0 && views > 1000000) {
          viewPoints = VIEW_POINT_TRANCHES[VIEW_POINT_TRANCHES.length - 1].points;
        }
      }
      
      // Calculate engagement points
      let engagementPoints = 0;
      if (engagements >= 10) {
        for (const tranche of ENGAGEMENT_POINT_TRANCHES) {
          if (engagements >= tranche.min && (tranche.max === Infinity || engagements <= tranche.max)) {
            engagementPoints = tranche.points;
            break;
          }
        }
      }
      
      const basePoints = 50; // Default content type points
      const total = basePoints + viewPoints + engagementPoints;
      
      res.json({
        views,
        engagements,
        basePoints,
        viewPoints,
        engagementPoints,
        totalPoints: total,
        breakdown: {
          viewTranche: views >= 10 ? VIEW_POINT_TRANCHES.find(t => views >= t.min && views <= t.max) : null,
          engagementTranche: engagements >= 10 ? ENGAGEMENT_POINT_TRANCHES.find(t => engagements >= t.min && (t.max === Infinity || engagements <= t.max)) : null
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
