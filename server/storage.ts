import { users, challenges, posts, sessions, prizes, prizeDistributions, socialAccounts, restaurantRequests, type User, type Session, type InsertUser, type InsertSession, type RegisterUser, type LoginUser, type Challenge, type InsertChallenge, type Post, type InsertPost, type Prize, type InsertPrize, type PrizeDistribution, type InsertPrizeDistribution, type SocialAccount, type InsertSocialAccount, type RestaurantRequest, type InsertRestaurantRequest } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql, lt, asc } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export interface IStorage {
  // Authentication
  registerUser(userData: RegisterUser): Promise<User>;
  loginUser(credentials: LoginUser): Promise<{ user: User; token: string } | null>;
  createSession(userId: number): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<void>;
  getUserByEmail(email: string): Promise<User | undefined>;

  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByName(name: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;

  // Challenges
  getChallenge(id: number): Promise<Challenge | undefined>;
  getAllChallenges(): Promise<Challenge[]>;
  getActiveChallenges(): Promise<Challenge[]>;
  getChallengesByWeek(week: number): Promise<Challenge[]>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  updateChallenge(id: number, updates: Partial<Challenge>): Promise<Challenge>;

  // Posts
  getPost(id: number): Promise<Post | undefined>;
  getAllPosts(): Promise<Post[]>;
  getPostsByUser(userId: number): Promise<Post[]>;
  getPostsByChallenge(challengeId: number): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: number, updates: Partial<Post>): Promise<Post>;


  // Prizes
  getPrize(id: number): Promise<Prize | undefined>;
  getAllPrizes(): Promise<Prize[]>;
  getPrizesByWeek(week: number): Promise<Prize[]>;
  createPrize(prize: InsertPrize): Promise<Prize>;
  updatePrize(id: number, updates: Partial<Prize>): Promise<Prize>;
  distributePrize(prizeId: number, winnerId?: number, notes?: string): Promise<Prize>;

  // Prize Distributions
  getPrizeDistribution(id: number): Promise<PrizeDistribution | undefined>;
  getAllPrizeDistributions(): Promise<PrizeDistribution[]>;
  getPrizeDistributionsByWeek(week: number): Promise<PrizeDistribution[]>;
  createPrizeDistribution(distribution: InsertPrizeDistribution): Promise<PrizeDistribution>;
  completePrizeDistribution(id: number, adminUserId: number): Promise<PrizeDistribution>;

  // Leaderboard
  getIndividualLeaderboard(): Promise<any[]>;

  // Social Accounts
  createSocialAccount(socialAccount: InsertSocialAccount): Promise<SocialAccount>;
  getSocialAccounts(userId: number): Promise<SocialAccount[]>;

  // Restaurant Requests
  createRestaurantRequest(request: InsertRestaurantRequest): Promise<RestaurantRequest>;
  getAllRestaurantRequests(): Promise<RestaurantRequest[]>;
  getRestaurantRequest(id: number): Promise<RestaurantRequest | undefined>;
  updateRestaurantRequestStatus(id: number, status: string, notes?: string): Promise<RestaurantRequest>;

}

