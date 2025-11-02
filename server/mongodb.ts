import { MongoClient, Db, Collection, Document } from 'mongodb';

// MongoDB connection singleton
let client: MongoClient | null = null;
let db: Db | null = null;

// MongoDB Post interface with snake_case field names
export interface MongoPost extends Document {
  post_id: number; // PostgreSQL post ID for reference
  user_id: number;
  challenge_id?: number;
  challenge_name: string;
  platform: string;
  content_type: string;
  social_account_id?: number;
  post_url?: string;
  unfurled_url?: string;
  photo_url?: string;
  status: string;
  views: number;
  engagements: number;
  earnings: number;
  points: number;
  rewards?: string;
  created_at: Date;
  custom_description?: string;
  restaurant_name?: string;
  // Webhook response data fields
  post_date?: Date;
  comments?: number;
  shares?: number;
  saves?: number;
  caption?: string;
  transcript?: string;
  caption_language?: string;
  sentiment_analysis?: string;
  username?: string;
}

/**
 * Initialize MongoDB connection
 */
export async function connectMongoDB(): Promise<Db> {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  const database = process.env.MONGODB_DATABASE;

  if (!uri || !database) {
    throw new Error('MongoDB connection details not configured. Please set MONGODB_URI and MONGODB_DATABASE environment variables.');
  }

  try {
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(database);
    console.log('✅ Connected to MongoDB successfully');
    return db;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    throw error;
  }
}

/**
 * Get MongoDB database instance
 */
export async function getMongoDb(): Promise<Db> {
  if (!db) {
    return await connectMongoDB();
  }
  return db;
}

/**
 * Get posts collection (ambassador_pg)
 */
export async function getPostsCollection(): Promise<Collection<MongoPost>> {
  const database = await getMongoDb();
  return database.collection<MongoPost>('ambassador_pg');
}

/**
 * Create a new post in MongoDB
 */
export async function createMongoPost(postData: Omit<MongoPost, '_id'>): Promise<MongoPost> {
  try {
    const collection = await getPostsCollection();
    const result = await collection.insertOne(postData as MongoPost);
    
    const insertedPost = await collection.findOne({ _id: result.insertedId });
    if (!insertedPost) {
      throw new Error('Failed to retrieve inserted post');
    }
    
    console.log(`✅ Post ${postData.post_id} saved to MongoDB`);
    return insertedPost;
  } catch (error) {
    console.error('❌ Failed to create post in MongoDB:', error);
    throw error;
  }
}

/**
 * Update a post in MongoDB by PostgreSQL post ID
 */
export async function updateMongoPost(postId: number, updates: Partial<MongoPost>): Promise<boolean> {
  try {
    const collection = await getPostsCollection();
    const result = await collection.updateOne(
      { post_id: postId },
      { $set: updates }
    );
    
    if (result.modifiedCount > 0) {
      console.log(`✅ Post ${postId} updated in MongoDB`);
      return true;
    }
    
    console.log(`⚠️ Post ${postId} not found in MongoDB for update`);
    return false;
  } catch (error) {
    console.error('❌ Failed to update post in MongoDB:', error);
    throw error;
  }
}

/**
 * Get a post from MongoDB by PostgreSQL post ID
 */
export async function getMongoPost(postId: number): Promise<MongoPost | null> {
  try {
    const collection = await getPostsCollection();
    return await collection.findOne({ post_id: postId });
  } catch (error) {
    console.error('❌ Failed to get post from MongoDB:', error);
    throw error;
  }
}

/**
 * Get all posts from MongoDB
 */
export async function getAllMongoPosts(): Promise<MongoPost[]> {
  try {
    const collection = await getPostsCollection();
    return await collection.find({}).sort({ created_at: -1 }).toArray();
  } catch (error) {
    console.error('❌ Failed to get posts from MongoDB:', error);
    throw error;
  }
}

/**
 * Check if a post URL already exists in MongoDB (checks both post_url and unfurled_url)
 */
export async function checkDuplicateUrl(url: string): Promise<MongoPost | null> {
  try {
    const collection = await getPostsCollection();
    const duplicate = await collection.findOne({
      $or: [
        { post_url: url },
        { unfurled_url: url }
      ]
    });
    return duplicate;
  } catch (error) {
    console.error('❌ Failed to check for duplicate URL in MongoDB:', error);
    throw error;
  }
}

/**
 * Close MongoDB connection
 */
export async function closeMongoDBConnection(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB connection closed');
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await closeMongoDBConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeMongoDBConnection();
  process.exit(0);
});
