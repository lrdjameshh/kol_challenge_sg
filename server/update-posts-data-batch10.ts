import { db } from './db';
import { posts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Parse CSV data from posts (8)_1756085763056.csv
const postsData = [
  { id: 21, url: "https://s.lemon8-app.com/al/GgUTysfFeT", status: "approved", views: null, engagement: null },
  { id: 22, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594", status: "approved", views: 236900, engagement: 3011 },
  { id: 23, url: "https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583", status: "approved", views: 3149, engagement: 24 },
  { id: 25, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146", status: "approved", views: 1055, engagement: 22 },
  { id: 26, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487", status: "approved", views: 1124, engagement: 22 },
  { id: 28, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146", status: "approved", views: 313, engagement: 6 },
  { id: 29, url: "https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146", status: "approved", views: 711, engagement: 6 },
  { id: 30, url: "https://www.tiktok.com/@nonchopkin/video/7535289611136896276", status: "approved", views: 103500, engagement: 4260 },
  { id: 31, url: "https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992", status: "approved", views: 3786, engagement: 13 },
  { id: 32, url: "https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687", status: "approved", views: 716, engagement: 6 },
  { id: 33, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122", status: "approved", views: 47200, engagement: 365 },
  { id: 34, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343", status: "approved", views: 3151, engagement: 9 },
  { id: 35, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216", status: "approved", views: 650, engagement: 7 },
  { id: 36, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296", status: "approved", views: 217100, engagement: 3120 },
  { id: 37, url: "https://www.tiktok.com/@nonchopkin/video/7536036737001196801", status: "approved", views: 133000, engagement: 2278 },
  { id: 38, url: "https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381", status: "approved", views: 913, engagement: 12 },
  { id: 39, url: "https://www.tiktok.com/@kinyup168/video/7536440783281376530", status: "approved", views: 16000, engagement: 97 },
  { id: 40, url: "https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922", status: "approved", views: 876, engagement: 29 },
  { id: 41, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488", status: "approved", views: 1754, engagement: 22 },
  { id: 42, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560", status: "approved", views: 578, engagement: 20 },
  { id: 43, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063", status: "approved", views: 835, engagement: 27 },
  { id: 44, url: "https://www.tiktok.com/@kk.wong68/video/7537236508692974856", status: "approved", views: 208, engagement: 3 },
  { id: 45, url: "https://www.tiktok.com/@kk.wong68/video/7537244139809754376", status: "refused", views: 0, engagement: 0 },
  { id: 46, url: "https://www.tiktok.com/@kinyup168/video/7537249112857660679", status: "approved", views: 16000, engagement: 110 },
  { id: 48, url: "https://www.tiktok.com/@hiumeuarai/video/7535551149592579336", status: "approved", views: 6075, engagement: 164 },
  { id: 49, url: "https://www.tiktok.com/@hiumeuarai/video/7535886569341914376", status: "approved", views: 1067, engagement: 13 },
  { id: 51, url: "https://www.tiktok.com/@kk.wong68/video/753725216785013479", status: "approved", views: 0, engagement: 0 },
  { id: 52, url: "https://www.tiktok.com/@kinkubmae18/video/7537307484009155848", status: "approved", views: 694, engagement: 8 },
  { id: 53, url: "https://www.tiktok.com/@sittingeating/video/7537301752920509717", status: "approved", views: 160, engagement: 6 },
  { id: 54, url: "https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205", status: "approved", views: 537, engagement: 5 },
  { id: 55, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712", status: "approved", views: 651, engagement: 3 },
  { id: 56, url: "https://www.tiktok.com/@hiumeuarai/video/7537418697921563911", status: "approved", views: 317, engagement: 4 },
  { id: 57, url: "https://s.lemon8-app.com/al/GgTFNZRdRY", status: "approved", views: null, engagement: 0 },
  { id: 58, url: "https://s.lemon8-app.com/al/GghZpUhbyT", status: "approved", views: null, engagement: 0 },
  { id: 59, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648", status: "approved", views: 780600, engagement: 20190 },
  { id: 60, url: "https://www.tiktok.com/@hungrygai/video/7537578315213770002", status: "approved", views: 1188, engagement: 19 },
  { id: 61, url: "https://www.tiktok.com/@justhungryyet/video/7536402279897763090", status: "approved", views: 712, engagement: 26 },
  { id: 62, url: "https://s.lemon8-app.com/s/GgmmsFMjbT", status: "approved", views: null, engagement: 0 },
  { id: 63, url: "https://s.lemon8-app.com/s/GgbvsvMjbT", status: "approved", views: null, engagement: 0 },
  { id: 64, url: "https://www.instagram.com/reel/DNE_xxKznGl", status: "approved", views: null, engagement: 0 },
  { id: 65, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098", status: "approved", views: 8480, engagement: 1 },
  { id: 66, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690", status: "approved", views: 664, engagement: 15 },
  { id: 67, url: "https://www.tiktok.com/@kinkubmae18/video/7537705539678031122", status: "approved", views: 708, engagement: 11 },
  { id: 68, url: "https://www.tiktok.com/@eatwithaemz/video/7537990179118681362", status: "approved", views: 0, engagement: 0 },
  { id: 69, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157", status: "approved", views: 700, engagement: 25 },
  { id: 70, url: "https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840", status: "approved", views: 720, engagement: 7 },
  { id: 71, url: "https://s.lemon8-app.com/s/GgTFZQyMkT", status: "approved", views: null, engagement: 0 },
  { id: 72, url: "https://www.instagram.com/reel/DNThAhEzhHf/?igsh=MWx1cjFncnplNXpicw", status: "approved", views: null, engagement: 0 },
  { id: 73, url: "https://www.tiktok.com/@hiumeuarai/video/7538152379242401031", status: "approved", views: 443, engagement: 7 },
  { id: 74, url: "https://www.tiktok.com/@hungrygai/video/7538101251301559570", status: "approved", views: 1287, engagement: 6 },
  { id: 75, url: "https://www.tiktok.com/@kinkubmae18/video/7538096434063674642", status: "approved", views: 828, engagement: 3 },
  { id: 76, url: "https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346", status: "approved", views: 465, engagement: 11 },
  { id: 77, url: "https://www.tiktok.com/@nonchopkin/video/7538380183275982100", status: "approved", views: 215300, engagement: 3434 },
  { id: 78, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557", status: "approved", views: 659, engagement: 5 },
  { id: 79, url: "", status: "approved", views: null, engagement: 0 },
  { id: 82, url: "https://www.tiktok.com/@eatwithaemz/video/7538737040125463816", status: "approved", views: 934, engagement: 18 },
  { id: 83, url: "https://www.tiktok.com/@liburan_thailand/video/7537569035936894229", status: "approved", views: 21, engagement: 3 },
  { id: 84, url: "https://www.instagram.com/p/DNQVfhnzXSH/", status: "approved", views: 400, engagement: 0 },
  { id: 85, url: "https://www.tiktok.com/@earngearth_th/video/7538674693302160648", status: "approved", views: 13600, engagement: 173 },
  { id: 86, url: "https://www.tiktok.com/@hungrygai/video/7538827612320337159", status: "approved", views: 397, engagement: 6 },
  { id: 87, url: "https://www.tiktok.com/@hungrygai/video/7538832677370203410", status: "approved", views: 975, engagement: 6 },
  { id: 88, url: "https://www.tiktok.com/@ginriap/video/7538097470211984647", status: "approved", views: 322, engagement: 8 },
  { id: 89, url: "https://www.tiktok.com/@ginriap/video/7539169787990084882", status: "approved", views: 549, engagement: 7 },
  { id: 90, url: "https://www.tiktok.com/@hiumeuarai/video/7538901177216371975", status: "approved", views: 275, engagement: 8 },
  { id: 91, url: "https://www.tiktok.com/@hungrygai/video/7539176687674739975", status: "approved", views: 15300, engagement: 123 },
  { id: 92, url: "https://www.tiktok.com/@hungrygai/video/7539477108251282696", status: "approved", views: 6882, engagement: 105 },
  { id: 93, url: "https://www.tiktok.com/@umam_syarief/video/7539513918121626888", status: "approved", views: 279, engagement: 7 },
  { id: 94, url: "https://www.instagram.com/p/DNdBFoCzXOd/", status: "approved", views: 1408, engagement: 2 },
  { id: 96, url: "https://www.tiktok.com/@nonchopkin/video/7539372003279686932", status: "approved", views: 293700, engagement: 9966 },
  { id: 97, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539151787945708807", status: "approved", views: 302, engagement: 8 },
  { id: 98, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539559841921027335", status: "approved", views: 409, engagement: 10 },
  { id: 99, url: "https://www.tiktok.com/@justhungryyet/video/7539544122223267079", status: "approved", views: 461, engagement: 12 },
  { id: 100, url: "https://www.tiktok.com/@kinkubmae18/video/7538458012357332242", status: "approved", views: 440, engagement: 4 },
  { id: 101, url: "https://www.tiktok.com/@liburan_thailand/video/7539020373572979988", status: "approved", views: 117, engagement: 2 },
  { id: 102, url: "https://www.instagram.com/p/DNZ4vAqzdGB/", status: "approved", views: 277, engagement: 0 },
  { id: 103, url: "https://www.linkedin.com/posts/surasit-sachdev-74057534_as-the-ceo-of-a-restaurant-related-platform-activity-7363100020545392641-E9va?", status: "approved", views: null, engagement: 109 },
  { id: 104, url: "", status: "approved", views: null, engagement: 0 },
  { id: 105, url: "", status: "approved", views: null, engagement: 0 },
  { id: 106, url: "", status: "approved", views: null, engagement: 0 },
  { id: 107, url: "https://s.lemon8-app.com/al/GgMrQwbvmY", status: "approved", views: null, engagement: 0 },
  { id: 108, url: "https://s.lemon8-app.com/al/GgbvbRsTmY", status: "approved", views: null, engagement: 0 },
  { id: 109, url: "", status: "approved", views: null, engagement: 0 },
  { id: 110, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539887153401040146", status: "approved", views: 241, engagement: 12 },
  { id: 111, url: "https://www.instagram.com/p/DNfy3xATpwC", status: "approved", views: null, engagement: 0 },
  { id: 112, url: "", status: "approved", views: null, engagement: 0 },
  { id: 113, url: "", status: "approved", views: null, engagement: 0 },
  { id: 114, url: "https://www.tiktok.com/@umam_syarief/video/7539890173778185490", status: "approved", views: 310, engagement: 4 },
  { id: 115, url: "", status: "approved", views: null, engagement: 0 },
  { id: 116, url: "https://www.tiktok.com/@kk.wong68/video/7540171709840641287", status: "approved", views: 279, engagement: 0 },
  { id: 117, url: "https://www.tiktok.com/@hungrygai/video/7540249792518081799", status: "approved", views: 1316, engagement: 15 },
  { id: 118, url: "https://www.tiktok.com/@vogartthecat/video/7540281174858484997", status: "approved", views: 252, engagement: 24 },
  { id: 119, url: "", status: "approved", views: null, engagement: 0 },
  { id: 120, url: "", status: "approved", views: null, engagement: 0 },
  { id: 121, url: "https://x.com/scottbc15/status/1957800320006029721?s=46&t=O0yCFuSEVOhXY5qU9w8YqA", status: "approved", views: 7, engagement: 0 },
  { id: 122, url: "", status: "approved", views: null, engagement: 0 },
  { id: 123, url: "https://www.threads.com/@youronly.span/post/DNih38ATJow2teoMV8wfciMxLjLF2HQW4i--7Q0?xmt=AQF0-2PP4kvhM7NT1OjwnT8oVILW3tctU0HYMuoRFnSMKw", status: "approved", views: null, engagement: 0 },
  { id: 124, url: "https://www.tiktok.com/@akupucink/video/7540315564045274424", status: "approved", views: 112, engagement: 0 },
  { id: 125, url: "", status: "approved", views: null, engagement: 0 },
  { id: 126, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540265625034296583", status: "approved", views: 214, engagement: 10 },
  { id: 127, url: "https://www.linkedin.com/posts/umamsyarief_tech-team-in-football-terms-activity-7363485002854002688-Qhi6?utm_source=share&utm_medium=member_desktop&rcm=ACoAADRW3FsBqdOqVgkbIu1lVaEJ-TZPMA5MlAk", status: "approved", views: null, engagement: 155 },
  { id: 128, url: "https://www.tiktok.com/@liburan_thailand/video/7540517461666450695", status: "approved", views: 103, engagement: 1 },
  { id: 129, url: "https://www.instagram.com/p/DNkDtCuzMsK/", status: "approved", views: 25, engagement: 0 },
  { id: 130, url: "https://www.linkedin.com/posts/tanut-ruangwimolwet-890982327_marascakhaoyai-lamayakhaoyai-marasca-activity-7363568861276688385-ZJnV?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFKMNmwBFBnnH4SVcBevFK1GVTZU0QFvH2I", status: "approved", views: 10, engagement: 0 },
  { id: 131, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7538025880958881042", status: "approved", views: 783, engagement: 11 },
  { id: 132, url: "https://www.tiktok.com/@vogartthecat/video/7540867802601639173", status: "approved", views: 2324, engagement: 26 },
  { id: 133, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540692177878306066", status: "approved", views: 20900, engagement: 131 },
  { id: 134, url: "https://www.tiktok.com/@hiumeuarai/video/7541132745691368722", status: "approved", views: 339, engagement: 4 },
  { id: 135, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539004144196046087", status: "refused", views: 97700, engagement: 1044 },
  { id: 136, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539510135840935175", status: "refused", views: 103100, engagement: 2893 },
  { id: 137, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7539847388916141330", status: "refused", views: 470700, engagement: 5840 },
  { id: 138, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7540718761989410056", status: "approved", views: 31100, engagement: 448 },
  { id: 139, url: "https://www.instagram.com/reel/DNmcMYkzuUi/", status: "approved", views: null, engagement: 0 },
  { id: 140, url: "https://www.tiktok.com/@liburan_thailand/video/7540635842616904978", status: "approved", views: 132, engagement: 3 },
  { id: 141, url: "https://www.tiktok.com/@khumkubdeal2463/video/7541067193660787975", status: "approved", views: 299, engagement: 8 },
  { id: 142, url: "https://www.tiktok.com/@nabe.bb/video/7539890117658381576", status: "approved", views: 614, engagement: 22 },
  { id: 143, url: "https://www.tiktok.com/@restaurant_nearme/video/7540663670175517959", status: "approved", views: 186, engagement: 0 },
  { id: 144, url: "https://www.instagram.com/p/DNpJSyVp9mV", status: "approved", views: null, engagement: 0 },
  { id: 145, url: "https://www.tiktok.com/@umam_syarief/video/7541260121419173138", status: "approved", views: 930, engagement: 1 },
  { id: 146, url: "https://www.linkedin.com/posts/umamsyarief_demon-slayer-part-1-activity-7364476477364436992-O4JC", status: "approved", views: 100, engagement: 10 },
  { id: 147, url: "https://www.tiktok.com/@nonchopkin/video/7541219122206625041", status: "approved", views: 36000, engagement: 831 }
];

async function updatePostsDataBatch10() {
  console.log('Starting post data update batch 10...');
  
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
      
      // Update post with new data
      await db
        .update(posts)
        .set({
          postUrl: postData.url,
          status: postData.status as any,
          views: postData.views,
          engagements: postData.engagement
        })
        .where(eq(posts.id, postData.id));
      
      console.log(`Updated post ${postData.id}: url=${postData.url}, status=${postData.status}, views=${postData.views}, engagement=${postData.engagement}`);
      updatedCount++;
      
    } catch (error) {
      console.error(`Error updating post ${postData.id}:`, error);
    }
  }
  
  console.log(`\nBatch 10 update completed:`);
  console.log(`- Updated: ${updatedCount} posts`);
  console.log(`- Skipped: ${skippedCount} posts (not found)`);
  console.log(`- Total processed: ${postsData.length} entries`);
  console.log('Update completed successfully');
}

updatePostsDataBatch10().catch(console.error);