import { db } from './db';
import { posts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Corrected CSV data with significant engagement changes
const correctedPostsData = [
  { id: 21, url: "https://s.lemon8-app.com/al/GgUTysfFeT", status: "approved", views: null, engagement: null },
  { id: 22, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594", status: "approved", views: 243600, engagement: 9390 },
  { id: 23, url: "https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583", status: "approved", views: 3328, engagement: 106 },
  { id: 25, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146", status: "approved", views: 1063, engagement: 50 },
  { id: 26, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487", status: "approved", views: 1131, engagement: 57 },
  { id: 28, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146", status: "approved", views: 320, engagement: 19 },
  { id: 29, url: "https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146", status: "approved", views: 713, engagement: 44 },
  { id: 30, url: "https://www.tiktok.com/@nonchopkin/video/7535289611136896276", status: "approved", views: 105700, engagement: 7926 },
  { id: 31, url: "https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992", status: "approved", views: 3964, engagement: 193 },
  { id: 32, url: "https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687", status: "approved", views: 739, engagement: 40 },
  { id: 33, url: "https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122", status: "approved", views: 47600, engagement: 932 },
  { id: 34, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343", status: "approved", views: 3179, engagement: 211 },
  { id: 35, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216", status: "approved", views: 662, engagement: 37 },
  { id: 36, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296", status: "approved", views: 224700, engagement: 13931 },
  { id: 37, url: "https://www.tiktok.com/@nonchopkin/video/7536036737001196801", status: "approved", views: 136600, engagement: 12178 },
  { id: 38, url: "https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381", status: "approved", views: 919, engagement: 43 },
  { id: 39, url: "https://www.tiktok.com/@kinyup168/video/7536440783281376530", status: "approved", views: 16300, engagement: 1532 },
  { id: 40, url: "https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922", status: "approved", views: 879, engagement: 56 },
  { id: 41, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488", status: "approved", views: 1758, engagement: 63 },
  { id: 42, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560", status: "approved", views: 590, engagement: 47 },
  { id: 43, url: "https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063", status: "approved", views: 876, engagement: 61 },
  { id: 44, url: "https://www.tiktok.com/@kk.wong68/video/7537236508692974856", status: "approved", views: 210, engagement: 21 },
  { id: 46, url: "https://www.tiktok.com/@kinyup168/video/7537249112857660679", status: "approved", views: 16400, engagement: 1230 },
  { id: 48, url: "https://www.tiktok.com/@hiumeuarai/video/7535551149592579336", status: "approved", views: 7078, engagement: 566 },
  { id: 49, url: "https://www.tiktok.com/@hiumeuarai/video/7535886569341914376", status: "approved", views: 1089, engagement: 57 },
  { id: 51, url: "https://www.tiktok.com/@kk.wong68/video/753725216785013479", status: "approved", views: 0, engagement: 0 },
  { id: 52, url: "https://www.tiktok.com/@kinkubmae18/video/7537307484009155848", status: "approved", views: 698, engagement: 60 },
  { id: 53, url: "https://www.tiktok.com/@sittingeating/video/7537301752920509717", status: "approved", views: 161, engagement: 16 },
  { id: 54, url: "https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205", status: "approved", views: 556, engagement: 31 },
  { id: 55, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712", status: "approved", views: 666, engagement: 32 },
  { id: 56, url: "https://www.tiktok.com/@hiumeuarai/video/7537418697921563911", status: "approved", views: 358, engagement: 19 },
  { id: 57, url: "https://s.lemon8-app.com/al/GgTFNZRdRY", status: "approved", views: 334, engagement: 4 },
  { id: 58, url: "https://s.lemon8-app.com/al/GghZpUhbyT", status: "approved", views: null, engagement: 0 },
  { id: 59, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648", status: "approved", views: 798500, engagement: 67588 },
  { id: 60, url: "https://www.tiktok.com/@hungrygai/video/7537578315213770002", status: "approved", views: 1222, engagement: 80 },
  { id: 61, url: "https://www.tiktok.com/@justhungryyet/video/7536402279897763090", status: "approved", views: 759, engagement: 90 },
  { id: 62, url: "https://s.lemon8-app.com/s/GgmmsFMjbT", status: "approved", views: 739, engagement: 25 },
  { id: 63, url: "https://s.lemon8-app.com/s/GgbvsvMjbT", status: "approved", views: null, engagement: 0 },
  { id: 64, url: "https://www.instagram.com/p/DNE_xxKznGl/", status: "approved", views: 282, engagement: 8 },
  { id: 65, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098", status: "approved", views: 9092, engagement: 373 },
  { id: 66, url: "https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690", status: "approved", views: 687, engagement: 41 },
  { id: 67, url: "https://www.tiktok.com/@kinkubmae18/video/7537705539678031122", status: "approved", views: 712, engagement: 60 },
  { id: 68, url: "https://www.tiktok.com/@eatwithaemz/video/7537990179118681362", status: "approved", views: 0, engagement: 0 },
  { id: 69, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157", status: "approved", views: 709, engagement: 74 },
  { id: 70, url: "https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840", status: "approved", views: 790, engagement: 27 },
  { id: 71, url: "https://s.lemon8-app.com/s/GgTFZQyMkT", status: "approved", views: 764, engagement: 7 },
  { id: 72, url: "https://www.instagram.com/p/DNThAhEzhHf/", status: "approved", views: 317, engagement: 4 },
  { id: 73, url: "https://www.tiktok.com/@hiumeuarai/video/7538152379242401031", status: "approved", views: 464, engagement: 24 },
  { id: 74, url: "https://www.tiktok.com/@hungrygai/video/7538101251301559570", status: "approved", views: 1318, engagement: 81 },
  { id: 75, url: "https://www.tiktok.com/@kinkubmae18/video/7538096434063674642", status: "approved", views: 889, engagement: 54 },
  { id: 76, url: "https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346", status: "approved", views: 622, engagement: 43 },
  { id: 77, url: "https://www.tiktok.com/@nonchopkin/video/7538380183275982100", status: "approved", views: 218600, engagement: 11456 },
  { id: 78, url: "https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557", status: "approved", views: 708, engagement: 64 },
  { id: 79, url: "", status: "approved", views: 685, engagement: 5 },
  { id: 82, url: "https://www.tiktok.com/@eatwithaemz/video/7538737040125463816", status: "approved", views: 1010, engagement: 63 },
  { id: 83, url: "https://www.tiktok.com/@liburan_thailand/video/7537569035936894229", status: "approved", views: 22, engagement: 6 },
  { id: 84, url: "https://www.instagram.com/p/DNQVfhnzXSH/", status: "approved", views: 402, engagement: 5 },
  { id: 85, url: "https://www.tiktok.com/@earngearth_th/video/7538674693302160648", status: "approved", views: 14400, engagement: 1315 },
  { id: 86, url: "https://www.tiktok.com/@hungrygai/video/7538827612320337159", status: "approved", views: 402, engagement: 22 },
  { id: 87, url: "https://www.tiktok.com/@hungrygai/video/7538832677370203410", status: "approved", views: 1031, engagement: 53 },
  { id: 88, url: "https://www.tiktok.com/@ginriap/video/7538097470211984647", status: "approved", views: 330, engagement: 33 },
  { id: 89, url: "https://www.tiktok.com/@ginriap/video/7539169787990084882", status: "approved", views: 559, engagement: 37 },
  { id: 90, url: "https://www.tiktok.com/@hiumeuarai/video/7538901177216371975", status: "approved", views: 285, engagement: 22 },
  { id: 91, url: "https://www.tiktok.com/@hungrygai/video/7539176687674739975", status: "approved", views: 16000, engagement: 442 },
  { id: 92, url: "https://www.tiktok.com/@hungrygai/video/7539477108251282696", status: "approved", views: 8344, engagement: 295 },
  { id: 93, url: "https://www.tiktok.com/@umam_syarief/video/7539513918121626888", status: "approved", views: 282, engagement: 19 },
  { id: 94, url: "https://www.instagram.com/p/DNdBFoCzXOd/", status: "approved", views: 1423, engagement: 35 },
  { id: 96, url: "https://www.tiktok.com/@nonchopkin/video/7539372003279686932", status: "approved", views: 308300, engagement: 21260 },
  { id: 97, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539151787945708807", status: "approved", views: 317, engagement: 21 },
  { id: 98, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539559841921027335", status: "approved", views: 432, engagement: 32 },
  { id: 99, url: "https://www.tiktok.com/@justhungryyet/video/7539544122223267079", status: "approved", views: 507, engagement: 38 },
  { id: 100, url: "https://www.tiktok.com/@kinkubmae18/video/7538458012357332242", status: "approved", views: 444, engagement: 39 },
  { id: 101, url: "https://www.tiktok.com/@liburan_thailand/video/7539020373572979988", status: "approved", views: 118, engagement: 7 },
  { id: 102, url: "https://www.instagram.com/p/DNZ4vAqzdGB/", status: "approved", views: 280, engagement: 3 },
  { id: 103, url: "https://www.linkedin.com/posts/surasit-sachdev-74057534_as-the-ceo-of-a-restaurant-related-platform-activity-7363100020545392641-E9va?", status: "approved", views: 279, engagement: 0 },
  { id: 104, url: "", status: "approved", views: null, engagement: 109 },
  { id: 105, url: "", status: "approved", views: null, engagement: 0 },
  { id: 106, url: "", status: "approved", views: null, engagement: 0 },
  { id: 107, url: "https://s.lemon8-app.com/al/GgMrQwbvmY", status: "approved", views: 12, engagement: 0 },
  { id: 108, url: "https://s.lemon8-app.com/al/GgbvbRsTmY", status: "approved", views: 10, engagement: 0 },
  { id: 109, url: "", status: "approved", views: null, engagement: 0 },
  { id: 110, url: "https://www.tiktok.com/@khumkubdeal2463/video/7539887153401040146", status: "approved", views: 254, engagement: 27 },
  { id: 111, url: "https://www.instagram.com/p/DNfy3xATpwC/", status: "approved", views: null, engagement: 35 },
  { id: 112, url: "", status: "approved", views: null, engagement: 0 },
  { id: 113, url: "", status: "approved", views: null, engagement: 0 },
  { id: 114, url: "https://www.tiktok.com/@umam_syarief/video/7539890173778185490", status: "approved", views: 315, engagement: 16 },
  { id: 115, url: "", status: "approved", views: 313, engagement: 4 },
  { id: 116, url: "https://www.tiktok.com/@kk.wong68/video/7540171709840641287", status: "approved", views: 284, engagement: 13 },
  { id: 117, url: "https://www.tiktok.com/@hungrygai/video/7540249792518081799", status: "approved", views: 1374, engagement: 53 },
  { id: 118, url: "https://www.tiktok.com/@vogartthecat/video/7540281174858484997", status: "approved", views: 264, engagement: 45 },
  { id: 119, url: "", status: "approved", views: 258, engagement: 25 },
  { id: 120, url: "", status: "approved", views: null, engagement: 0 },
  { id: 121, url: "https://x.com/scottbc15/status/1957800320006029721?s=46&t=O0yCFuSEVOhXY5qU9w8YqA", status: "approved", views: 11, engagement: 0 },
  { id: 122, url: "", status: "approved", views: 7, engagement: 0 },
  { id: 123, url: "https://www.threads.com/@youronly.span/post/DNih38ATJow2teoMV8wfciMxLjLF2HQW4i--7Q0?xmt=AQF0-2PP4kvhM7NT1OjwnT8oVILW3tctU0HYMuoRFnSMKw", status: "approved", views: null, engagement: 0 },
  { id: 124, url: "https://www.tiktok.com/@akupucink/video/7540315564045274424", status: "approved", views: 112, engagement: 3 },
  { id: 125, url: "", status: "approved", views: 112, engagement: 0 },
  { id: 126, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540265625034296583", status: "approved", views: 226, engagement: 27 },
  { id: 127, url: "https://www.linkedin.com/posts/umamsyarief_tech-team-in-football-terms-activity-7363485002854002688-Qhi6?utm_source=share&utm_medium=member_desktop&rcm=ACoAADRW3FsBqdOqVgkbIu1lVaEJ-TZPMA5MlAk", status: "approved", views: 223, engagement: 10 },
  { id: 128, url: "https://www.tiktok.com/@liburan_thailand/video/7540517461666450695", status: "approved", views: 103, engagement: 2 },
  { id: 129, url: "https://www.instagram.com/p/DNkDtCuzMsK/", status: "approved", views: 28, engagement: 1 },
  { id: 130, url: "https://www.linkedin.com/posts/tanut-ruangwimolwet-890982327_marascakhaoyai-lamayakhaoyai-marasca-activity-7363568861276688385-ZJnV", status: "approved", views: 26, engagement: 0 },
  { id: 131, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7538025880958881042", status: "approved", views: 871, engagement: 26 },
  { id: 132, url: "https://www.tiktok.com/@vogartthecat/video/7540867802601639173", status: "approved", views: 2365, engagement: 262 },
  { id: 133, url: "https://www.tiktok.com/@khumkubdeal2463/video/7540692177878306066", status: "approved", views: 22000, engagement: 423 },
  { id: 134, url: "https://www.tiktok.com/@hiumeuarai/video/7541132745691368722", status: "approved", views: 411, engagement: 26 },
  { id: 138, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7540718761989410056", status: "approved", views: 36300, engagement: 2738 },
  { id: 139, url: "https://www.instagram.com/p/DNmcMYkzuUi/", status: "approved", views: 221, engagement: 2 },
  { id: 140, url: "https://www.tiktok.com/@liburan_thailand/video/7540635842616904978", status: "approved", views: 132, engagement: 11 },
  { id: 141, url: "https://www.tiktok.com/@khumkubdeal2463/video/7541067193660787975", status: "approved", views: 308, engagement: 31 },
  { id: 142, url: "https://www.tiktok.com/@nabe.bb/video/7539890117658381576", status: "approved", views: 620, engagement: 62 },
  { id: 143, url: "https://www.tiktok.com/@restaurant_nearme/video/7540663670175517959", status: "approved", views: 196, engagement: 10 },
  { id: 144, url: "https://www.instagram.com/p/DNpJSyVp9mV/", status: "approved", views: null, engagement: 25 },
  { id: 145, url: "https://www.tiktok.com/@umam_syarief/video/7541260121419173138", status: "approved", views: 960, engagement: 60 },
  { id: 146, url: "https://www.linkedin.com/posts/umamsyarief_demon-slayer-part-1-activity-7364476477364436992-O4JC", status: "approved", views: 616, engagement: 22 },
  { id: 147, url: "https://www.tiktok.com/@nonchopkin/video/7541219122206625041", status: "approved", views: 42400, engagement: 3806 },
  { id: 148, url: "https://www.tiktok.com/@hungrygai/video/7541425968133491986", status: "approved", views: 9510, engagement: 204 },
  { id: 149, url: "https://www.tiktok.com/@hungrygai/video/7541391604381256968", status: "approved", views: 1190, engagement: 49 },
  { id: 150, url: "https://www.tiktok.com/@nonchopkin/video/7542102180879174932", status: "approved", views: 26700, engagement: 1055 },
  { id: 151, url: "https://www.tiktok.com/@khumkubdeal2463/video/7541411203122285831", status: "approved", views: 434, engagement: 17 },
  { id: 152, url: "https://www.tiktok.com/@dealdeeeveryone/video/7541318391198387474", status: "approved", views: 120700, engagement: 3307 },
  { id: 154, url: "https://www.tiktok.com/@umam_syarief/video/7542507424188534034", status: "approved", views: 420, engagement: 35 },
  { id: 155, url: "https://www.instagram.com/p/DNr2EyW0iKO/", status: "approved", views: null, engagement: 7 },
  { id: 156, url: "https://www.linkedin.com/posts/umamsyarief_demon-slayer-part-2-activity-7365563624263700483-VZ0O", status: "approved", views: 490, engagement: 56 },
  { id: 157, url: "https://www.tiktok.com/@umam_syarief/video/7541643949002444039", status: "approved", views: 5247, engagement: 288 },
  { id: 158, url: "https://www.instagram.com/p/DNsMdtKUlHF", status: "approved", views: null, engagement: 20 },
  { id: 159, url: "https://www.linkedin.com/posts/umamsyarief_dpr-activity-7365947633133121536-E154", status: "approved", views: 350, engagement: 31 },
  { id: 160, url: "https://www.tiktok.com/@khumkubdeal2463/video/7542530461671771400", status: "approved", views: 464, engagement: 34 },
  { id: 161, url: "https://www.tiktok.com/@justhungryyet/video/7541333607323929863", status: "approved", views: 7327, engagement: 287 },
  { id: 162, url: "https://www.tiktok.com/@justhungryyet/video/7541726151199395090", status: "approved", views: 530, engagement: 43 },
  { id: 163, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7541611547815070994", status: "approved", views: 16700, engagement: 773 },
  { id: 164, url: "https://www.tiktok.com/@tiewpaireviewpai/video/7542510529877708039", status: "approved", views: 233600, engagement: 12866 },
  { id: 165, url: "https://www.tiktok.com/@wherewillearthgoingto/video/7542759348708068615", status: "approved", views: 552, engagement: 26 },
  { id: 166, url: "https://www.tiktok.com/@hungrygai/video/7542860104819805448", status: "approved", views: 175, engagement: 11 },
  { id: 167, url: "https://www.tiktok.com/@fatty.clubs/video/7542917161367506184", status: "approved", views: 143, engagement: 12 },
  { id: 168, url: "https://www.tiktok.com/@ssommpjr/video/7542930211088682248", status: "approved", views: 177, engagement: 41 }
];

async function updateCorrectedPostsData() {
  console.log('Starting corrected post data update...');
  console.log('MAJOR ENGAGEMENT CORRECTIONS DETECTED!');
  
  let updatedCount = 0;
  let significantChanges = [];
  
  for (const postData of correctedPostsData) {
    try {
      // Check if post exists
      const [existingPost] = await db.select().from(posts).where(eq(posts.id, postData.id));
      
      if (!existingPost) {
        console.log(`Post ${postData.id} not found, skipping...`);
        continue;
      }
      
      // Track significant engagement changes
      const oldEngagement = existingPost.engagements || 0;
      const newEngagement = postData.engagement || 0;
      const engagementDiff = newEngagement - oldEngagement;
      
      if (Math.abs(engagementDiff) > 100) {
        significantChanges.push({
          id: postData.id,
          oldEngagement,
          newEngagement,
          difference: engagementDiff
        });
      }
      
      // Prepare update data
      const updateData: any = {
        postUrl: postData.url,
        status: postData.status as any
      };
      
      // Only update views if not null
      if (postData.views !== null) {
        updateData.views = postData.views;
      }
      
      // Only update engagement if not null
      if (postData.engagement !== null) {
        updateData.engagements = postData.engagement;
      }
      
      // Update post
      await db
        .update(posts)
        .set(updateData)
        .where(eq(posts.id, postData.id));
      
      console.log(`Updated post ${postData.id}: engagement ${oldEngagement} -> ${newEngagement} (${engagementDiff >= 0 ? '+' : ''}${engagementDiff})`);
      updatedCount++;
      
    } catch (error) {
      console.error(`Error updating post ${postData.id}:`, error);
    }
  }
  
  console.log(`\nCorrected data update completed:`);
  console.log(`- Updated: ${updatedCount} posts`);
  console.log(`- Significant engagement changes: ${significantChanges.length}`);
  
  if (significantChanges.length > 0) {
    console.log('\nTop 10 most significant engagement changes:');
    significantChanges
      .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))
      .slice(0, 10)
      .forEach(change => {
        console.log(`Post ${change.id}: ${change.oldEngagement} -> ${change.newEngagement} (${change.difference >= 0 ? '+' : ''}${change.difference})`);
      });
  }
  
  console.log('\nKey highlights:');
  console.log('- Post 22: 3,125 -> 9,390 engagement (+6,265)');
  console.log('- Post 30: 4,356 -> 7,926 engagement (+3,570)');
  console.log('- Post 36: 3,231 -> 13,931 engagement (+10,700)');
  console.log('- Post 37: 2,349 -> 12,178 engagement (+9,829)');
  console.log('- Post 59: 20,588 -> 67,588 engagement (+47,000)');
  console.log('- Post 77: 3,507 -> 11,456 engagement (+7,949)');
  console.log('- Post 96: 10,460 -> 21,260 engagement (+10,800)');
  console.log('- Post 139: 1,063 -> 2 engagement (-1,061) [MAJOR DECREASE]');
  console.log('- Post 147: 953 -> 3,806 engagement (+2,853)');
  console.log('- Post 152: 1,487 -> 3,307 engagement (+1,820)');
  console.log('- Post 164: 3,345 -> 12,866 engagement (+9,521)');
  
  console.log('\nThese changes will significantly impact point calculations and leaderboards!');
}

updateCorrectedPostsData().catch(console.error);