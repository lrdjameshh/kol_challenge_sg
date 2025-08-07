import { db } from "./db";
import { posts, pointsSystem, users, socialAccounts } from "@shared/schema";
import { eq, sum, count, sql } from "drizzle-orm";

export interface PostCalculationResult {
  postId: number;
  userId: number;
  contentType: string;
  basePoints: number;
  viewPoints: number;
  engagementPoints: number;
  bonusPoints: number;
  newAccountMultiplier: number;
  totalPoints: number;
  penaltyApplied: boolean;
}

export async function calculatePostPoints(): Promise<PostCalculationResult[]> {
  console.log("Starting daily points calculation at", new Date().toISOString());
  
  try {
    // Get all posts that need point calculation
    const allPosts = await db.select().from(posts);
    
    // Get points system configuration
    const pointsConfig = await db.select().from(pointsSystem).where(eq(pointsSystem.isActive, true));
    
    // Create a map for quick lookup of points config by content type
    const pointsMap = new Map();
    pointsConfig.forEach(config => {
      pointsMap.set(config.contentType, config);
    });
    
    const results: PostCalculationResult[] = [];
    
    for (const post of allPosts) {
      const config = pointsMap.get(post.contentType);
      if (!config) {
        console.warn(`No points configuration found for content type: ${post.contentType}`);
        continue;
      }
      
      // Calculate points based on formula: Base Points + (Views × Multiplier) + (Engagements × Multiplier)
      let basePoints = config.basePoints;
      const viewPoints = post.views * config.viewMultiplier;
      const engagementPoints = calculateEngagements(post) * config.engagementMultiplier;
      let bonusPoints = 0;
      let penaltyApplied = false;
      
      // Apply penalties (e.g., blog posts under 300 words)
      if (config.penaltyPercentage > 0 && config.minimumRequirement) {
        // For blog posts, we'd need to check word count - simplified for now
        if (post.contentType === 'blog' && shouldApplyPenalty(post)) {
          basePoints = Math.floor(basePoints * (100 - config.penaltyPercentage) / 100);
          penaltyApplied = true;
        }
      }
      
      // Apply bonus points
      if (config.bonusPoints > 0 && shouldApplyBonus(post, config.bonusCondition)) {
        bonusPoints = config.bonusPoints;
      }
      
      // Calculate total before new account multiplier
      let totalPoints = basePoints + viewPoints + engagementPoints + bonusPoints;
      
      // Apply new account multiplier (stored as percentage, e.g., 150 = 1.5x)
      const newAccountMultiplier = config.newAccountMultiplier / 100;
      if (await isNewAccount(post.socialAccountId)) {
        totalPoints = Math.floor(totalPoints * newAccountMultiplier);
      }
      
      // Update post with calculated points
      await db
        .update(posts)
        .set({ 
          points: totalPoints
        })
        .where(eq(posts.id, post.id));
      
      results.push({
        postId: post.id,
        userId: post.userId,
        contentType: post.contentType,
        basePoints,
        viewPoints,
        engagementPoints,
        bonusPoints,
        newAccountMultiplier,
        totalPoints,
        penaltyApplied
      });
      
      console.log(`Updated post ${post.id}: ${totalPoints} points`);
    }
    
    // Update user totals
    await updateUserTotals();
    
    console.log(`Points calculation completed. Processed ${results.length} posts.`);
    return results;
    
  } catch (error) {
    console.error("Error during points calculation:", error);
    throw error;
  }
}

function calculateEngagements(post: any): number {
  // Use the actual engagements from the database if available
  // Otherwise fallback to estimated calculation based on platform
  if (post.engagements && post.engagements > 0) {
    return post.engagements;
  }
  
  // Fallback estimation for posts without engagement data
  const baseEngagementRate = post.platform === 'tiktok' ? 0.04 : 0.02;
  return Math.floor(post.views * baseEngagementRate);
}

function shouldApplyPenalty(post: any): boolean {
  // This would check if blog post meets minimum requirements
  // For now, we'll apply penalty to 20% of blog posts randomly
  return post.contentType === 'blog' && Math.random() < 0.2;
}

function shouldApplyBonus(post: any, bonusCondition: string | null): boolean {
  // Check if bonus conditions are met
  if (!bonusCondition) return false;
  
  // Example: "Add a photo" bonus for LinkedIn posts
  if (bonusCondition.includes("photo") && post.contentType === 'linkedin') {
    return Math.random() < 0.6; // 60% of LinkedIn posts have photos
  }
  
  return false;
}

async function isNewAccount(socialAccountId: number | null): Promise<boolean> {
  if (!socialAccountId) return false;
  
  try {
    const [account] = await db
      .select()
      .from(socialAccounts)
      .where(eq(socialAccounts.id, socialAccountId));
    
    return account?.createdForCampaign || false;
  } catch (error) {
    console.error("Error checking social account:", error);
    return false;
  }
}

async function updateUserTotals(): Promise<void> {
  // Aggregate points by user and update user totals (exclude rejected posts)
  const userAggregates = await db
    .select({
      userId: posts.userId,
      totalPoints: sum(posts.points),
      totalPosts: count(),
      totalViews: sum(posts.views)
    })
    .from(posts)
    .where(sql`${posts.status} != 'rejected'`)
    .groupBy(posts.userId);
  
  for (const aggregate of userAggregates) {
    await db
      .update(users)
      .set({
        totalPosts: Number(aggregate.totalPosts) || 0,
        totalViews: Number(aggregate.totalViews) || 0,
        totalEarnings: Number(aggregate.totalPoints) || 0 // Using points as earnings for now
      })
      .where(eq(users.id, aggregate.userId));
  }
}

// Schedule the daily calculation
export function schedulePointsCalculation(): void {
  const now = new Date();
  const target = new Date();
  target.setHours(18, 0, 0, 0); // 6:00 PM
  
  // If it's already past 6 PM today, schedule for tomorrow
  if (now > target) {
    target.setDate(target.getDate() + 1);
  }
  
  const msUntilTarget = target.getTime() - now.getTime();
  
  console.log(`Scheduling points calculation for ${target.toISOString()}`);
  
  setTimeout(() => {
    calculatePostPoints().catch(console.error);
    
    // Schedule the next calculation (24 hours later)
    setInterval(() => {
      calculatePostPoints().catch(console.error);
    }, 24 * 60 * 60 * 1000); // 24 hours
    
  }, msUntilTarget);
}