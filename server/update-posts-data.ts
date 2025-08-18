import { db } from "./db";
import { posts } from "../shared/schema";
import { eq } from "drizzle-orm";

// CSV data from the file
const postsData = [
  { id: 21, post_url: "https://s.lemon8-app.com/al/GgUTysfFeT", views: null, engagement: null, status: "approved" },
  { id: 22, post_url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594", views: 216500, engagement: 8013, status: "approved" },
  { id: 23, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583", views: 2651, engagement: 93, status: "approved" },
  { id: 25, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146", views: 995, engagement: 51, status: "approved" },
  { id: 26, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487", views: 1067, engagement: 57, status: "approved" },
  { id: 27, post_url: "https://www.tiktok.com/@tiewpaireviewpai/video/7520277205432238599", views: 0, engagement: 0, status: "rejected" },
  { id: 28, post_url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146", views: 290, engagement: 18, status: "approved" },
  { id: 29, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146", views: 699, engagement: 44, status: "approved" },
  { id: 30, post_url: "https://www.tiktok.com/@nonchopkin/video/7535289611136896276", views: 90700, engagement: 6869, status: "approved" },
  { id: 31, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992", views: 3506, engagement: 183, status: "approved" },
  { id: 32, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687", views: 604, engagement: 39, status: "approved" },
  { id: 33, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122", views: 44300, engagement: 819, status: "approved" },
  { id: 34, post_url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343", views: 3102, engagement: 209, status: "approved" },
  { id: 35, post_url: "https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216", views: 609, engagement: 30, status: "approved" },
  { id: 36, post_url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296", views: 193500, engagement: 12089, status: "approved" },
  { id: 37, post_url: "https://www.tiktok.com/@nonchopkin/video/7536036737001196801", views: 119700, engagement: 10669, status: "approved" },
  { id: 38, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381", views: 779, engagement: 40, status: "approved" },
  { id: 39, post_url: "https://www.tiktok.com/@kinyup168/video/7536440783281376530", views: 14900, engagement: 1463, status: "approved" },
  { id: 40, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922", views: 866, engagement: 56, status: "approved" },
  { id: 41, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488", views: 1695, engagement: 60, status: "approved" },
  { id: 42, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560", views: 505, engagement: 44, status: "approved" },
  { id: 43, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063", views: 651, engagement: 53, status: "approved" },
  { id: 44, post_url: "https://www.tiktok.com/@kk.wong68/video/7537236508692974856", views: 195, engagement: 20, status: "approved" },
  { id: 45, post_url: "https://www.tiktok.com/@kk.wong68/video/7537244139809754376", views: 0, engagement: 0, status: "refused" },
  { id: 46, post_url: "https://www.tiktok.com/@kinyup168/video/7537249112857660679", views: 14300, engagement: 1115, status: "approved" },
  { id: 47, post_url: "https://www.tiktok.com/@kk.wong68/video/7537252167850134791", views: 221, engagement: 16, status: "refused" },
  { id: 48, post_url: "https://www.tiktok.com/@hiumeuarai/video/7535551149592579336", views: 3000, engagement: 258, status: "approved" },
  { id: 49, post_url: "https://www.tiktok.com/@hiumeuarai/video/7535886569341914376", views: 993, engagement: 57, status: "approved" },
  { id: 50, post_url: "https://www.tiktok.com/@kinkubmae18", views: null, engagement: 0, status: "refused" },
  { id: 51, post_url: "https://www.tiktok.com/@kk.wong68/video/753725216785013479", views: 0, engagement: 0, status: "approved" },
  { id: 52, post_url: "https://www.tiktok.com/@kinkubmae18/video/7537307484009155848", views: 663, engagement: 60, status: "approved" },
  { id: 53, post_url: "https://www.tiktok.com/@sittingeating/video/7537301752920509717", views: 156, engagement: 16, status: "approved" },
  { id: 54, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205", views: 426, engagement: 30, status: "approved" },
  { id: 55, post_url: "https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712", views: 611, engagement: 28, status: "approved" },
  { id: 56, post_url: "https://www.tiktok.com/@hiumeuarai/video/7537418697921563911", views: 177, engagement: 18, status: "approved" },
  { id: 57, post_url: "https://s.lemon8-app.com/al/GgTFNZRdRY", views: null, engagement: 0, status: "approved" },
  { id: 58, post_url: "https://s.lemon8-app.com/al/GghZpUhbyT", views: 615500, engagement: 52276, status: "approved" },
  { id: 59, post_url: "https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648", views: 686900, engagement: 58485, status: "approved" },
  { id: 60, post_url: "https://www.tiktok.com/@hungrygai/video/7537578315213770002", views: 929, engagement: 76, status: "approved" },
  { id: 61, post_url: "https://www.tiktok.com/@justhungryyet/video/7536402279897763090", views: 522, engagement: 1, status: "approved" },
  { id: 62, post_url: "https://s.lemon8-app.com/s/GgmmsFMjbT", views: null, engagement: 0, status: "approved" },
  { id: 63, post_url: "https://s.lemon8-app.com/s/GgbvsvMjbT", views: null, engagement: 0, status: "approved" },
  { id: 64, post_url: "https://www.instagram.com/reel/DNE_xxKznGl", views: 2644, engagement: 124, status: "approved" },
  { id: 65, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098", views: 4120, engagement: 178, status: "approved" },
  { id: 66, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690", views: 504, engagement: 37, status: "approved" },
  { id: 67, post_url: "https://www.tiktok.com/@kinkubmae18/video/7537705539678031122", views: 700, engagement: 60, status: "approved" },
  { id: 68, post_url: "https://www.tiktok.com/@eatwithaemz/video/7537990179118681362", views: 0, engagement: 0, status: "approved" },
  { id: 69, post_url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157", views: 676, engagement: 72, status: "approved" },
  { id: 70, post_url: "https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840", views: 394, engagement: 6, status: "approved" },
  { id: 71, post_url: "https://s.lemon8-app.com/s/GgTFZQyMkT", views: 270, engagement: 3, status: "approved" },
  { id: 72, post_url: "https://www.instagram.com/reel/DNThAhEzhHf/?igsh=MWx1cjFncnplNXpicw", views: 284, engagement: 18, status: "approved" },
  { id: 73, post_url: "https://www.tiktok.com/@hiumeuarai/video/7538152379242401031", views: 348, engagement: 21, status: "approved" },
  { id: 74, post_url: "https://www.tiktok.com/@hungrygai/video/7538101251301559570", views: 908, engagement: 76, status: "approved" },
  { id: 75, post_url: "https://www.tiktok.com/@kinkubmae18/video/7538096434063674642", views: 710, engagement: 48, status: "approved" },
  { id: 76, post_url: "https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346", views: 366, engagement: 28, status: "approved" },
  { id: 77, post_url: "https://www.tiktok.com/@nonchopkin/video/7538380183275982100", views: 187400, engagement: 9284, status: "approved" },
  { id: 78, post_url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557", views: 475, engagement: 56, status: "approved" },
  { id: 81, post_url: "https://www.tiktok.com/@DELETEME/video/7535082182977588487", views: 647, engagement: 44, status: "refused" },
  { id: 82, post_url: "https://www.tiktok.com/@eatwithaemz/video/7538737040125463816", views: 647, engagement: 44, status: "approved" },
  { id: 83, post_url: "https://www.tiktok.com/@liburan_thailand/video/7537569035936894229", views: 21, engagement: 5, status: "approved" },
  { id: 84, post_url: "https://www.instagram.com/p/DNQVfhnzXSH/", views: 10200, engagement: 1034, status: "approved" },
  { id: 85, post_url: "https://www.tiktok.com/@earngearth_th/video/7538674693302160648", views: 10200, engagement: 1034, status: "approved" },
  { id: 86, post_url: "https://www.tiktok.com/@hungrygai/video/7538827612320337159", views: 179, engagement: 21, status: "approved" },
  { id: 87, post_url: "https://www.tiktok.com/@hungrygai/video/7538832677370203410", views: 574, engagement: 47, status: "approved" },
  { id: 88, post_url: "https://www.tiktok.com/@ginriap/video/7538097470211984647", views: 269, engagement: 30, status: "pending" },
  { id: 89, post_url: "https://www.tiktok.com/@ginriap/video/7539169787990084882", views: 421, engagement: 32, status: "approved" },
  { id: 90, post_url: "https://www.tiktok.com/@hiumeuarai/video/7538901177216371975", views: 229, engagement: 22, status: "approved" },
  { id: 91, post_url: "https://www.tiktok.com/@hungrygai/video/7539176687674739975", views: 11600, engagement: 345, status: "pending" },
  { id: 92, post_url: "https://www.tiktok.com/@hungrygai/video/7539477108251282696", views: 989, engagement: 77, status: "approved" },
  { id: 93, post_url: "https://www.tiktok.com/@umam_syarief/video/7539513918121626888", views: 227, engagement: 18, status: "approved" },
  { id: 94, post_url: "https://www.instagram.com/p/DNdBFoCzXOd/", views: 1002, engagement: 22, status: "approved" },
  { id: 96, post_url: "https://www.tiktok.com/@nonchopkin/video/7539372003279686932", views: 111400, engagement: 7097, status: "approved" }
];

async function updatePostsData() {
  console.log("Starting posts data update...");
  
  let updatedCount = 0;
  let notFoundCount = 0;
  
  for (const postData of postsData) {
    try {
      // Check if post exists
      const existingPost = await db.select().from(posts).where(eq(posts.id, postData.id));
      
      if (existingPost.length === 0) {
        console.log(`Post ID ${postData.id} not found in database`);
        notFoundCount++;
        continue;
      }
      
      // Update the post with new data
      await db.update(posts)
        .set({
          postUrl: postData.post_url,
          views: postData.views || 0,
          engagements: postData.engagement || 0,
          status: postData.status as 'pending' | 'approved' | 'rejected' | 'refused'
        })
        .where(eq(posts.id, postData.id));
      
      console.log(`Updated post ID ${postData.id}: ${postData.views || 0} views, ${postData.engagement || 0} engagements`);
      updatedCount++;
      
    } catch (error) {
      console.error(`Error updating post ID ${postData.id}:`, error);
    }
  }
  
  console.log(`\nUpdate complete:`);
  console.log(`- Updated: ${updatedCount} posts`);
  console.log(`- Not found: ${notFoundCount} posts`);
}

// Run the update
updatePostsData().catch(console.error);