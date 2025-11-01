import { db } from "./db";
import { posts } from "@shared/schema";
import { eq } from "drizzle-orm";
import { updateMongoPost, connectMongoDB } from "./mongodb";
import { promises as fs } from "fs";

/**
 * Update posts from the provided CSV file
 * CSV Format: id,post_url,Likes,Total Views,Status
 */

function parseNumber(value: string): number {
  if (!value || value.trim() === '') return 0;
  // Remove commas and parse
  return parseInt(value.replace(/,/g, ''), 10) || 0;
}

async function parseCsvFile(filePath: string) {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  
  const updates = [];
  
  // Skip header row (line 0)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // Skip empty lines
    
    const values = line.split(',');
    const postId = parseInt(values[0]);
    const likes = parseNumber(values[2]);
    const totalViews = parseNumber(values[3]);
    const status = values[4]?.toLowerCase().trim() || 'approved';
    
    if (isNaN(postId)) continue; // Skip invalid rows
    
    updates.push({
      postId,
      data: {
        engagements: likes,
        views: totalViews,
        status: status,
        points: totalViews, // Points = Views (1:1 mapping)
      }
    });
  }
  
  return updates;
}

async function updatePostsFromCsv() {
  try {
    console.log('🚀 Starting bulk post update from CSV...\n');
    
    const csvPath = 'attached_assets/posts (3)_1761984916318.csv';
    console.log(`📂 Reading CSV file: ${csvPath}\n`);
    
    const updates = await parseCsvFile(csvPath);
    console.log(`📊 Found ${updates.length} posts to update\n`);
    
    // Connect to MongoDB
    await connectMongoDB();
    console.log('✅ Connected to MongoDB\n');
    
    let successCount = 0;
    let errorCount = 0;
    let notFoundCount = 0;
    
    for (const update of updates) {
      const { postId, data } = update;
      
      try {
        // Update PostgreSQL
        const [updatedPost] = await db
          .update(posts)
          .set(data)
          .where(eq(posts.id, postId))
          .returning();
        
        if (!updatedPost) {
          console.log(`⚠️  Post ${postId} not found in PostgreSQL`);
          notFoundCount++;
          continue;
        }
        
        // Update MongoDB
        await updateMongoPost(postId, data);
        
        console.log(`✅ Post ${postId}: views=${data.views}, engagements=${data.engagements}, points=${data.points}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Error updating Post ${postId}:`, error);
        errorCount++;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 Update Summary:');
    console.log('='.repeat(60));
    console.log(`✅ Successfully updated: ${successCount} posts`);
    console.log(`⚠️  Not found: ${notFoundCount} posts`);
    console.log(`❌ Errors: ${errorCount}`);
    console.log(`📝 Total processed: ${updates.length}`);
    console.log('='.repeat(60));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Bulk update failed:', error);
    process.exit(1);
  }
}

updatePostsFromCsv();
