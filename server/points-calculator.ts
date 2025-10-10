import { db } from "./db";
import { posts, users } from "@shared/schema";
import { eq, sum, count, sql } from "drizzle-orm";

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
  totalPoints: number;
  penaltyApplied: boolean;
}

export async function calculatePostPoints(): Promise<PostCalculationResult[]> {
  console.log("Starting daily points calculation at", new Date().toISOString());

  try {
    // Get all posts
    const allPosts = await db.select().from(posts);

    // Group posts by user
    const postsByUser: Record<number, any[]> = {};
    for (const post of allPosts) {
      if (!postsByUser[post.userId]) postsByUser[post.userId] = [];
      postsByUser[post.userId].push(post);
    }

    const results: PostCalculationResult[] = [];

    for (const [userIdStr, userPosts] of Object.entries(postsByUser)) {
      const userId = Number(userIdStr);

      // --- Step 1: Filter to only approved/validated posts, then find top 3 by views ---
      const approvedPosts = userPosts.filter(post => {
        const status = String(post.status || '').toLowerCase();
        return status === 'approved' || status === 'validated';
      });
      const sortedByViews = [...approvedPosts].sort(
        (a, b) => (b.views || 0) - (a.views || 0)
      );
      const top3Posts = sortedByViews.slice(0, 3);
      const sumTop3Views = top3Posts.reduce(
        (acc, p) => acc + (p.views || 0),
        0
      );

      for (const post of userPosts) {
        const status = String(post.status || '').toLowerCase();
        const isApproved = status === 'approved' || status === 'validated';
        
        // Only calculate points for approved/validated posts
        if (!isApproved) {
          console.log(`Skipping post ${post.id} with status: '${post.status}' (not approved/validated)`);
          // Non-approved/validated posts = 0 points
          const result: PostCalculationResult = {
            postId: post.id,
            userId: post.userId,
            contentType: post.contentType,
            basePoints: 0,
            viewPoints: 0,
            engagementPoints: 0,
            bonusPoints: 0,
            totalPoints: 0,
            penaltyApplied: false,
          };
          results.push(result);

          await db.update(posts).set({ points: 0 }).where(eq(posts.id, post.id));
          continue;
        }

        // Base + Engagement points
        const basePoints =
          CONTENT_TYPE_POINTS[
            post.contentType as keyof typeof CONTENT_TYPE_POINTS
          ] || 50;
        const engagements = calculateEngagements(post);
        const engagementPoints = calculateEngagementPoints(engagements);

        // --- Step 2: Distribute view points only among top 3 approved posts ---
        let viewPoints = 0;
        if (top3Posts.find((p) => p.id === post.id)) {
          const share =
            sumTop3Views > 0 ? (post.views || 0) / sumTop3Views : 0;
          viewPoints = Math.round(sumTop3Views * share);
        }

        const totalPoints = basePoints + engagementPoints + viewPoints;

        await db
          .update(posts)
          .set({ points: totalPoints })
          .where(eq(posts.id, post.id));

        results.push({
          postId: post.id,
          userId: post.userId,
          contentType: post.contentType,
          basePoints,
          viewPoints,
          engagementPoints,
          bonusPoints: 0,
          totalPoints,
          penaltyApplied: false,
        });

        console.log(
          `Updated post ${post.id} (User ${userId}): Base=${basePoints}, Views=${
            post.views || 0
          }, Engagements=${engagements}, ViewPoints=${viewPoints}, Total=${totalPoints}`
        );
      }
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



async function updateUserTotals(): Promise<void> {
  // Get all approved/validated posts
  const allApprovedPosts = await db
    .select()
    .from(posts)
    .where(sql`LOWER(${posts.status}) IN ('approved', 'validated')`);

  // Group posts by user
  const postsByUser: Record<number, any[]> = {};
  for (const post of allApprovedPosts) {
    if (!postsByUser[post.userId]) postsByUser[post.userId] = [];
    postsByUser[post.userId].push(post);
  }

  // Calculate totals for each user (only top 3 posts by views)
  for (const [userIdStr, userPosts] of Object.entries(postsByUser)) {
    const userId = Number(userIdStr);
    
    // Sort posts by views (descending) and take top 3
    const top3Posts = [...userPosts]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 3);
    
    const totalPoints = userPosts.reduce((sum, post) => sum + (post.points || 0), 0);
    const totalPosts = userPosts.length;
    const totalViews = top3Posts.reduce((sum, post) => sum + (post.views || 0), 0); // Only top 3 posts
    
    await db
      .update(users)
      .set({
        totalPosts: totalPosts,
        totalViews: totalViews, // Only views from top 3 posts
        totalEarnings: totalPoints
      })
      .where(eq(users.id, userId));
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