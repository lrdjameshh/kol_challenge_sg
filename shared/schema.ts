import { pgTable, text, serial, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  department: text("department").notNull(),
  totalPosts: integer("total_posts").notNull().default(0),
  totalViews: integer("total_views").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
});

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // 'preset' or 'custom'
  requirements: json("requirements").$type<string[]>().notNull(),
  rewards: json("rewards").$type<Record<string, number>>().notNull(),
  isActive: integer("is_active").notNull().default(1),
  endDate: timestamp("end_date").notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  challengeId: integer("challenge_id"),
  challengeName: text("challenge_name").notNull(),
  platform: text("platform").notNull(), // 'tiktok' or 'instagram'
  postUrl: text("post_url").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'rejected'
  views: integer("views").notNull().default(0),
  earnings: integer("earnings").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  customDescription: text("custom_description"),
});

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  totalPosts: integer("total_posts").notNull().default(0),
  totalViews: integer("total_views").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
  memberCount: integer("member_count").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  totalPosts: true,
  totalViews: true,
  totalEarnings: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  status: true,
  views: true,
  earnings: true,
  createdAt: true,
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
  totalPosts: true,
  totalViews: true,
  totalEarnings: true,
  memberCount: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
