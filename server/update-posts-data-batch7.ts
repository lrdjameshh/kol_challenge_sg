import { db } from "./db";
import { posts } from "@shared/schema";
import { eq } from "drizzle-orm";

// Helper function to parse comma-formatted numbers
function parseNumber(value: string | number): number | null {
  if (typeof value === 'number') return value;
  if (!value || value === '') return null;
  
  // Remove commas and parse
  const cleaned = value.toString().replace(/,/g, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

const postUpdates = [
  { id: 21, postUrl: "https://s.lemon8-app.com/al/GgUTysfFeT", views: null, engagements: null },
  { id: 22, postUrl: "https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594", views: 222400, engagements: 2760 },
  { id: 23, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583", views: 2698, engagements: 23 },
  { id: 25, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146", views: 1011, engagements: 21 },
  { id: 26, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487", views: 1079, engagements: 22 },
  { id: 28, postUrl: "https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146", views: 300, engagements: 6 },
  { id: 29, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146", views: 701, engagements: 6 },
  { id: 30, postUrl: "https://www.tiktok.com/@nonchopkin/video/7535289611136896276", views: 95700, engagements: 4015 },
  { id: 31, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992", views: 3554, engagements: 12 },
  { id: 32, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687", views: 626, engagements: 6 },
  { id: 33, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122", views: 45500, engagements: 335 },
  { id: 34, postUrl: "https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343", views: 3129, engagements: 9 },
  { id: 35, postUrl: "https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216", views: 632, engagements: 7 },
  { id: 36, postUrl: "https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296", views: 201300, engagements: 2860 },
  { id: 37, postUrl: "https://www.tiktok.com/@nonchopkin/video/7536036737001196801", views: 124000, engagements: 2092 },
  { id: 38, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381", views: 819, engagements: 10 },
  { id: 39, postUrl: "https://www.tiktok.com/@kinyup168/video/7536440783281376530", views: 15300, engagements: 81 },
  { id: 40, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922", views: 866, engagements: 28 },
  { id: 41, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488", views: 1713, engagements: 21 },
  { id: 42, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560", views: 527, engagements: 20 },
  { id: 43, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063", views: 708, engagements: 26 },
  { id: 44, postUrl: "https://www.tiktok.com/@kk.wong68/video/7537236508692974856", views: 204, engagements: 3 },
  { id: 45, postUrl: "https://www.tiktok.com/@kk.wong68/video/7537244139809754376", views: 0, engagements: 0 },
  { id: 46, postUrl: "https://www.tiktok.com/@kinyup168/video/7537249112857660679", views: 14900, engagements: 96 },
  { id: 48, postUrl: "https://www.tiktok.com/@hiumeuarai/video/7535551149592579336", views: 4140, engagements: 114 },
  { id: 49, postUrl: "https://www.tiktok.com/@hiumeuarai/video/7535886569341914376", views: 1015, engagements: 13 },
  { id: 51, postUrl: "https://www.tiktok.com/@kk.wong68/video/753725216785013479", views: 0, engagements: 0 },
  { id: 52, postUrl: "https://www.tiktok.com/@kinkubmae18/video/7537307484009155848", views: 684, engagements: 8 },
  { id: 53, postUrl: "https://www.tiktok.com/@sittingeating/video/7537301752920509717", views: 158, engagements: 6 },
  { id: 54, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205", views: 465, engagements: 5 },
  { id: 55, postUrl: "https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712", views: 631, engagements: 3 },
  { id: 56, postUrl: "https://www.tiktok.com/@hiumeuarai/video/7537418697921563911", views: 216, engagements: 4 },
  { id: 57, postUrl: "https://s.lemon8-app.com/al/GgTFNZRdRY", views: null, engagements: 0 },
  { id: 58, postUrl: "https://s.lemon8-app.com/al/GghZpUhbyT", views: null, engagements: 0 },
  { id: 59, postUrl: "https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648", views: 723600, engagements: 18587 },
  { id: 60, postUrl: "https://www.tiktok.com/@hungrygai/video/7537578315213770002", views: 1023, engagements: 19 },
  { id: 61, postUrl: "https://www.tiktok.com/@justhungryyet/video/7536402279897763090", views: 546, engagements: 23 },
  { id: 62, postUrl: "https://s.lemon8-app.com/s/GgmmsFMjbT", views: null, engagements: 0 },
  { id: 63, postUrl: "https://s.lemon8-app.com/s/GgbvsvMjbT", views: null, engagements: 0 },
  { id: 64, postUrl: "https://www.instagram.com/reel/DNE_xxKznGl", views: null, engagements: 0 },
  { id: 65, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098", views: 5306, engagements: 1 },
  { id: 66, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690", views: 569, engagements: 14 },
  { id: 67, postUrl: "https://www.tiktok.com/@kinkubmae18/video/7537705539678031122", views: 704, engagements: 11 },
  { id: 68, postUrl: "https://www.tiktok.com/@eatwithaemz/video/7537990179118681362", views: 0, engagements: 0 },
  { id: 69, postUrl: "https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157", views: 677, engagements: 25 },
  { id: 70, postUrl: "https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840", views: 463, engagements: 4 },
  { id: 71, postUrl: "https://s.lemon8-app.com/s/GgTFZQyMkT", views: null, engagements: 0 },
  { id: 72, postUrl: "https://www.instagram.com/reel/DNThAhEzhHf/?igsh=MWx1cjFncnplNXpicw", views: null, engagements: 0 },
  { id: 73, postUrl: "https://www.tiktok.com/@hiumeuarai/video/7538152379242401031", views: 388, engagements: 7 },
  { id: 74, postUrl: "https://www.tiktok.com/@hungrygai/video/7538101251301559570", views: 945, engagements: 6 },
  { id: 75, postUrl: "https://www.tiktok.com/@kinkubmae18/video/7538096434063674642", views: 716, engagements: 3 },
  { id: 76, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346", views: 426, engagements: 11 },
  { id: 77, postUrl: "https://www.tiktok.com/@nonchopkin/video/7538380183275982100", views: 201100, engagements: 3057 },
  { id: 78, postUrl: "https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557", views: 480, engagements: 4 },
  { id: 79, postUrl: "", views: null, engagements: 0 },
  { id: 82, postUrl: "https://www.tiktok.com/@eatwithaemz/video/7538737040125463816", views: 772, engagements: 17 },
  { id: 83, postUrl: "https://www.tiktok.com/@liburan_thailand/video/7537569035936894229", views: 21, engagements: 3 },
  { id: 84, postUrl: "https://www.instagram.com/p/DNQVfhnzXSH/", views: 393, engagements: 0 },
  { id: 85, postUrl: "https://www.tiktok.com/@earngearth_th/video/7538674693302160648", views: 11300, engagements: 151 },
  { id: 86, postUrl: "https://www.tiktok.com/@hungrygai/video/7538827612320337159", views: 203, engagements: 6 },
  { id: 87, postUrl: "https://www.tiktok.com/@hungrygai/video/7538832677370203410", views: 603, engagements: 6 },
  { id: 88, postUrl: "https://www.tiktok.com/@ginriap/video/7538097470211984647", views: 297, engagements: 8 },
  { id: 89, postUrl: "https://www.tiktok.com/@ginriap/video/7539169787990084882", views: 492, engagements: 7 },
  { id: 90, postUrl: "https://www.tiktok.com/@hiumeuarai/video/7538901177216371975", views: 256, engagements: 8 },
  { id: 91, postUrl: "https://www.tiktok.com/@hungrygai/video/7539176687674739975", views: 14000, engagements: 113 },
  { id: 92, postUrl: "https://www.tiktok.com/@hungrygai/video/7539477108251282696", views: 4721, engagements: 71 },
  { id: 93, postUrl: "https://www.tiktok.com/@umam_syarief/video/7539513918121626888", views: 259, engagements: 7 },
  { id: 94, postUrl: "https://www.instagram.com/p/DNdBFoCzXOd/", views: 1356, engagements: 2 },
  { id: 96, postUrl: "https://www.tiktok.com/@nonchopkin/video/7539372003279686932", views: 226600, engagements: 7454 },
  { id: 97, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7539151787945708807", views: 228, engagements: 4 },
  { id: 98, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7539559841921027335", views: 333, engagements: 6 },
  { id: 99, postUrl: "https://www.tiktok.com/@justhungryyet/video/7539544122223267079", views: 257, engagements: 11 },
  { id: 100, postUrl: "https://www.tiktok.com/@kinkubmae18/video/7538458012357332242", views: 414, engagements: 4 },
  { id: 101, postUrl: "https://www.tiktok.com/@liburan_thailand/video/7539020373572979988", views: 113, engagements: 2 },
  { id: 102, postUrl: "https://www.instagram.com/p/DNZ4vAqzdGB/", views: 263, engagements: 0 },
  { id: 103, postUrl: "https://www.linkedin.com/posts/surasit-sachdev-74057534_as-the-ceo-of-a-restaurant-related-platform-activity-7363100020545392641-E9va?", views: null, engagements: 109 },
  { id: 104, postUrl: "", views: null, engagements: 0 },
  { id: 105, postUrl: "", views: null, engagements: 0 },
  { id: 106, postUrl: "", views: null, engagements: 0 },
  { id: 107, postUrl: "https://s.lemon8-app.com/al/GgMrQwbvmY", views: null, engagements: 0 },
  { id: 108, postUrl: "https://s.lemon8-app.com/al/GgbvbRsTmY", views: null, engagements: 0 },
  { id: 109, postUrl: "", views: null, engagements: 0 },
  { id: 110, postUrl: "https://www.tiktok.com/@khumkubdeal2463/video/7539887153401040146", views: 181, engagements: 8 },
  { id: 111, postUrl: "https://www.instagram.com/p/DNfy3xATpwC", views: null, engagements: 0 },
  { id: 112, postUrl: "", views: null, engagements: 0 },
  { id: 113, postUrl: "", views: null, engagements: 0 },
  { id: 114, postUrl: "https://www.tiktok.com/@umam_syarief/video/7539890173778185490", views: 273, engagements: 4 },
  { id: 115, postUrl: "", views: null, engagements: 0 },
  { id: 116, postUrl: "https://www.tiktok.com/@kk.wong68/video/7540171709840641287", views: 209, engagements: 0 },
  { id: 117, postUrl: "https://www.tiktok.com/@hungrygai/video/7540249792518081799", views: 410, engagements: 10 },
  { id: 118, postUrl: "https://www.tiktok.com/@vogartthecat/video/7540281174858484997", views: 116, engagements: 13 },
  { id: 119, postUrl: "", views: null, engagements: 0 },
  { id: 120, postUrl: "", views: null, engagements: 0 },
  { id: 121, postUrl: "https://x.com/scottbc15/status/1957800320006029721?s=46&t=O0yCFuSEVOhXY5qU9w8YqA", views: 7, engagements: 0 },
  { id: 122, postUrl: "", views: null, engagements: 0 },
  { id: 123, postUrl: "https://www.threads.com/@youronly.span/post/DNih38ATJow2teoMV8wfciMxLjLF2HQW4i--7Q0?xmt=AQF0-2PP4kvhM7NT1OjwnT8oVILW3tctU0HYMuoRFnSMKw", views: null, engagements: 0 },
  { id: 124, postUrl: "https://www.tiktok.com/@akupucink/video/7540315564045274424", views: 99, engagements: 0 }
];

async function updatePostsData() {
  console.log("Starting batch 7 posts data update...");
  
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

      // Prepare update data
      const updateData: any = {};
      
      // Update post URL if provided and not empty
      if (update.postUrl && update.postUrl.trim() !== '') {
        updateData.postUrl = update.postUrl;
      }
      
      // Update views if we have data
      if (update.views !== null) {
        updateData.views = update.views;
      }
      
      // Update engagements if we have data
      if (update.engagements !== null) {
        updateData.engagements = update.engagements;
      }

      // Only update if we have data to update
      if (Object.keys(updateData).length > 0) {
        await db.update(posts)
          .set(updateData)
          .where(eq(posts.id, update.id));

        console.log(`Updated post ${update.id}: URL=${update.postUrl ? 'updated' : 'unchanged'}, views=${update.views || 'unchanged'}, engagements=${update.engagements || 'unchanged'}`);
        updatedCount++;
      } else {
        console.log(`No valid data for post ${update.id}, skipping...`);
        skippedCount++;
      }
      
    } catch (error) {
      console.error(`Error updating post ${update.id}:`, error);
    }
  }

  console.log(`Batch 7 update completed: ${updatedCount} posts updated, ${skippedCount} posts skipped`);
}

// Run the update
updatePostsData().catch(console.error);