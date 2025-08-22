import { db } from './db';
import { posts } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Data from the CSV file (posts (7)_1755830064149.csv)
const postUpdates = [
  { id: 21, url: 'https://s.lemon8-app.com/al/GgUTysfFeT', status: 'approved', views: null, engagement: null },
  { id: 22, url: 'https://www.tiktok.com/@tiewpaireviewpai/video/7535288680252984594', status: 'approved', views: 228300, engagement: 2875 },
  { id: 23, url: 'https://www.tiktok.com/@hubmeupscotty/video/7535431643188792583', status: 'approved', views: 2775, engagement: 23 },
  { id: 25, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7535456920757456146', status: 'approved', views: 1026, engagement: 22 },
  { id: 26, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7535082182977588487', status: 'approved', views: 1110, engagement: 22 },
  { id: 28, url: 'https://www.tiktok.com/@wherewillearthgoingto/video/7535737784724688146', status: 'approved', views: 308, engagement: 6 },
  { id: 29, url: 'https://www.tiktok.com/@hubmeupscotty/video/7535747453471952146', status: 'approved', views: 705, engagement: 6 },
  { id: 30, url: 'https://www.tiktok.com/@nonchopkin/video/7535289611136896276', status: 'approved', views: 99500, engagement: 4154 },
  { id: 31, url: 'https://www.tiktok.com/@hubmeupscotty/video/7535796719141833992', status: 'approved', views: 3666, engagement: 12 },
  { id: 32, url: 'https://www.tiktok.com/@hubmeupscotty/video/7535859542471527687', status: 'approved', views: 680, engagement: 6 },
  { id: 33, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7535812413216591122', status: 'approved', views: 46300, engagement: 349 },
  { id: 34, url: 'https://www.tiktok.com/@wherewillearthgoingto/video/7535792779939630343', status: 'approved', views: 3134, engagement: 9 },
  { id: 35, url: 'https://www.tiktok.com/@wherewillearthgoingto/video/7536078696701054216', status: 'approved', views: 636, engagement: 7 },
  { id: 36, url: 'https://www.tiktok.com/@tiewpaireviewpai/video/7535643955338284296', status: 'approved', views: 208600, engagement: 2980 },
  { id: 37, url: 'https://www.tiktok.com/@nonchopkin/video/7536036737001196801', status: 'approved', views: 127400, engagement: 2158 },
  { id: 38, url: 'https://www.tiktok.com/@hubmeupscotty/video/7536193522047749381', status: 'approved', views: 872, engagement: 12 },
  { id: 39, url: 'https://www.tiktok.com/@kinyup168/video/7536440783281376530', status: 'approved', views: 15700, engagement: 88 },
  { id: 40, url: 'https://www.tiktok.com/@hubmeupscotty/video/7536485218954267922', status: 'approved', views: 872, engagement: 29 },
  { id: 41, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7536584371734580488', status: 'approved', views: 1728, engagement: 21 },
  { id: 42, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7536226026918071560', status: 'approved', views: 540, engagement: 20 },
  { id: 43, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7536962953061453063', status: 'approved', views: 747, engagement: 26 },
  { id: 44, url: 'https://www.tiktok.com/@kk.wong68/video/7537236508692974856', status: 'approved', views: 206, engagement: 3 },
  { id: 45, url: 'https://www.tiktok.com/@kk.wong68/video/7537244139809754376', status: 'refused', views: 0, engagement: 0 },
  { id: 46, url: 'https://www.tiktok.com/@kinyup168/video/7537249112857660679', status: 'approved', views: 15400, engagement: 108 },
  { id: 48, url: 'https://www.tiktok.com/@hiumeuarai/video/7535551149592579336', status: 'approved', views: 4717, engagement: 128 },
  { id: 49, url: 'https://www.tiktok.com/@hiumeuarai/video/7535886569341914376', status: 'approved', views: 1049, engagement: 13 },
  { id: 51, url: 'https://www.tiktok.com/@kk.wong68/video/753725216785013479', status: 'approved', views: 0, engagement: 0 },
  { id: 52, url: 'https://www.tiktok.com/@kinkubmae18/video/7537307484009155848', status: 'approved', views: 693, engagement: 8 },
  { id: 53, url: 'https://www.tiktok.com/@sittingeating/video/7537301752920509717', status: 'approved', views: 159, engagement: 6 },
  { id: 54, url: 'https://www.tiktok.com/@hubmeupscotty/video/7537305663710547205', status: 'approved', views: 507, engagement: 5 },
  { id: 55, url: 'https://www.tiktok.com/@wherewillearthgoingto/video/7537285360087272712', status: 'approved', views: 638, engagement: 3 },
  { id: 56, url: 'https://www.tiktok.com/@hiumeuarai/video/7537418697921563911', status: 'approved', views: 245, engagement: 4 },
  { id: 57, url: 'https://s.lemon8-app.com/al/GgTFNZRdRY', status: 'approved', views: null, engagement: 0 },
  { id: 58, url: 'https://s.lemon8-app.com/al/GghZpUhbyT', status: 'approved', views: null, engagement: 0 },
  { id: 59, url: 'https://www.tiktok.com/@tiewpaireviewpai/video/7537560277823376648', status: 'approved', views: 749900, engagement: 19389 },
  { id: 60, url: 'https://www.tiktok.com/@hungrygai/video/7537578315213770002', status: 'approved', views: 1092, engagement: 19 },
  { id: 61, url: 'https://www.tiktok.com/@justhungryyet/video/7536402279897763090', status: 'approved', views: 585, engagement: 23 },
  { id: 62, url: 'https://s.lemon8-app.com/s/GgmmsFMjbT', status: 'approved', views: null, engagement: 0 },
  { id: 63, url: 'https://s.lemon8-app.com/s/GgbvsvMjbT', status: 'approved', views: null, engagement: 0 },
  { id: 64, url: 'https://www.instagram.com/reel/DNE_xxKznGl', status: 'approved', views: null, engagement: 0 },
  { id: 65, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7537337831279054098', status: 'approved', views: 6854, engagement: 1 },
  { id: 66, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7537707718757436690', status: 'approved', views: 590, engagement: 15 },
  { id: 67, url: 'https://www.tiktok.com/@kinkubmae18/video/7537705539678031122', status: 'approved', views: 707, engagement: 11 },
  { id: 68, url: 'https://www.tiktok.com/@eatwithaemz/video/7537990179118681362', status: 'approved', views: 0, engagement: 0 },
  { id: 69, url: 'https://www.tiktok.com/@wae.ma.bok.tor/video/7537324965532667157', status: 'approved', views: 684, engagement: 25 },
  { id: 70, url: 'https://www.tiktok.com/@hubmeupscotty/video/7538072644696984840', status: 'approved', views: 570, engagement: 7 },
  { id: 71, url: 'https://s.lemon8-app.com/s/GgTFZQyMkT', status: 'approved', views: null, engagement: 0 },
  { id: 72, url: 'https://www.instagram.com/reel/DNThAhEzhHf/?igsh=MWx1cjFncnplNXpicw', status: 'approved', views: null, engagement: 0 },
  { id: 73, url: 'https://www.tiktok.com/@hiumeuarai/video/7538152379242401031', status: 'approved', views: 415, engagement: 7 },
  { id: 74, url: 'https://www.tiktok.com/@hungrygai/video/7538101251301559570', status: 'approved', views: 1106, engagement: 6 },
  { id: 75, url: 'https://www.tiktok.com/@kinkubmae18/video/7538096434063674642', status: 'approved', views: 738, engagement: 3 },
  { id: 76, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7538071074404355346', status: 'approved', views: 440, engagement: 11 },
  { id: 77, url: 'https://www.tiktok.com/@nonchopkin/video/7538380183275982100', status: 'approved', views: 208200, engagement: 3248 },
  { id: 78, url: 'https://www.tiktok.com/@wae.ma.bok.tor/video/7538453634200161557', status: 'approved', views: 582, engagement: 5 },
  { id: 79, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 82, url: 'https://www.tiktok.com/@eatwithaemz/video/7538737040125463816', status: 'approved', views: 849, engagement: 17 },
  { id: 83, url: 'https://www.tiktok.com/@liburan_thailand/video/7537569035936894229', status: 'approved', views: 21, engagement: 3 },
  { id: 84, url: 'https://www.instagram.com/p/DNQVfhnzXSH/', status: 'approved', views: 400, engagement: 0 },
  { id: 85, url: 'https://www.tiktok.com/@earngearth_th/video/7538674693302160648', status: 'approved', views: 12100, engagement: 161 },
  { id: 86, url: 'https://www.tiktok.com/@hungrygai/video/7538827612320337159', status: 'approved', views: 262, engagement: 6 },
  { id: 87, url: 'https://www.tiktok.com/@hungrygai/video/7538832677370203410', status: 'approved', views: 756, engagement: 6 },
  { id: 88, url: 'https://www.tiktok.com/@ginriap/video/7538097470211984647', status: 'approved', views: 310, engagement: 8 },
  { id: 89, url: 'https://www.tiktok.com/@ginriap/video/7539169787990084882', status: 'approved', views: 508, engagement: 6 },
  { id: 90, url: 'https://www.tiktok.com/@hiumeuarai/video/7538901177216371975', status: 'approved', views: 267, engagement: 8 },
  { id: 91, url: 'https://www.tiktok.com/@hungrygai/video/7539176687674739975', status: 'approved', views: 14500, engagement: 115 },
  { id: 92, url: 'https://www.tiktok.com/@hungrygai/video/7539477108251282696', status: 'approved', views: 5530, engagement: 85 },
  { id: 93, url: 'https://www.tiktok.com/@umam_syarief/video/7539513918121626888', status: 'approved', views: 270, engagement: 7 },
  { id: 94, url: 'https://www.instagram.com/p/DNdBFoCzXOd/', status: 'approved', views: 1380, engagement: 2 },
  { id: 96, url: 'https://www.tiktok.com/@nonchopkin/video/7539372003279686932', status: 'approved', views: 261600, engagement: 8837 },
  { id: 97, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7539151787945708807', status: 'approved', views: 251, engagement: 7 },
  { id: 98, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7539559841921027335', status: 'approved', views: 369, engagement: 9 },
  { id: 99, url: 'https://www.tiktok.com/@justhungryyet/video/7539544122223267079', status: 'approved', views: 315, engagement: 11 },
  { id: 100, url: 'https://www.tiktok.com/@kinkubmae18/video/7538458012357332242', status: 'approved', views: 424, engagement: 4 },
  { id: 101, url: 'https://www.tiktok.com/@liburan_thailand/video/7539020373572979988', status: 'approved', views: 117, engagement: 2 },
  { id: 102, url: 'https://www.instagram.com/p/DNZ4vAqzdGB/', status: 'approved', views: 275, engagement: 0 },
  { id: 103, url: 'https://www.linkedin.com/posts/surasit-sachdev-74057534_as-the-ceo-of-a-restaurant-related-platform-activity-7363100020545392641-E9va?', status: 'approved', views: null, engagement: 109 },
  { id: 104, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 105, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 106, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 107, url: 'https://s.lemon8-app.com/al/GgMrQwbvmY', status: 'approved', views: null, engagement: 0 },
  { id: 108, url: 'https://s.lemon8-app.com/al/GgbvbRsTmY', status: 'approved', views: null, engagement: 0 },
  { id: 109, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 110, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7539887153401040146', status: 'approved', views: 206, engagement: 12 },
  { id: 111, url: 'https://www.instagram.com/p/DNfy3xATpwC', status: 'approved', views: null, engagement: 0 },
  { id: 112, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 113, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 114, url: 'https://www.tiktok.com/@umam_syarief/video/7539890173778185490', status: 'approved', views: 292, engagement: 4 },
  { id: 115, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 116, url: 'https://www.tiktok.com/@kk.wong68/video/7540171709640641287', status: 'approved', views: 264, engagement: 0 },
  { id: 117, url: 'https://www.tiktok.com/@hungrygai/video/7540249792518081799', status: 'approved', views: 1058, engagement: 12 },
  { id: 118, url: 'https://www.tiktok.com/@vogartthecat/video/7540281174858484997', status: 'approved', views: 202, engagement: 17 },
  { id: 119, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 120, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 121, url: 'https://x.com/scottbc15/status/1957800320006029721?s=46&t=O0yCFuSEVOhXY5qU9w8YqA', status: 'approved', views: 7, engagement: 0 },
  { id: 122, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 123, url: 'https://www.threads.com/@youronly.span/post/DNih38ATJow2teoMV8wfciMxLjLF2HQW4i--7Q0?xmt=AQF0-2PP4kvhM7NT1OjwnT8oVILW3tctU0HYMuoRFnSMKw', status: 'approved', views: null, engagement: 0 },
  { id: 124, url: 'https://www.tiktok.com/@akupucink/video/7540315564045274424', status: 'approved', views: 108, engagement: 0 },
  { id: 125, url: '', status: 'approved', views: null, engagement: 0 },
  { id: 126, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7540265625034296583', status: 'approved', views: 174, engagement: 9 },
  { id: 127, url: 'https://www.linkedin.com/posts/umamsyarief_tech-team-in-football-terms-activity-7363485002854002688-Qhi6?utm_source=share&utm_medium=member_desktop&rcm=ACoAADRW3FsBqdOqVgkbIu1lVaEJ-TZPMA5MlAk', status: 'approved', views: null, engagement: 155 },
  { id: 128, url: 'https://www.tiktok.com/@liburan_thailand/video/7540517461666450695', status: 'approved', views: 100, engagement: 1 },
  { id: 129, url: 'https://www.instagram.com/p/DNkDtCuzMsK/', status: 'approved', views: 21, engagement: 0 },
  { id: 130, url: 'https://www.linkedin.com/posts/tanut-ruangwimolwet-890982327_marascakhaoyai-lamayakhaoyai-marasca-activity-7363568861276688385-ZJnV?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFKMNmwBFBnnH4SVcBevFK1GVTZU0QFvH2I', status: 'approved', views: 10, engagement: 0 },
  { id: 131, url: 'https://www.tiktok.com/@wherewillearthgoingto/video/7538025880958881042', status: 'approved', views: 625, engagement: 11 },
  { id: 132, url: 'https://www.tiktok.com/@vogartthecat/video/7540867802601639173', status: 'approved', views: 1966, engagement: 11 },
  { id: 133, url: 'https://www.tiktok.com/@khumkubdeal2463/video/7540692177878306066', status: 'approved', views: 3647, engagement: 43 },
  { id: 134, url: 'https://www.tiktok.com/@hiumeuarai/video/7541132745691368722', status: 'approved', views: 143, engagement: 3 }
];

async function updatePostsData() {
  try {
    console.log('Starting post data update batch 9...');
    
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
            url: update.url || existingPosts[0].url,
            status: update.status as any,
            views: update.views ?? 0,
            engagement: update.engagement ?? 0,
            updatedAt: new Date()
          })
          .where(eq(posts.id, update.id));
        
        console.log(`Updated post ${update.id}: url=${update.url}, status=${update.status}, views=${update.views}, engagement=${update.engagement}`);
        updatedCount++;
        
      } catch (error) {
        console.error(`Error updating post ${update.id}:`, error);
      }
    }
    
    console.log(`\nBatch 9 update completed:`);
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