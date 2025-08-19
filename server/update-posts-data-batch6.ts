import { db } from "./db";
import { posts } from "@shared/schema";
import { eq } from "drizzle-orm";

const postUpdates = [
  { id: 21, views: null, engagements: null }, // Lemon8 - no data
  { id: 22, views: 219200, engagements: 8149 },
  { id: 23, views: 2680, engagements: 93 },
  { id: 25, views: 1003, engagements: 50 },
  { id: 26, views: 1072, engagements: 57 },
  { id: 28, views: 292, engagements: 19 },
  { id: 29, views: 699, engagements: 44 },
  { id: 30, views: 93300, engagements: 7074 },
  { id: 31, views: 3531, engagements: 185 },
  { id: 32, views: 611, engagements: 39 },
  { id: 33, views: 44900, engagements: 840 },
  { id: 34, views: 3109, engagements: 209 },
  { id: 35, views: 609, engagements: 30 },
  { id: 36, views: 197200, engagements: 12315 },
  { id: 37, views: 122300, engagements: 10876 },
  { id: 38, views: 801, engagements: 41 },
  { id: 39, views: 15000, engagements: 1467 },
  { id: 40, views: 866, engagements: 55 },
  { id: 41, views: 1706, engagements: 60 },
  { id: 42, views: 519, engagements: 44 },
  { id: 43, views: 687, engagements: 56 },
  { id: 44, views: 200, engagements: 20 },
  { id: 45, views: 0, engagements: 0 },
  { id: 46, views: 14400, engagements: 1122 },
  { id: 48, views: 3561, engagements: 306 },
  { id: 49, views: 1004, engagements: 57 },
  { id: 51, views: 0, engagements: 0 },
  { id: 52, views: 664, engagements: 60 },
  { id: 53, views: 157, engagements: 16 },
  { id: 54, views: 452, engagements: 30 },
  { id: 55, views: 616, engagements: 28 },
  { id: 56, views: 196, engagements: 18 },
  { id: 57, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 58, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 59, views: 707500, engagements: 60484 },
  { id: 60, views: 978, engagements: 77 },
  { id: 61, views: 528, engagements: 72 },
  { id: 62, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 63, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 64, views: null, engagements: 0 }, // Instagram - no views data
  { id: 65, views: 4853, engagements: 1 },
  { id: 66, views: 542, engagements: 38 },
  { id: 67, views: 701, engagements: 60 },
  { id: 68, views: 0, engagements: 0 },
  { id: 69, views: 677, engagements: 72 },
  { id: 70, views: 423, engagements: 22 },
  { id: 71, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 72, views: null, engagements: 0 }, // Instagram - no views data
  { id: 73, views: 366, engagements: 21 },
  { id: 74, views: 921, engagements: 6 },
  { id: 75, views: 711, engagements: 3 },
  { id: 76, views: 401, engagements: 35 },
  { id: 77, views: 196500, engagements: 9894 },
  { id: 78, views: 475, engagements: 56 },
  { id: 79, views: null, engagements: 0 }, // Empty row
  { id: 82, views: 718, engagements: 51 },
  { id: 83, views: 21, engagements: 5 },
  { id: 85, views: 10800, engagements: 1073 },
  { id: 86, views: 186, engagements: 21 },
  { id: 87, views: 588, engagements: 47 },
  { id: 88, views: 282, engagements: 31 },
  { id: 89, views: 450, engagements: 33 },
  { id: 90, views: 242, engagements: 22 },
  { id: 91, views: 13000, engagements: 374 },
  { id: 92, views: 1932, engagements: 117 },
  { id: 93, views: 240, engagements: 18 },
  { id: 96, views: 182400, engagements: 12193 },
  { id: 97, views: 208, engagements: 12 },
  { id: 98, views: 268, engagements: 22 },
  { id: 99, views: 178, engagements: 24 },
  { id: 100, views: 408, engagements: 36 },
  { id: 101, views: 112, engagements: 6 },
  { id: 103, views: null, engagements: 87 }, // LinkedIn - no views data
  { id: 104, views: null, engagements: 0 }, // Empty row
  { id: 105, views: null, engagements: 0 }, // Empty row
  { id: 106, views: null, engagements: 0 }, // Empty row
  { id: 107, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 108, views: null, engagements: 0 }, // Lemon8 - no views data
  { id: 109, views: null, engagements: 0 }, // Empty row
];

async function updatePostsData() {
  console.log("Starting batch 6 posts data update...");
  
  let updatedCount = 0;
  let skippedCount = 0;

  for (const update of postUpdates) {
    try {
      // Check if post exists
      const existingPost = await db.select().from(posts).where(eq(posts.id, update.id)).limit(1);
      
      if (existingPost.length === 0) {
        console.log(`Post ${update.id} not found, skipping...`);
        skippedCount++;
        continue;
      }

      // Update views and engagements (only if we have data)
      const updateData: any = {};
      
      if (update.views !== null) {
        updateData.views = update.views;
      }
      
      if (update.engagements !== null) {
        updateData.engagements = update.engagements;
      }

      // Only update if we have data to update
      if (Object.keys(updateData).length > 0) {
        await db.update(posts)
          .set(updateData)
          .where(eq(posts.id, update.id));

        console.log(`Updated post ${update.id}: views=${update.views || 'unchanged'}, engagements=${update.engagements || 'unchanged'}`);
        updatedCount++;
      } else {
        console.log(`No valid data for post ${update.id}, skipping...`);
        skippedCount++;
      }
      
    } catch (error) {
      console.error(`Error updating post ${update.id}:`, error);
    }
  }

  console.log(`Batch 6 update completed: ${updatedCount} posts updated, ${skippedCount} posts skipped`);
}

// Run the update
updatePostsData().catch(console.error);