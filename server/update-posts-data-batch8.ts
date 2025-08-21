import { db } from './db';
import { posts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Data from the CSV file (posts (6)_1755742792569.csv)
const postUpdates = [
  { id: 21, views: null, engagement: null },
  { id: 22, views: 225400, engagement: 2823 },
  { id: 23, views: 2738, engagement: 23 },
  { id: 25, views: 1018, engagement: 22 },
  { id: 26, views: 1095, engagement: 22 },
  { id: 28, views: 305, engagement: 6 },
  { id: 29, views: 704, engagement: 6 },
  { id: 30, views: 97700, engagement: 4085 },
  { id: 31, views: 3661, engagement: 12 },
  { id: 32, views: 648, engagement: 6 },
  { id: 33, views: 45900, engagement: 341 },
  { id: 34, views: 3132, engagement: 9 },
  { id: 35, views: 633, engagement: 7 },
  { id: 36, views: 205300, engagement: 2921 },
  { id: 37, views: 125400, engagement: 2114 },
  { id: 38, views: 846, engagement: 12 },
  { id: 39, views: 15500, engagement: 82 },
  { id: 40, views: 868, engagement: 28 },
  { id: 41, views: 1720, engagement: 21 },
  { id: 42, views: 532, engagement: 20 },
  { id: 43, views: 727, engagement: 25 },
  { id: 44, views: 204, engagement: 3 },
  { id: 45, views: 0, engagement: 0 },
  { id: 46, views: 15100, engagement: 100 },
  { id: 48, views: 4384, engagement: 119 },
  { id: 49, views: 1037, engagement: 13 },
  { id: 51, views: 0, engagement: 0 },
  { id: 52, views: 691, engagement: 8 },
  { id: 53, views: 159, engagement: 6 },
  { id: 54, views: 488, engagement: 5 },
  { id: 55, views: 636, engagement: 3 },
  { id: 56, views: 228, engagement: 4 },
  { id: 57, views: null, engagement: 0 },
  { id: 58, views: null, engagement: 0 },
  { id: 59, views: 735600, engagement: 18987 },
  { id: 60, views: 1066, engagement: 19 },
  { id: 61, views: 560, engagement: 23 },
  { id: 62, views: null, engagement: 0 },
  { id: 63, views: null, engagement: 0 },
  { id: 64, views: null, engagement: 0 },
  { id: 65, views: 6007, engagement: 1 },
  { id: 66, views: 577, engagement: 15 },
  { id: 67, views: 706, engagement: 11 },
  { id: 68, views: 0, engagement: 0 },
  { id: 69, views: 679, engagement: 25 },
  { id: 70, views: 492, engagement: 4 },
  { id: 71, views: null, engagement: 0 },
  { id: 72, views: null, engagement: 0 },
  { id: 73, views: 403, engagement: 7 },
  { id: 74, views: 1087, engagement: 6 },
  { id: 75, views: 724, engagement: 3 },
  { id: 76, views: 434, engagement: 11 },
  { id: 77, views: 205200, engagement: 3180 },
  { id: 78, views: 512, engagement: 5 },
  { id: 79, views: null, engagement: 0 },
  { id: 82, views: 818, engagement: 17 },
  { id: 83, views: 21, engagement: 3 },
  { id: 84, views: 397, engagement: 0 },
  { id: 85, views: 11700, engagement: 154 },
  { id: 86, views: 250, engagement: 6 },
  { id: 87, views: 729, engagement: 6 },
  { id: 88, views: 303, engagement: 8 },
  { id: 89, views: 495, engagement: 6 },
  { id: 90, views: 263, engagement: 8 },
  { id: 91, views: 14200, engagement: 114 },
  { id: 92, views: 5214, engagement: 75 },
  { id: 93, views: 264, engagement: 7 },
  { id: 94, views: 1369, engagement: 2 },
  { id: 96, views: 246700, engagement: 8240 },
  { id: 97, views: 237, engagement: 4 },
  { id: 98, views: 351, engagement: 6 },
  { id: 99, views: 284, engagement: 11 },
  { id: 100, views: 420, engagement: 4 },
  { id: 101, views: 115, engagement: 2 },
  { id: 102, views: 270, engagement: 0 },
  { id: 103, views: null, engagement: 109 },
  { id: 104, views: null, engagement: 0 },
  { id: 105, views: null, engagement: 0 },
  { id: 106, views: null, engagement: 0 },
  { id: 107, views: null, engagement: 0 },
  { id: 108, views: null, engagement: 0 },
  { id: 109, views: null, engagement: 0 },
  { id: 110, views: 193, engagement: 8 },
  { id: 111, views: null, engagement: 0 },
  { id: 112, views: null, engagement: 0 },
  { id: 113, views: null, engagement: 0 },
  { id: 114, views: 284, engagement: 4 },
  { id: 115, views: null, engagement: 0 },
  { id: 116, views: 259, engagement: 0 },
  { id: 117, views: 834, engagement: 11 },
  { id: 118, views: 169, engagement: 14 },
  { id: 119, views: null, engagement: 0 },
  { id: 120, views: null, engagement: 0 },
  { id: 121, views: 7, engagement: 0 },
  { id: 122, views: null, engagement: 0 },
  { id: 123, views: null, engagement: 0 },
  { id: 124, views: 107, engagement: 0 },
  { id: 125, views: null, engagement: 0 },
  { id: 126, views: 152, engagement: 7 },
  { id: 127, views: null, engagement: 155 },
  { id: 128, views: 97, engagement: 1 },
  { id: 129, views: 14, engagement: 0 },
  { id: 130, views: null, engagement: 0 },
  { id: 131, views: 595, engagement: 11 }
];

async function updatePostsData() {
  try {
    console.log('Starting post data update batch 8...');
    
    let updatedCount = 0;
    let skippedCount = 0;
    
    for (const update of postUpdates) {
      try {
        // Check if post exists
        const existingPosts = await db.select().from(posts).where(eq(posts.id, update.id));
        
        if (existingPosts.length === 0) {
          console.log(`Post ${update.id} not found, skipping...`);
          skippedCount++;
          continue;
        }
        
        // Update the post - set views to 0 if null to avoid constraint violations
        await db.update(posts)
          .set({
            views: update.views ?? 0,
            engagement: update.engagement ?? 0,
            updatedAt: new Date()
          })
          .where(eq(posts.id, update.id));
        
        console.log(`Updated post ${update.id}: views=${update.views}, engagement=${update.engagement}`);
        updatedCount++;
        
      } catch (error) {
        console.error(`Error updating post ${update.id}:`, error);
      }
    }
    
    console.log(`\nBatch 8 update completed:`);
    console.log(`- Updated: ${updatedCount} posts`);
    console.log(`- Skipped: ${skippedCount} posts (not found)`);
    console.log(`- Total processed: ${postUpdates.length} entries`);
    
  } catch (error) {
    console.error('Error in batch update:', error);
    process.exit(1);
  }
}

// Run the update if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  updatePostsData().then(() => {
    console.log('Update completed successfully');
    process.exit(0);
  }).catch((error) => {
    console.error('Update failed:', error);
    process.exit(1);
  });
}

export { updatePostsData };