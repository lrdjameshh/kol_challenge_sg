import { db } from "./db";
import { posts } from "@shared/schema";
import { eq, inArray } from "drizzle-orm";
import { updateMongoPost, connectMongoDB } from "./mongodb";

/**
 * Bulk update posts by post IDs
 * Updates both PostgreSQL and MongoDB
 */

// CONFIGURE YOUR UPDATES HERE
const UPDATES = [
  {
    postId: 1,
    data: {
      views: 1000,
      engagements: 150,
      comments: 20,
      shares: 10,
      saves: 5,
      // Add any other fields you want to update
    }
  },
  {
    postId: 2,
    data: {
      views: 14527,
      engagements: 500,
      comments: 30,
      shares: 15,
      saves: 8,
    }
  },
  // Add more posts here...
];

async function bulkUpdatePosts() {
  try {
    console.log('🚀 Starting bulk post update...\n');
    
    // Connect to MongoDB
    await connectMongoDB();
    console.log('✅ Connected to MongoDB\n');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const update of UPDATES) {
      const { postId, data } = update;
      
      try {
        console.log(`📝 Updating Post ID: ${postId}`);
        
        // Update PostgreSQL
        const [updatedPost] = await db
          .update(posts)
          .set(data)
          .where(eq(posts.id, postId))
          .returning();
        
        if (!updatedPost) {
          console.log(`  ⚠️  Post ${postId} not found in PostgreSQL`);
          errorCount++;
          continue;
        }
        
        console.log(`  ✅ PostgreSQL updated`);
        
        // Update MongoDB
        const mongoUpdated = await updateMongoPost(postId, data);
        if (mongoUpdated) {
          console.log(`  ✅ MongoDB updated`);
        } else {
          console.log(`  ⚠️  Post ${postId} not found in MongoDB (may not exist yet)`);
        }
        
        console.log(`  📊 Updated fields:`, Object.keys(data).join(', '));
        console.log('');
        
        successCount++;
      } catch (error) {
        console.error(`  ❌ Error updating Post ${postId}:`, error);
        errorCount++;
      }
    }
    
    console.log('\n📊 Summary:');
    console.log(`  ✅ Successfully updated: ${successCount} posts`);
    console.log(`  ❌ Errors: ${errorCount}`);
    console.log(`  📝 Total processed: ${UPDATES.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Bulk update failed:', error);
    process.exit(1);
  }
}

bulkUpdatePosts();
