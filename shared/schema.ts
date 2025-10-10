import { pgTable, text, serial, integer, timestamp, json, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  nickname: text("nickname").notNull(),
  photo: text("photo"),
  name: text("name").notNull(), // Keep for backward compatibility
  totalPosts: integer("total_posts").notNull().default(0),
  totalViews: integer("total_views").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // 'preset' or 'custom'
  challengeType: text("challenge_type").notNull(), // 'primary' or 'bonus'
  week: integer("week").notNull(), // 1-7
  platform: text("platform").notNull(), // 'tiktok', 'instagram', or 'both'
  hashtags: json("hashtags").$type<string[]>().notNull(),
  requirements: json("requirements").$type<string[]>().notNull(),
  rewards: json("rewards").$type<Record<string, string | number>>().notNull(),
  isActive: integer("is_active").notNull().default(1),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  challengeId: integer("challenge_id"),
  challengeName: text("challenge_name").notNull(),
  platform: text("platform").notNull(), // 'tiktok' or 'instagram'
  contentType: text("content_type").notNull().default("video"), // 'video', 'photo', 'blog', 'post', 'review'
  socialAccountId: integer("social_account_id").references(() => socialAccounts.id),
  postUrl: text("post_url"), // Optional for review content type
  photoUrl: text("photo_url"), // For review content type photos
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'validated', 'rejected'
  views: integer("views").notNull().default(0),
  engagements: integer("engagements").notNull().default(0),
  earnings: integer("earnings").notNull().default(0),
  points: integer("points").notNull().default(0),
  rewards: text("rewards").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  customDescription: text("custom_description"),
  restaurantName: text("restaurant_name"), // For challenges like "The Underdog Challenge"
  // Webhook response data fields
  postDate: timestamp("post_date"), // When the post was published on social media
  comments: integer("comments").default(0),
  shares: integer("shares").default(0),
  saves: integer("saves").default(0),
  caption: text("caption"), // Post caption from social media
  transcript: text("transcript"), // Video transcript if available
  captionLanguage: text("caption_language"), // Language of the caption (e.g., 'th', 'en')
  sentimentAnalysis: text("sentiment_analysis"), // Sentiment analysis result (e.g., 'Positive', 'Negative')
  username: text("username"), // Social media username
});


export const pointsSystem = pgTable("points_system", {
  id: serial("id").primaryKey(),
  contentType: text("content_type").notNull(), // 'video', 'blog', 'photo', 'review', 'tweet', 'linkedin', 'affiliate'
  basePoints: integer("base_points").notNull(),
  viewMultiplier: integer("view_multiplier").notNull().default(1),
  engagementMultiplier: integer("engagement_multiplier").notNull().default(1),
  minimumRequirement: text("minimum_requirement"), // e.g., "300 words for blog"
  penaltyPercentage: integer("penalty_percentage").default(0), // e.g., 50 for blogs under 300 words
  newAccountMultiplier: integer("new_account_multiplier").notNull().default(150), // 1.5x = 150
  bonusCondition: text("bonus_condition"), // e.g., "Add a photo: +100 bonus points"
  bonusPoints: integer("bonus_points").default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});


export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  totalPosts: true,
  totalViews: true,
  totalEarnings: true,
  createdAt: true,
});

export const registerUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required"),
  nickname: z.string().min(2, "Nickname is required"),
  photo: z.string().optional(),
});

// Registration schema with password confirmation
export const registerWithConfirmSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password confirmation is required"),
  fullName: z.string().min(2, "Full name is required"),
  nickname: z.string().min(2, "Nickname is required"),
  photo: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// API schema for registration (without confirmPassword, used by backend)
export const registerWithSocialApiSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required"),
  nickname: z.string().min(2, "Nickname is required"),
  photo: z.string().optional(),
  socialAccounts: z.array(z.object({
    platform: z.enum(['tiktok', 'instagram', 'linkedin', 'facebook', 'x', 'lemon8', 'pantip', 'youtube', 'threads', 'discord', 'other']),
    username: z.string().min(1, "Username is required"),
    displayName: z.string().min(1, "Display name is required"),
    profileUrl: z.string().url("Must be a valid URL"),
    createdForCampaign: z.boolean().default(false),
  })).min(1, "At least one social media account is required")
});

// Extended registration schema with social media accounts and password confirmation (used by frontend)
export const registerWithSocialSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password confirmation is required"),
  fullName: z.string().min(2, "Full name is required"),
  nickname: z.string().min(2, "Nickname is required"),
  photo: z.string().optional(),
  socialAccounts: z.array(z.object({
    platform: z.enum(['tiktok', 'instagram', 'linkedin', 'facebook', 'x', 'lemon8', 'pantip', 'youtube', 'threads', 'discord', 'other']),
    username: z.string().min(1, "Username is required"),
    displayName: z.string().min(1, "Display name is required"),
    profileUrl: z.string().url("Must be a valid URL"),
    createdForCampaign: z.boolean().default(false),
  })).min(1, "At least one social media account is required")
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
});


export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Post = typeof posts.$inferSelect;

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  status: true,
  views: true,
  earnings: true,
  points: true,
  rewards: true,
  createdAt: true,
}).extend({
  postUrl: z.string().optional().nullable(), // Make postUrl optional and nullable for reviews
  photoUrl: z.string().optional().nullable(), // Optional photo URL for reviews
});


