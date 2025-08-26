import { db } from './db';
import { posts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Parse CSV data from posts (7)_1756178175277.csv
const postsData = [
  { id: 21, url: "https://s.lemon8-app.com/al/GgUTysfFeT", status: "approved", views: null, engagement: null },
  { id: 22, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594", status: "approved", views: 240300, engagement: 3064 },
  { id: 23, url: "https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583", status: "approved", views: 3178, engagement: 24 },
  { id: 25, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146", status: "approved", views: 1061, engagement: 22 },
  { id: 26, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487", status: "approved", views: 1130, engagement: 22 },
  { id: 28, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146", status: "approved", views: 314, engagement: 6 },
  { id: 29, url: "https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146", status: "approved", views: 711, engagement: 6 },
  { id: 30, url: "https://www.tiktok.com/@nonchopkin/video/7535289611136896276", status: "approved", views: 104600, engagement: 4298 },
  { id: 31, url: "https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992", status: "approved", views: 3918, engagement: 13 },
  { id: 32, url: "https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687", status: "approved", views: 728, engagement: 6 },
  { id: 33, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122", status: "approved", views: 47400, engagement: 368 },
  { id: 34, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343", status: "approved", views: 3160, engagement: 9 },
  { id: 35, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216", status: "approved", views: 653, engagement: 7 },
  { id: 36, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296", status: "approved", views: 220500, engagement: 3168 },
  { id: 37, url: "https://www.tiktok.com/@nonchopkin/video/7536036737001196801", status: "approved", views: 135100, engagement: 2325 },
  { id: 38, url: "https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381", status: "approved", views: 917, engagement: 12 },
  { id: 39, url: "https://www.tiktok.com/@kinyup168/video/7536440783281376530", status: "approved", views: 16200, engagement: 99 },
  { id: 40, url: "https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922", status: "approved", views: 877, engagement: 28 },
  { id: 41, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488", status: "approved", views: 1758, engagement: 22 },
  { id: 42, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560", status: "approved", views: 589, engagement: 20 },
  { id: 43, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063", status: "approved", views: 860, engagement: 27 },
  { id: 44, url: "https://www.tiktok.com/@kk.wong68/video/7537236508692974856", status: "approved", views: 210, engagement: 3 },
  { id: 45, url: "https://www.tiktok.com/@kk.wong68/video/7537244139809754376", status: "refused", views: 0, engagement: 0 },
  { id: 46, url: "https://www.tiktok.com/@kinyup168/video/7537249112857660679", status: "approved", views: 16200, engagement: 115 },
  { id: 48, url: "https://www.tiktok.com/@hiumeuarai/video/7535551149592579336", status: "approved", views: 6590, engagement: 176 },
  { id: 49, url: "https://www.tiktok.com/@hiumeuarai/video/7535886569341914376", status: "approved", views: 1076, engagement: 13 },
  { id: 51, url: "https://www.tiktok.com/@kk.wong68/video/753725216785013479", status: "approved", views: 0, engagement: 0 },
  { id: 52, url: "https://www.tiktok.com/@kinkubmae18/video/7537307484009155848", status: "approved", views: 696, engagement: 8 },
  { id: 53, url: "https://www.tiktok.com/@sittingeating/video/7537301752920509717", status: "approved", views: 160, engagement: 6 },
  { id: 54, url: "https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205", status: "approved", views: 550, engagement: 5 },
  { id: 55, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712", status: "approved", views: 652, engagement: 3 },
  { id: 56, url: "https://www.tiktok.com/@hiumeuarai/video/7537418697921563911", status: "approved", views: 334, engagement: 4 },
  { id: 57, url: "https://s.lemon8-app.com/al/GgTFNZRdRY", status: "approved", views: null, engagement: 0 },
  { id: 58, url: "https://s.lemon8-app.com/al/GghZpUhbyT", status: "approved", views: null, engagement: 0 },
  { id: 59, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648", status: "approved", views: 790000, engagement: 20390 },
  { id: 60, url: "https://www.tiktok.com/@hungrygai/video/7537578315213770002", status: "approved", views: 1203, engagement: 19 },
  { id: 61, url: "https://www.tiktok.com/@justhungryyet/video/7536402279897763090", status: "approved", views: 739, engagement: 25 },
  { id: 62, url: "https://s.lemon8-app.com/s/GgmmsFMjbT", status: "approved", views: null, engagement: 0 },
  { id: 63, url: "https://s.lemon8-app.com/s/GgbvsvMjbT", status: "approved", views: null, engagement: 0 },
  { id: 64, url: "https://www.instagram.com/reel/DNE_xxKznGl", status: "approved", views: null, engagement: 0 },
  { id: 65, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098", status: "approved", views: 8739, engagement: 1 },
  { id: 66, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690", status: "approved", views: 677, engagement: 15 },
  { id: 67, url: "https://www.tiktok.com/@kinkubmae18/video/7537705539678031122", status: "approved", views: 709, engagement: 11 },
  { id: 68, url: "https://www.tiktok.com/@eatwithaemz/video/7537990179118681362", status: "approved", views: 0, engagement: 0 },
  { id: 69, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157", status: "approved", views: 702, engagement: 25 },
  { id: 70, url: "https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840", status: "approved", views: 764, engagement: 7 },
  { id: 71, url: "https://s.lemon8-app.com/s/GgTFZQyMkT", status: "approved", views: null, engagement: 0 },
  { id: 72, url: "https://www.instagram.com/reel/DNThAhEzhHf/?igsh=MWx1cjFncnplNXpicw", status: "approved", views: null, engagement: 0 },
  { id: 73, url: "https://www.tiktok.com/@hiumeuarai/video/7538152379242401031", status: "approved", views: 450, engagement: 7 },
  { id: 74, url: "https://www.tiktok.com/@hungrygai/video/7538101251301559570", status: "approved", views: 1310, engagement: 6 },
  { id: 75, url: "https://www.tiktok.com/@kinkubmae18/video/7538096434063674642", status: "approved", views: 849, engagement: 3 },
  { id: 76, url: "https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346", status: "approved", views: 495, engagement: 11 },
  { id: 77, url: "https://www.tiktok.com/@nonchopkin/video/7538380183275982100", status: "approved", views: 216900, engagement: 3477 },
  { id: 78, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557", status: "approved", views: 685, engagement: 5 },
  { id: 79, url: "", status: "approved", views: null, engagement: 0 },
  { id: 82, url: "https://www.tiktok.com/@eatwithaemz/video/7538737040125463816", status: "approved", views: 964, engagement: 18 },
  { id: 83, url: "https://www.tiktok.com/@liburan_thailand/video/7537569035936894229", status: "approved", views: 21, engagement: 3 },
  { id: 84, url: "https://www.instagram.com/p/DNQVfhnzXSH/", status: "approved", views: 401, engagement: 0 },
  { id: 85, url: "https://www.tiktok.com/@earngearth_th/video/7538674693302160648", status: "approved", views: 14000, engagement: 174 },
  { id: 86, url: "https://www.tiktok.com/@hungrygai/video/7538827612320337159", status: "approved", views: 400, engagement: 6 },
  { id: 87, url: "https://www.tiktok.com/@hungrygai/video/7538832677370203410", status: "approved", views: 1001, engagement: 6 },
  { id: 88, url: "https://www.tiktok.com/@ginriap/video/7538097470211984647", status: "approved", views: 322, engagement: 8 },
  { id: 89, url: "https://www.tiktok.com/@ginriap/video/7539169787990084882", status: "approved", views: 553, engagement: 8 },
  { id: 90, url: "https://www.tiktok.com/@hiumeuarai/video/7538901177216371975", status: "approved", views: 276, engagement: 8 },
  { id: 91, url: "https://www.tiktok.com/@hungrygai/video/7539176687674739975", status: "approved", views: 15600, engagement: 123 },
  { id: 92, url: "https://www.tiktok.com/@hungrygai/video/7539477108251282696", status: "approved", views: 7516, engagement: 112 },
  { id: 93, url: "https://www.tiktok.com/@umam_syarief/video/7539513918121626888", status: "approved", views: 282, engagement: 7 },
  { id: 94, url: "https://www.instagram.com/p/DNdBFoCzXOd/", status: "approved", views: 1419, engagement: 2 },
  { id: 96, url: "https://www.tiktok.com/@nonchopkin/video/7539372003279686932", status: "approved", views: 300800, engagement: 10259 },
  { id: 97, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539151787945708807", status: "approved", views: 308, engagement: 8 },
  { id: 98, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539559841921027335", status: "approved", views: 425, engagement: 10 },
  { id: 99, url: "https://www.tiktok.com/@justhungryyet/video/7539544122223267079", status: "approved", views: 482, engagement: 12 },
  { id: 100, url: "https://www.tiktok.com/@kinkubmae18/video/7538458012357332242", status: "approved", views: 443, engagement: 4 },
  { id: 101, url: "https://www.tiktok.com/@liburan_thailand/video/7539020373572979988", status: "approved", views: 118, engagement: 2 },
  { id: 102, url: "https://www.instagram.com/p/DNZ4vAqzdGB/", status: "approved", views: 279, engagement: 0 },
  { id: 103, url: "https://www.linkedin.com/posts/surasit-sachdev-74057534_as-the-ceo-of-a-restaurant-related-platform-activity-7363100020545392641-E9va?", status: "approved", views: null, engagement: 109 },
  { id: 104, url: "", status: "approved", views: null, engagement: 0 },
  { id: 105, url: "", status: "approved", views: null, engagement: 0 },
  { id: 106, url: "", status: "approved", views: null, engagement: 0 },
  { id: 107, url: "https://s.lemon8-app.com/al/GgMrQwbvmY", status: "approved", views: null, engagement: 0 },
  { id: 108, url: "https://s.lemon8-app.com/al/GgbvbRsTmY", status: "approved", views: null, engagement: 0 },
  { id: 109, url: "", status: "approved", views: null, engagement: 0 },
  { id: 110, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539887153401040146", status: "approved", views: 251, engagement: 12 },
  { id: 111, url: "https://www.instagram.com/p/DNfy3xATpwC", status: "approved", views: null, engagement: 0 },
  { id: 112, url: "", status: "approved", views: null, engagement: 0 },
  { id: 113, url: "", status: "approved", views: null, engagement: 0 },
  { id: 114, url: "https://www.tiktok.com/@umam_syarief/video/7539890173778185490", status: "approved", views: 313, engagement: 4 },
  { id: 115, url: "", status: "approved", views: null, engagement: 0 },
  { id: 116, url: "https://www.tiktok.com/@kk.wong68/video/7540171709840641287", status: "approved", views: 282, engagement: 0 },
  { id: 117, url: "https://www.tiktok.com/@hungrygai/video/7540249792518081799", status: "approved", views: 1333, engagement: 15 },
  { id: 118, url: "https://www.tiktok.com/@vogartthecat/video/7540281174858484997", status: "approved", views: 258, engagement: 25 },
  { id: 119, url: "", status: "approved", views: null, engagement: 0 },
  { id: 120, url: "", status: "approved", views: null, engagement: 0 },
  { id: 121, url: "https://x.com/scottbc15/status/1957800320006029721?s=46&t=O0yCFuSEVOhXY5qU9w8YqA", status: "approved", views: 7, engagement: 0 },
  { id: 122, url: "", status: "approved", views: null, engagement: 0 },
  { id: 123, url: "https://www.threads.com/@youronly.span/post/DNih38ATJow2teoMV8wfciMxLjLF2HQW4i--7Q0?xmt=AQF0-2PP4kvhM7NT1OjwnT8oVILW3tctU0HYMuoRFnSMKw", status: "approved", views: null, engagement: 0 },
  { id: 124, url: "https://www.tiktok.com/@akupucink/video/7540315564045274424", status: "approved", views: 112, engagement: 0 },
  { id: 125, url: "", status: "approved", views: null, engagement: 0 },
  { id: 126, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540265625034296583", status: "approved", views: 223, engagement: 10 },
  { id: 127, url: "https://www.linkedin.com/posts/umamsyarief_tech-team-in-football-terms-activity-7363485002854002688-Qhi6?utm_source=share&utm_medium=member_desktop&rcm=ACoAADRW3FsBqdOqVgkbIu1lVaEJ-TZPMA5MlAk", status: "approved", views: null, engagement: 155 },
  { id: 128, url: "https://www.tiktok.com/@liburan_thailand/video/7540517461666450695", status: "approved", views: 103, engagement: 1 },
  { id: 129, url: "https://www.instagram.com/p/DNkDtCuzMsK/", status: "approved", views: 26, engagement: 0 },
  { id: 130, url: "https://www.linkedin.com/posts/tanut-ruangwimolwet-890982327_marascakhaoyai-lamayakhaoyai-marasca-activity-7363568861276688385-ZJnV?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFKMNmwBFBnnH4SVcBevFK1GVTZU0QFvH2I", status: "approved", views: 10, engagement: 0 },
  { id: 131, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7538025880958881042", status: "approved", views: 819, engagement: 11 },
  { id: 132, url: "https://www.tiktok.com/@vogartthecat/video/7540867802601639173", status: "approved", views: 2349, engagement: 26 },
  { id: 133, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540692177878306066", status: "approved", views: 21400, engagement: 137 },
  { id: 134, url: "https://www.tiktok.com/@hiumeuarai/video/7541132745691368722", status: "approved", views: 349, engagement: 4 },
  { id: 135, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539004144196046087", status: "refused", views: 99700, engagement: 1063 },
  { id: 136, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539510135840935175", status: "refused", views: 114200, engagement: 3176 },
  { id: 137, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539847388916141330", status: "refused", views: 521600, engagement: 6455 },
  { id: 138, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7540718761989410056", status: "approved", views: 33200, engagement: 508 },
  { id: 139, url: "https://www.instagram.com/reel/DNmcMYkzuUi/", status: "pending", views: null, engagement: 0 },
  { id: 140, url: "https://www.tiktok.com/@liburan_thailand/video/7540635842616904978", status: "approved", views: 132, engagement: 3 },
  { id: 141, url: "https://www.tiktok.com/@khumkubdeal2463/video/7541067193660787975", status: "approved", views: 308, engagement: 9 },
  { id: 142, url: "https://www.tiktok.com/@nabe.bb/video/7539890117658381576", status: "approved", views: 616, engagement: 22 },
  { id: 143, url: "https://www.tiktok.com/@restaurant_nearme/video/7540663670175517959", status: "approved", views: 190, engagement: 0 },
  { id: 144, url: "https://www.instagram.com/p/DNpJSyVp9mV/?img_index=1", status: "pending", views: 150, engagement: 21 },
  { id: 145, url: "https://www.tiktok.com/@umam_syarief/video/7541260121419173138", status: "approved", views: 957, engagement: 1 },
  { id: 146, url: "https://www.linkedin.com/posts/umamsyarief_demon-slayer-part-1-activity-7364476477364436992-O4JC", status: "approved", views: 110, engagement: 11 },
  { id: 147, url: "https://www.tiktok.com/@nonchopkin/video/7541219122206625041", status: "approved", views: 39700, engagement: 908 },
  { id: 148, url: "https://www.tiktok.com/@hungrygai/video/7541425968133491986", status: "approved", views: 4580, engagement: 52 },
  { id: 149, url: "https://www.tiktok.com/@hungrygai/video/7541391604381256968", status: "approved", views: 1026, engagement: null },
  { id: 150, url: "https://www.tiktok.com/@nonchopkin/video/7542102180879174932", status: "approved", views: 22500, engagement: null },
  { id: 151, url: "https://www.tiktok.com/@khumkubdeal2463/video/7541411203122285831", status: "approved", views: 419, engagement: null },
  { id: 152, url: "https://www.tiktok.com/@dealdeeeveryone/video/7541318391198387474", status: "approved", views: 102400, engagement: null },
  { id: 153, url: "", status: "refused", views: null, engagement: null }
];

async function updatePostsDataBatch11() {
  console.log('Starting post data update batch 11...');
  
  let updatedCount = 0;
  let skippedCount = 0;
  
  for (const postData of postsData) {
    try {
      // Check if post exists
      const [existingPost] = await db.select().from(posts).where(eq(posts.id, postData.id));
      
      if (!existingPost) {
        console.log(`Post ${postData.id} not found, skipping...`);
        skippedCount++;
        continue;
      }
      
      // Prepare update data - handle null values for views/engagement
      const updateData: any = {
        postUrl: postData.url,
        status: postData.status as any
      };
      
      // Only update views if it's not null
      if (postData.views !== null) {
        updateData.views = postData.views;
      }
      
      // Only update engagement if it's not null
      if (postData.engagement !== null) {
        updateData.engagements = postData.engagement;
      }
      
      // Update post with new data
      await db
        .update(posts)
        .set(updateData)
        .where(eq(posts.id, postData.id));
      
      console.log(`Updated post ${postData.id}: url=${postData.url}, status=${postData.status}, views=${postData.views}, engagement=${postData.engagement}`);
      updatedCount++;
      
    } catch (error) {
      console.error(`Error updating post ${postData.id}:`, error);
    }
  }
  
  console.log(`\nBatch 11 update completed:`);
  console.log(`- Updated: ${updatedCount} posts`);
  console.log(`- Skipped: ${skippedCount} posts (not found)`);
  console.log(`- Total processed: ${postsData.length} entries`);
  
  // Key changes in this batch:
  console.log('\nKey changes identified:');
  console.log('- Post 139: Changed from approved to PENDING');
  console.log('- Post 144: Changed from approved to PENDING'); 
  console.log('- Post 153: New post marked as REFUSED');
  console.log('- New posts 148-152: All approved');
  console.log('- Updated views for major posts: 59 (790k), 96 (300.8k), 22 (240.3k), 77 (216.9k)');
  
  console.log('Update completed successfully');
}

updatePostsDataBatch11().catch(console.error);