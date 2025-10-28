import { db } from "./db";
import { posts, users } from "@shared/schema";
import { eq, sum, count, sql } from "drizzle-orm";

// Points = Views (direct 1:1 mapping)
// No tranches, no multipliers - just raw view count

export interface PostCalculationResult {
  postId: number;
  userId: number;
  views: number;
  totalPoints: number;
}

export async function calculatePostPoints(): Promise<PostCalculationResult[]> {
  console.log("Starting daily points calculation at", new Date().toISOString());

  try {
    // Get all posts
    const allPosts = await db.select().from(posts);
    const results: PostCalculationResult[] = [];

    for (const post of allPosts) {
      const status = String(post.status || '').toLowerCase();
      const isApproved = status === 'approved' || status === 'validated';
      
      // Only calculate points for approved/validated posts
      if (!isApproved) {
        console.log(`Skipping post ${post.id} with status: '${post.status}' (not approved/validated)`);
        const result: PostCalculationResult = {
          postId: post.id,
          userId: post.userId,
          views: post.views || 0,
          totalPoints: 0,
        };
        results.push(result);
        await db.update(posts).set({ points: 0 }).where(eq(posts.id, post.id));
        continue;
      }

      // Points = Views (1:1 mapping)
      const views = post.views || 0;
      const viewPoints = views; // Direct mapping: points = views

      await db
        .update(posts)
        .set({ points: viewPoints })
        .where(eq(posts.id, post.id));

      results.push({
        postId: post.id,
        userId: post.userId,
        views,
        totalPoints: viewPoints,
      });

      console.log(
        `Updated post ${post.id}: Views=${views}, Points=${viewPoints}`
      );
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