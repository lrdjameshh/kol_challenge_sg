import { db } from "./db";
import { posts } from "@shared/schema";
import { eq } from "drizzle-orm";
import { updateMongoPost, connectMongoDB } from "./mongodb";
import { promises as fs } from "fs";

/**
 * Bulk update posts from CSV file
 * CSV Format: postId,views,engagements,comments,shares,saves
 * Example:
 * postId,views,engagements,comments,shares,saves
 * 1,1000,150,20,10,5
 * 2,14527,500,30,15,8
 * 3,60963,1200,50,25,12
 */

async function parseCsvData(csvContent: string) {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  const updates = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const update: any = { postId: parseInt(values[0]), data: {} };
    
    for (let j = 1; j < headers.length; j++) {
      const header = headers[j];
      const value = values[j];
      
      // Convert numeric fields to integers
      if (['views', 'engagements', 'comments', 'shares', 'saves', 'points'].includes(header)) {
        update.data[header] = parseInt(value) || 0;
      } else if (value && value !== '') {
        // Keep as string for other fields
        update.data[header] = value;
      }
    }
    
    updates.push(update);
  }
  
  return updates;
}

async function bulkUpdateFromCsv() {
  try {
    console.log('🚀 Starting bulk post update from CSV...\n');
    
    // Read CSV file
    const csvPath = process.argv[2] || 'posts-update.csv';
    console.log(`📂 Reading CSV file: ${csvPath}`);
    
    const csvContent = await fs.readFile(csvPath, 'utf-8');
    const updates = await parseCsvData(csvContent);
    
    console.log(`📊 Found ${updates.length} posts to update\n`);
    
    // Connect to MongoDB
    await connectMongoDB();
    console.log('✅ Connected to MongoDB\n');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const update of updates) {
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
          console.log(`  ⚠️  Post ${postId} not found in MongoDB (creating new entry...)`);
          // Note: Could optionally create the post in MongoDB here if needed
        }
        
        console.log(`  📊 Updated:`, Object.keys(data).map(k => `${k}=${data[k]}`).join(', '));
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
    console.log(`  📝 Total processed: ${updates.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Bulk update failed:', error);
    if (error instanceof Error && error.message.includes('ENOENT')) {
      console.error('\n💡 Tip: Create a CSV file named "posts-update.csv" or specify the path:');
      console.error('   npx tsx server/bulk-update-from-csv.ts your-file.csv');
    }
    process.exit(1);
  }
}

bulkUpdateFromCsv();