export const socialAccounts = pgTable("social_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // 'tiktok', 'instagram', 'linkedin', 'facebook', 'x', 'lemon8', 'pantip', 'youtube', 'threads', 'discord', 'other'
  username: text("username").notNull(),
  displayName: text("display_name").notNull(),
  profileUrl: text("profile_url").notNull(),
  createdForCampaign: boolean("created_for_campaign").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSocialAccountSchema = createInsertSchema(socialAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema for creating social accounts via API (excludes userId which comes from auth)
export const createSocialAccountSchema = createInsertSchema(socialAccounts).omit({
  id: true,
  userId: true, // Excluded because it comes from authentication
  createdAt: true,
  updatedAt: true,
});

export type Session = typeof sessions.$inferSelect;
export type SocialAccount = typeof socialAccounts.$inferSelect;
export type InsertSocialAccount = z.infer<typeof insertSocialAccountSchema>;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  posts: many(posts),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  user: one(users, {
    fields: [posts.userId],
    references: [users.id],
  }),
  challenge: one(challenges, {
    fields: [posts.challengeId],
    references: [challenges.id],
  }),
}));

export const challengesRelations = relations(challenges, ({ many }) => ({
  posts: many(posts),
}));


export type InsertSession = z.infer<typeof insertSessionSchema>;
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type RegisterWithSocial = z.infer<typeof registerWithSocialSchema>;
export type InsertPost = z.infer<typeof insertPostSchema>;

// Prizes table
export const prizes = pgTable("prizes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  value: text("value").notNull(), // Low, Medium, High, Very Low, Very High
  distributionWeek: integer("distribution_week"), // 1-7, null for N/A
  howToWin: text("how_to_win").notNull(),
  isDistributed: boolean("is_distributed").default(false).notNull(),
  distributedAt: timestamp("distributed_at"),
  winnerId: integer("winner_id").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const insertPrizeSchema = createInsertSchema(prizes);

export type Prize = typeof prizes.$inferSelect;
export type InsertPrize = z.infer<typeof insertPrizeSchema>;

// Prize distributions tracking
export const prizeDistributions = pgTable("prize_distributions", {
  id: serial("id").primaryKey(),
  prizeId: integer("prize_id").notNull().references(() => prizes.id),
  week: integer("week").notNull(), // 1-7
  isActive: boolean("is_active").default(true).notNull(),
  scheduledDate: timestamp("scheduled_date"),
  completedAt: timestamp("completed_at"),
  adminUserId: integer("admin_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const insertPrizeDistributionSchema = createInsertSchema(prizeDistributions);

export type PrizeDistribution = typeof prizeDistributions.$inferSelect;
export type InsertPrizeDistribution = z.infer<typeof insertPrizeDistributionSchema>;

export const insertPointsSystemSchema = createInsertSchema(pointsSystem).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type PointsSystem = typeof pointsSystem.$inferSelect;
export type InsertPointsSystem = z.infer<typeof insertPointsSystemSchema>;

// Audio extractions table for TikTok audio processing
export const audioExtractions = pgTable("audio_extractions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  tiktokUrl: text("tiktok_url").notNull(),
  downloadToken: text("download_token").notNull().unique(),
  audioFormat: text("audio_format").notNull().default("wav"), // 'wav', 'mp3', 'm4a'
  status: text("status").notNull().default("processing"), // 'processing', 'completed', 'failed'
  duration: integer("duration"), // Duration in seconds if available
  filePath: text("file_path"), // Temporary file path
  errorMessage: text("error_message"), // If extraction failed
  expiresAt: timestamp("expires_at").notNull(), // TTL for cleanup
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAudioExtractionSchema = createInsertSchema(audioExtractions).omit({
  id: true,
  createdAt: true,
});

export type AudioExtraction = typeof audioExtractions.$inferSelect;
export type InsertAudioExtraction = z.infer<typeof insertAudioExtractionSchema>;

// Request/Response schemas for API
export const extractAudioSchema = z.object({
  url: z.string().url("Must be a valid URL").refine((url) => {
    try {
      const urlObj = new URL(url);
      return ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vt.tiktok.com'].includes(urlObj.hostname);
    } catch {
      return false;
    }
  }, { message: "Must be a valid TikTok URL" }),
  format: z.enum(['wav', 'mp3', 'm4a']).default('wav'),
});

export type ExtractAudioRequest = z.infer<typeof extractAudioSchema>;

// Audio extraction relations
export const audioExtractionsRelations = relations(audioExtractions, ({ one }) => ({
  user: one(users, {
    fields: [audioExtractions.userId],
    references: [users.id],
  }),
}));

// Restaurant requests table
export const restaurantRequests = pgTable("restaurant_requests", {
  id: serial("id").primaryKey(),
  restaurantName: text("restaurant_name").notNull(),
  contactInfo: text("contact_info").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'rejected'
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertRestaurantRequestSchema = createInsertSchema(restaurantRequests).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export type RestaurantRequest = typeof restaurantRequests.$inferSelect;
export type InsertRestaurantRequest = z.infer<typeof insertRestaurantRequestSchema>;