export class DatabaseStorage implements IStorage {
  // Authentication methods
  async registerUser(userData: RegisterUser): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = bcrypt.hashSync(userData.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        email: userData.email,
        password: hashedPassword,
        fullName: userData.fullName,
        nickname: userData.nickname,
        photo: userData.photo || null,
        name: userData.fullName, // For backward compatibility
      })
      .returning();
    return user;
  }

  async loginUser(credentials: LoginUser): Promise<{ user: User; token: string } | null> {
    const user = await this.getUserByEmail(credentials.email);
    if (!user) {
      return null;
    }

    const isValidPassword = bcrypt.compareSync(credentials.password, user.password);
    if (!isValidPassword) {
      return null;
    }

    const session = await this.createSession(user.id);
    return { user, token: session.token };
  }

  async createSession(userId: number): Promise<Session> {
    // Generate cryptographically secure token using crypto.randomBytes
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const [session] = await db
      .insert(sessions)
      .values({
        userId,
        token,
        expiresAt,
      })
      .returning();
    return session;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.token, token));
    
    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await db.delete(sessions).where(eq(sessions.token, token));
      }
      return undefined;
    }
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.token, token));
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByName(name: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.name, name));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    return user;
  }

  // Challenges
  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges);
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    const now = new Date();
    return await db
      .select()
      .from(challenges)
      .where(and(
        eq(challenges.isActive, 1),
        sql`${challenges.startDate} <= ${now}`,
        sql`${challenges.endDate} >= ${now}`
      ));
  }

  async getChallengesByWeek(week: number): Promise<Challenge[]> {
    return await db
      .select()
      .from(challenges)
      .where(eq(challenges.week, week));
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db
      .insert(challenges)
      .values(insertChallenge as any)
      .returning();
    return challenge;
  }

  async updateChallenge(id: number, updates: Partial<Challenge>): Promise<Challenge> {
    const [challenge] = await db
      .update(challenges)
      .set(updates)
      .where(eq(challenges.id, id))
      .returning();
    
    if (!challenge) {
      throw new Error(`Challenge with id ${id} not found`);
    }
    return challenge;
  }

  // Posts
  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }

  async getAllPosts(): Promise<Post[]> {
    return await db.select().from(posts).orderBy(desc(posts.createdAt));
  }

  async getPostsByUser(userId: number): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));
  }

  async getPostsByChallenge(challengeId: number): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .where(eq(posts.challengeId, challengeId))
      .orderBy(desc(posts.createdAt));
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values(insertPost)
      .returning();
    return post;
  }

  async updatePost(id: number, updates: Partial<Post>): Promise<Post> {
    const [post] = await db
      .update(posts)
      .set(updates)
      .where(eq(posts.id, id))
      .returning();
    
    if (!post) {
      throw new Error(`Post with id ${id} not found`);
    }
    return post;
  }


  // Leaderboard
  async getIndividualLeaderboard(): Promise<any[]> {
    // Get users with their basic data
    const usersData = await db
      .select({
        id: users.id,
        userName: users.nickname,
        email: users.email,
        photo: users.photo,
        totalPoints: users.totalEarnings,
        totalPosts: users.totalPosts,
        totalViews: users.totalViews,
      })
      .from(users)
      .orderBy(desc(users.totalEarnings));

    // Build result with social accounts and calculated likes
    const result = [];
    for (const user of usersData) {
      // Get total likes for this user
      const likesResult = await db
        .select({ total: sql<number>`COALESCE(SUM(${posts.engagements}), 0)` })
        .from(posts)
        .where(and(
          eq(posts.userId, user.id),
          or(eq(posts.status, 'approved'), eq(posts.status, 'validated'))
        ));
      
      const totalLikes = likesResult[0]?.total || 0;

      // Get primary social account
      const [socialAccount] = await db
        .select({
          username: socialAccounts.username,
          platform: socialAccounts.platform,
        })
        .from(socialAccounts)
        .where(and(
          eq(socialAccounts.userId, user.id),
          eq(socialAccounts.isActive, true)
        ))
        .orderBy(asc(socialAccounts.createdAt))
        .limit(1);

      result.push({
        ...user,
        totalLikes,
        primarySocialHandle: socialAccount?.username || 'N/A',
        primarySocialPlatform: socialAccount?.platform || 'N/A',
      });
    }

    return result;
  }

  async getTeamLeaderboard(): Promise<any[]> {
    // TODO: Implement team leaderboard when departments system is added
    // For now, return empty array to prevent frontend errors
    return [];
  }


  // Prizes
  async getPrize(id: number): Promise<Prize | undefined> {
    const [prize] = await db.select().from(prizes).where(eq(prizes.id, id));
    return prize || undefined;
  }

  async getAllPrizes(): Promise<Prize[]> {
    return await db.select().from(prizes).orderBy(prizes.distributionWeek, prizes.name);
  }

  async getPrizesByWeek(week: number): Promise<Prize[]> {
    return await db.select().from(prizes).where(eq(prizes.distributionWeek, week)).orderBy(prizes.name);
  }

  async createPrize(insertPrize: InsertPrize): Promise<Prize> {
    const [prize] = await db
      .insert(prizes)
      .values(insertPrize)
      .returning();
    return prize;
  }

  async updatePrize(id: number, updates: Partial<Prize>): Promise<Prize> {
    const [prize] = await db
      .update(prizes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(prizes.id, id))
      .returning();
    
    if (!prize) {
      throw new Error(`Prize with id ${id} not found`);
    }
    return prize;
  }

  async distributePrize(prizeId: number, winnerId?: number, notes?: string): Promise<Prize> {
    const [prize] = await db
      .update(prizes)
      .set({
        isDistributed: true,
        distributedAt: new Date(),
        winnerId,
        notes,
        updatedAt: new Date()
      })
      .where(eq(prizes.id, prizeId))
      .returning();
    
    if (!prize) {
      throw new Error(`Prize with id ${prizeId} not found`);
    }
    return prize;
  }

  // Prize Distributions
  async getPrizeDistribution(id: number): Promise<PrizeDistribution | undefined> {
    const [distribution] = await db.select().from(prizeDistributions).where(eq(prizeDistributions.id, id));
    return distribution || undefined;
  }

  async getAllPrizeDistributions(): Promise<PrizeDistribution[]> {
    return await db.select().from(prizeDistributions).orderBy(prizeDistributions.week, desc(prizeDistributions.createdAt));
  }

  async getPrizeDistributionsByWeek(week: number): Promise<PrizeDistribution[]> {
    return await db.select().from(prizeDistributions).where(eq(prizeDistributions.week, week)).orderBy(desc(prizeDistributions.createdAt));
  }

  async createPrizeDistribution(insertDistribution: InsertPrizeDistribution): Promise<PrizeDistribution> {
    const [distribution] = await db
      .insert(prizeDistributions)
      .values(insertDistribution)
      .returning();
    return distribution;
  }

  async completePrizeDistribution(id: number, adminUserId: number): Promise<PrizeDistribution> {
    const [distribution] = await db
      .update(prizeDistributions)
      .set({
        completedAt: new Date(),
        adminUserId
      })
      .where(eq(prizeDistributions.id, id))
      .returning();
    
    if (!distribution) {
      throw new Error(`Prize distribution with id ${id} not found`);
    }
    return distribution;
  }

  // Social Accounts
  async createSocialAccount(insertSocialAccount: InsertSocialAccount): Promise<SocialAccount> {
    const [socialAccount] = await db
      .insert(socialAccounts)
      .values(insertSocialAccount)
      .returning();
    return socialAccount;
  }

  async getSocialAccounts(userId: number): Promise<SocialAccount[]> {
    return await db
      .select()
      .from(socialAccounts)
      .where(and(eq(socialAccounts.userId, userId), eq(socialAccounts.isActive, true)))
      .orderBy(desc(socialAccounts.createdAt));
  }

  // Restaurant Requests
  async createRestaurantRequest(insertRequest: InsertRestaurantRequest): Promise<RestaurantRequest> {
    const [request] = await db
      .insert(restaurantRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async getAllRestaurantRequests(): Promise<RestaurantRequest[]> {
    return await db
      .select()
      .from(restaurantRequests)
      .orderBy(desc(restaurantRequests.createdAt));
  }

  async getRestaurantRequest(id: number): Promise<RestaurantRequest | undefined> {
    const [request] = await db
      .select()
      .from(restaurantRequests)
      .where(eq(restaurantRequests.id, id));
    return request || undefined;
  }

  async updateRestaurantRequestStatus(id: number, status: string, notes?: string): Promise<RestaurantRequest> {
    const [request] = await db
      .update(restaurantRequests)
      .set({
        status,
        notes: notes || null,
        updatedAt: new Date(),
      })
      .where(eq(restaurantRequests.id, id))
      .returning();
    
    if (!request) {
      throw new Error(`Restaurant request with id ${id} not found`);
    }
    return request;
  }

}

export const storage = new DatabaseStorage();