import { getPostsCollection, connectMongoDB } from './mongodb';

async function testMongoDBIntegration() {
  try {
    console.log('🧪 Testing MongoDB integration...');
    
    // Connect to MongoDB
    await connectMongoDB();
    console.log('✅ MongoDB connection established');
    
    // Get posts collection
    const postsCollection = await getPostsCollection();
    
    // Count documents
    const count = await postsCollection.countDocuments();
    console.log(`📊 Total posts in MongoDB: ${count}`);
    
    // Get most recent post
    const recentPost = await postsCollection
      .find()
      .sort({ createdAt: -1 })
      .limit(1)
      .toArray();
    
    if (recentPost.length > 0) {
      console.log('📝 Most recent post:', {
        postId: recentPost[0].postId,
        userId: recentPost[0].userId,
        platform: recentPost[0].platform,
        views: recentPost[0].views,
        points: recentPost[0].points,
        status: recentPost[0].status,
        createdAt: recentPost[0].createdAt
      });
    } else {
      console.log('ℹ️ No posts found in MongoDB yet');
    }
    
    // List all posts with basic info
    const allPosts = await postsCollection
      .find()
      .project({ postId: 1, platform: 1, views: 1, points: 1, status: 1 })
      .toArray();
    
    console.log('\n📋 All posts in MongoDB:');
    allPosts.forEach(post => {
      console.log(`  - Post ID: ${post.postId}, Platform: ${post.platform}, Views: ${post.views}, Points: ${post.points}, Status: ${post.status}`);
    });
    
    console.log('\n✅ MongoDB integration test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB integration test failed:', error);
    process.exit(1);
  }
}

testMongoDBIntegration();
