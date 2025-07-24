import { users, challenges, posts, departments, sessions, type User, type Session, type InsertUser, type InsertSession, type RegisterUser, type LoginUser, type Challenge, type InsertChallenge, type Post, type InsertPost, type Department, type InsertDepartment } from "@shared/schema";
import bcrypt from "bcryptjs";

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
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;

  // Posts
  getPost(id: number): Promise<Post | undefined>;
  getAllPosts(): Promise<Post[]>;
  getPostsByUser(userId: number): Promise<Post[]>;
  getPostsByChallenge(challengeId: number): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: number, updates: Partial<Post>): Promise<Post>;

  // Departments
  getDepartment(id: number): Promise<Department | undefined>;
  getDepartmentByName(name: string): Promise<Department | undefined>;
  getAllDepartments(): Promise<Department[]>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: number, updates: Partial<Department>): Promise<Department>;

  // Leaderboard
  getIndividualLeaderboard(): Promise<User[]>;
  getTeamLeaderboard(): Promise<Department[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private sessions: Map<string, Session>;
  private challenges: Map<number, Challenge>;
  private posts: Map<number, Post>;
  private departments: Map<number, Department>;
  private currentUserId: number;
  private currentChallengeId: number;
  private currentPostId: number;
  private currentDepartmentId: number;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.challenges = new Map();
    this.posts = new Map();
    this.departments = new Map();
    this.currentUserId = 1;
    this.currentChallengeId = 1;
    this.currentPostId = 1;
    this.currentDepartmentId = 1;
    this.initializeData();
  }

  private initializeData() {
    // Initialize departments for team competition (Aug 1 - Sep 15) - 11 people total
    const departmentData = [
      { name: "PPT Team", totalPosts: 12, totalViews: 180500, totalEarnings: 2100, memberCount: 3 },
      { name: "Sales Team", totalPosts: 7, totalViews: 95700, totalEarnings: 1200, memberCount: 2 },
      { name: "Accounting and Ops Team", totalPosts: 5, totalViews: 78200, totalEarnings: 850, memberCount: 2 },
      { name: "Marketing Team", totalPosts: 9, totalViews: 142300, totalEarnings: 1650, memberCount: 2 },
      { name: "Surasit & Mik (Founders)", totalPosts: 15, totalViews: 220000, totalEarnings: 2500, memberCount: 2 },
    ];

    departmentData.forEach(dept => {
      const department: Department = {
        id: this.currentDepartmentId++,
        ...dept,
      };
      this.departments.set(department.id, department);
    });

    // Initialize users for team competition - exactly 11 people total
    const userData = [
      { name: "Sarah Kim", department: "Marketing Team", totalPosts: 8, totalViews: 45200, totalEarnings: 1200 },
      { name: "James Wilson", department: "Marketing Team", totalPosts: 4, totalViews: 35300, totalEarnings: 900 },
      { name: "Mike Chen", department: "PPT Team", totalPosts: 6, totalViews: 38100, totalEarnings: 950 },
      { name: "Emma Davis", department: "PPT Team", totalPosts: 3, totalViews: 22100, totalEarnings: 500 },
      { name: "Amy Zhang", department: "PPT Team", totalPosts: 3, totalViews: 22100, totalEarnings: 500 },
      { name: "Lisa Wong", department: "Sales Team", totalPosts: 5, totalViews: 32500, totalEarnings: 800 },
      { name: "Jessica Liu", department: "Sales Team", totalPosts: 3, totalViews: 26200, totalEarnings: 700 },
      { name: "Alex Johnson", department: "Accounting and Ops Team", totalPosts: 4, totalViews: 28300, totalEarnings: 650 },
      { name: "Tom Wilson", department: "Accounting and Ops Team", totalPosts: 2, totalViews: 18200, totalEarnings: 400 },
      { name: "Surasit", department: "Surasit & Mik (Founders)", totalPosts: 8, totalViews: 120000, totalEarnings: 1500 },
      { name: "Mik", department: "Surasit & Mik (Founders)", totalPosts: 7, totalViews: 100000, totalEarnings: 1000 },
    ];

    userData.forEach(user => {
      const newUser: User = {
        id: this.currentUserId++,
        email: `${user.name.toLowerCase().replace(' ', '.')}@hungryhub.com`,
        password: bcrypt.hashSync('password123', 10),
        fullName: user.name,
        nickname: user.name.split(' ')[0],
        photo: null,
        createdAt: new Date(),
        ...user,
      };
      this.users.set(newUser.id, newUser);
    });

    // Initialize challenges
    const challengeData = [
      {
        name: "Buffet Reaction Challenge",
        description: "Show your genuine reaction to our partner buffet restaurants! Film yourself trying different dishes and share your honest thoughts.",
        type: "preset",
        requirements: ["Post on TikTok or Instagram with #HungryHubStaffUGC", "Tag @HungryHub in your post", "Include at least 3 different dishes"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      },
      {
        name: "Date Night Special",
        description: "Showcase romantic dining experiences and couple-friendly restaurants on our platform.",
        type: "preset",
        requirements: ["Feature romantic restaurant atmosphere", "Show couple dining experience", "Mention HungryHub booking"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
      {
        name: "Booking Tips & Tricks",
        description: "Demonstrate how easy it is to book restaurants using the HungryHub app.",
        type: "preset",
        requirements: ["Show app booking process", "Highlight key features", "Include booking confirmation"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      },
      {
        name: "Hidden Gem Discovery",
        description: "Share unique restaurants and special experiences that people might not know about.",
        type: "preset",
        requirements: ["Feature lesser-known restaurant", "Show unique dishes or ambiance", "Explain what makes it special"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      },
      {
        name: "Foodie Challenge Series",
        description: "Create engaging food challenge content featuring HungryHub partner restaurants.",
        type: "preset",
        requirements: ["Feature spicy food challenge or eating contest", "Show genuine reactions", "Tag restaurant partner"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      },
      {
        name: "Behind the Scenes",
        description: "Show the kitchen magic and staff interactions at HungryHub restaurants.",
        type: "preset",
        requirements: ["Get permission from restaurant", "Show cooking process or staff interactions", "Highlight restaurant atmosphere"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 days from now
      },
      {
        name: "Group Dining Experience",
        description: "Showcase group dining experiences and social moments at restaurants.",
        type: "preset",
        requirements: ["Feature group of 3+ people", "Show sharing dishes or celebrations", "Demonstrate booking for groups"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days from now
      },
      {
        name: "Team Competition Challenge",
        description: "August 1-15 September team competition! Show your team spirit and compete for amazing rewards.",
        type: "preset",
        requirements: ["Post during Aug 1 - Sep 15", "Represent your team", "Use #HungryHubTeamComp"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(2025, 8, 15), // September 15, 2025
      },
      {
        name: "Spa Day Cinema Challenge",
        description: "Create content worth the ultimate relaxation reward - spa day or cinema experience!",
        type: "preset",
        requirements: ["High-quality creative content", "Showcase premium dining experience", "Exceptional engagement"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(2025, 8, 15), // September 15, 2025
      },
      {
        name: "Rooftop Experience Challenge",
        description: "Earn access to exclusive rooftop dining with outstanding content creation!",
        type: "preset",
        requirements: ["Viral-worthy content", "Show unique dining perspectives", "Exceptional storytelling"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(2025, 8, 15), // September 15, 2025
      },
      {
        name: "Free Restaurant Tier 1 Challenge",
        description: "Create content that earns you a free meal at our top-tier restaurant partners!",
        type: "preset",
        requirements: ["Premium content quality", "Feature restaurant highlights", "Strong audience engagement"],
        rewards: { "TikTok Post": "Team Points", "Instagram Post": "Team Points", "Story mention": "Team Points" },
        isActive: 1,
        endDate: new Date(2025, 8, 15), // September 15, 2025
      },
    ];

    challengeData.forEach(challenge => {
      const newChallenge: Challenge = {
        id: this.currentChallengeId++,
        ...challenge,
      };
      this.challenges.set(newChallenge.id, newChallenge);
    });

    // Initialize sample posts
    const postData = [
      {
        userId: 1,
        challengeId: 1,
        challengeName: "Buffet Reaction Challenge",
        platform: "tiktok",
        postUrl: "https://tiktok.com/@sarahkim/video123",
        status: "approved",
        views: 45200,
        earnings: 200,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        customDescription: null,
      },
      {
        userId: 2,
        challengeId: 4,
        challengeName: "Hidden Gem Discovery",
        platform: "instagram",
        postUrl: "https://instagram.com/p/ABC123",
        status: "pending",
        views: 0,
        earnings: 0,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        customDescription: null,
      },
    ];

    postData.forEach(post => {
      const newPost: Post = {
        id: this.currentPostId++,
        ...post,
      };
      this.posts.set(newPost.id, newPost);
    });
  }

  // Authentication methods
  async registerUser(userData: RegisterUser): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = bcrypt.hashSync(userData.password, 10);
    const user: User = {
      id: this.currentUserId++,
      email: userData.email,
      password: hashedPassword,
      fullName: userData.fullName,
      nickname: userData.nickname,
      photo: userData.photo || null,
      name: userData.fullName, // For backward compatibility
      department: null,
      totalPosts: 0,
      totalViews: 0,
      totalEarnings: 0,
      createdAt: new Date(),
    };

    this.users.set(user.id, user);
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
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const session: Session = {
      id: Math.floor(Math.random() * 1000000),
      userId,
      token,
      expiresAt,
      createdAt: new Date(),
    };

    this.sessions.set(token, session);
    return session;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    const session = this.sessions.get(token);
    if (!session || session.expiresAt < new Date()) {
      if (session) {
        this.sessions.delete(token);
      }
      return undefined;
    }
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByName(name: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.name === name);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      id,
      ...insertUser,
      totalPosts: 0,
      totalViews: 0,
      totalEarnings: 0,
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Challenges
  async getChallenge(id: number): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values());
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => challenge.isActive === 1);
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const id = this.currentChallengeId++;
    const challenge: Challenge = { 
      id, 
      ...insertChallenge,
      endDate: new Date(insertChallenge.endDate)
    };
    this.challenges.set(id, challenge);
    return challenge;
  }

  // Posts
  async getPost(id: number): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getAllPosts(): Promise<Post[]> {
    return Array.from(this.posts.values());
  }

  async getPostsByUser(userId: number): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(post => post.userId === userId);
  }

  async getPostsByChallenge(challengeId: number): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(post => post.challengeId === challengeId);
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const id = this.currentPostId++;
    const post: Post = {
      id,
      ...insertPost,
      challengeId: insertPost.challengeId || null,
      customDescription: insertPost.customDescription || null,
      status: "pending",
      views: 0,
      earnings: 0,
      createdAt: new Date(),
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: number, updates: Partial<Post>): Promise<Post> {
    const post = this.posts.get(id);
    if (!post) {
      throw new Error(`Post with id ${id} not found`);
    }
    const updatedPost = { ...post, ...updates };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  // Departments
  async getDepartment(id: number): Promise<Department | undefined> {
    return this.departments.get(id);
  }

  async getDepartmentByName(name: string): Promise<Department | undefined> {
    return Array.from(this.departments.values()).find(dept => dept.name === name);
  }

  async getAllDepartments(): Promise<Department[]> {
    return Array.from(this.departments.values());
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const id = this.currentDepartmentId++;
    const department: Department = {
      id,
      ...insertDepartment,
      totalPosts: 0,
      totalViews: 0,
      totalEarnings: 0,
      memberCount: 0,
    };
    this.departments.set(id, department);
    return department;
  }

  async updateDepartment(id: number, updates: Partial<Department>): Promise<Department> {
    const department = this.departments.get(id);
    if (!department) {
      throw new Error(`Department with id ${id} not found`);
    }
    const updatedDepartment = { ...department, ...updates };
    this.departments.set(id, updatedDepartment);
    return updatedDepartment;
  }

  // Leaderboard
  async getIndividualLeaderboard(): Promise<User[]> {
    return Array.from(this.users.values()).sort((a, b) => b.totalEarnings - a.totalEarnings);
  }

  async getTeamLeaderboard(): Promise<Department[]> {
    return Array.from(this.departments.values()).sort((a, b) => b.totalEarnings - a.totalEarnings);
  }
}

export const storage = new MemStorage();
