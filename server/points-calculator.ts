import { db } from "./db";
import { posts, pointsSystem, users, socialAccounts } from "@shared/schema";
import { eq, sum, count, sql } from "drizzle-orm";

// View-based points system
export const VIEW_POINT_TRANCHES = [
  { min: 10, max: 9999, points: 200 },
  { min: 10000, max: 49999, points: 300 },
  { min: 50000, max: 99999, points: 480 },
  { min: 100000, max: 199999, points: 1400 },
  { min: 200000, max: 699999, points: 2700 },
  { min: 700000, max: 1000000, points: 5400 }
] as const;

// Engagement-based points system
export const ENGAGEMENT_POINT_TRANCHES = [
  { min: 10, max: 99, points: 200 },
  { min: 100, max: 499, points: 300 },
  { min: 500, max: 999, points: 480 },
  { min: 1000, max: 1999, points: 750 },
  { min: 2000, max: 3999, points: 1200 },
  { min: 4000, max: 6999, points: 1900 },
  { min: 7000, max: Infinity, points: 4000 }
] as const;

// Content type base points
export const CONTENT_TYPE_POINTS = {
  video: 100,
  photo: 50,
  blog: 500,
  post: 50,
  review: 50
} as const;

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
    
    const results: PostCalculationResult[] = [];
    
    for (const post of allPosts) {
      // CRITICAL: Refused posts get 0 points
      if (post.status === 'refused') {
        console.log(`Post ${post.id}: Status=refused -> Setting points to 0`);
        
        const result: PostCalculationResult = {
          postId: post.id,
          userId: post.userId,
          contentType: post.contentType,
          basePoints: 0,
          viewPoints: 0,
          engagementPoints: 0,
          bonusPoints: 0,
          newAccountMultiplier: 1.0,
          totalPoints: 0,
          penaltyApplied: false
        };
        
        results.push(result);
        
        // Update the post with 0 points
        await db.update(posts).set({ points: 0 }).where(eq(posts.id, post.id));
        console.log(`Updated post ${post.id}: 0 points (refused)`);
        continue;
      }
      
      // Calculate points using new tranche-based system for approved/pending posts
      const basePoints = CONTENT_TYPE_POINTS[post.contentType as keyof typeof CONTENT_TYPE_POINTS] || 50;
      const viewPoints = calculateViewPoints(post.views || 0);
      const engagements = calculateEngagements(post);
      const engagementPoints = calculateEngagementPoints(engagements);
      let bonusPoints = 0;
      let penaltyApplied = false;
      
      console.log(`Post ${post.id}: Base=${basePoints}, Views=${post.views || 0} -> ViewPoints=${viewPoints}, Engagements=${engagements} -> EngagementPoints=${engagementPoints}`);
      
      // Calculate total points: Base + View Points + Engagement Points
      let totalPoints = basePoints + viewPoints + engagementPoints;
      
      // Apply new account multiplier (1.5x for new accounts)
      const isNewAcct = await isNewAccount(post.socialAccountId);
      const newAccountMultiplier = isNewAcct ? 1.5 : 1.0;
      if (newAccountMultiplier > 1.0) {
        // Apply multiplier only to view and engagement points, not base points
        const tierPoints = viewPoints + engagementPoints;
        const multipliedTierPoints = Math.floor(tierPoints * newAccountMultiplier);
        totalPoints = basePoints + multipliedTierPoints;
        console.log(`Post ${post.id}: Applied 1.5x multiplier only to tier points (${tierPoints} -> ${multipliedTierPoints}). Final total: ${totalPoints}`);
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

function calculateViewPoints(views: number): number {
  // Posts with less than 10 views get 0 points
  if (views < 10) {
    return 0;
  }
  
  for (const tranche of VIEW_POINT_TRANCHES) {
    if (views >= tranche.min && views <= tranche.max) {
      return tranche.points;
    }
  }
  // If views exceed the highest tranche, return the highest points
  return VIEW_POINT_TRANCHES[VIEW_POINT_TRANCHES.length - 1].points;
}

function calculateEngagementPoints(engagements: number): number {
  // Posts with less than 10 engagements get 0 points
  if (engagements < 10) {
    return 0;
  }
  
  for (const tranche of ENGAGEMENT_POINT_TRANCHES) {
    if (engagements >= tranche.min && (tranche.max === Infinity || engagements <= tranche.max)) {
      return tranche.points;
    }
  }
  // If engagements exceed the highest tranche, return the highest points
  return ENGAGEMENT_POINT_TRANCHES[ENGAGEMENT_POINT_TRANCHES.length - 1].points;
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