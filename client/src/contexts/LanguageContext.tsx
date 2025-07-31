import { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'th';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navigation & General
    home: 'Home',
    leaderboard: 'Leaderboard',
    submit: 'Submit Post',
    challenges: 'Challenges',
    resources: 'Resources',
    admin: 'Admin',
    login: 'Login',
    logout: 'Logout',
    register: 'Register',
    
    // Home Page
    heroTitle: 'HungryHub',
    heroSubtitle: 'Beyond the Buffet',
    heroDescription: 'Join our internal campaign to showcase culinary creativity, build team spirit, and celebrate the vibrant food culture that brings us together.',
    campaignBadge: '7-Week Internal Marketing Campaign',
    getStarted: 'Get Started',
    viewLeaderboard: 'View Leaderboard',
    viewCurrentChallenges: 'View Current Challenges',
    checkLeaderboard: 'Check Leaderboard',
    campaignOverview: 'Campaign Overview',
    campaignOverviewDesc: 'A 7-week journey celebrating food culture, creativity, and team collaboration through engaging social media challenges.',
    
    // Leaderboard
    teamRankings: 'Team Rankings',
    teamStandings: 'Team Standings',
    points: 'Points',
    posts: 'Posts',
    views: 'Views',
    members: 'Members',
    viewDetails: 'View Details',
    teamDetails: 'Team Details',
    latestPosts: 'Latest Posts',
    totalPosts: 'Total Posts',
    totalPoints: 'Total Points',
    totalViews: 'Total Views',
    
    // Submit Page
    submitYourContent: 'Submit Your Epic Content!',
    shareYourExperience: 'Share your HungryHub experience and help your team win amazing rewards!',
    teamCompetitionMode: 'Team Competition Mode',
    contentSubmissionPortal: 'Content Submission Portal',
    yourName: 'Your Name',
    enterFullName: 'Enter your full name',
    department: 'Department',
    selectDepartment: 'Select your department',
    contentType: 'Content Type',
    selectContentType: 'Select content type',
    socialAccount: 'Social Media Account',
    selectAccount: 'Select account',
    addAccount: 'Add Account',
    postUrl: 'Post URL',
    enterPostUrl: 'Enter the URL of your social media post',
    challengeType: 'Challenge Type',
    presetChallenge: 'Preset Challenge',
    customContent: 'Custom Content',
    selectChallenge: 'Select a challenge',
    customDescription: 'Custom Description',
    describeContent: 'Describe your custom content',
    tagHungryHub: 'I have tagged @HungryHub in my post',
    submitPost: 'Submit Post',
    recentSubmissions: 'Recent Submissions',
    postSubmittedSuccess: 'Post submitted successfully!',
    submissionReviewed: 'Your submission is being reviewed.',
    submitError: 'Failed to submit post. Please try again.',
    
    // Authentication
    joinStaff: 'Join HungryHub Staff',
    createAccount: 'Create your advocacy platform account',
    loginTitle: 'HungryHub Staff',
    loginDescription: 'Login to access the advocacy platform',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    nickname: 'Nickname',
    team: 'Team',
    department: 'Department',
    profilePhoto: 'Profile Photo',
    optional: 'Optional',
    uploadImage: 'Upload Image',
    selectImage: 'Select image file',
    uploadProfileImage: 'Upload Profile Image',
    imageUploaded: 'Image uploaded successfully!',
    creatingAccount: 'Creating Account...',
    signIn: 'Sign In',
    signingIn: 'Signing In...',
    alreadyHaveAccount: 'Already have an account?',
    signInHere: 'Sign in here',
    dontHaveAccount: "Don't have an account?",
    signUpHere: 'Sign up here',
    
    // Submit Post
    submitEpicContent: 'Submit Your Epic Content!',
    shareExperience: 'Share your HungryHub experience and help your team win amazing rewards!',
    teamCompetition: 'Team Competition Mode',
    teamCompetitionDesc: 'Every post you submit earns points for your team in the "Beyond the Buffet" competition!',
    contentType: 'Content Type',
    socialAccount: 'Social Media Account',
    postUrl: 'Post URL',
    challengeType: 'Challenge Type',
    presetChallenge: 'Preset Challenge',
    createYourOwn: 'Create Your Own',
    selectChallenge: 'Select a challenge',
    taggedHungryHub: 'I tagged @HungryHub in my post',
    submitPost: 'Submit Post',
    submittingPost: 'Submitting Post...',
    
    // Leaderboard
    teamLeaderboard: 'Team Leaderboard',
    teamCompetitionNotice: 'TEAM COMPETITION ONLY • August 1 - September 15, 2025 • 11 people across 5 teams',
    teamRankings: 'Team Rankings & Prize Winners',
    distributedPrizes: 'Distributed Prizes & Winners',
    latestContent: 'Latest Content Posts',
    viewDetails: 'View Details',
    teamPosts: 'Team Posts',
    totalPoints: 'Total Points',
    totalPosts: 'Total Posts',
    totalViews: 'Total Views',
    viewPost: 'View Post',
    
    // General
    loading: 'Loading...',
    points: 'points',
    members: 'members',
    posts: 'posts',
    views: 'views',
    recently: 'Recently',
    week: 'Week',
    allChallengesComplete: 'All Current Challenges Complete!',
    challengesCompleteDesc: 'Congratulations! All challenges for the current weeks have been completed and prizes have been distributed.',
    checkBackSoon: 'Check back soon for new weekly challenges, or feel free to create custom content using the "Create Your Own" option when it becomes available.'
  },
  th: {
    // Navigation & General
    home: 'หน้าแรก',
    leaderboard: 'อันดับ',
    submit: 'ส่งโพสต์',
    challenges: 'ภารกิจ',
    resources: 'ทรัพยากร',
    admin: 'ผู้ดูแลระบบ',
    login: 'เข้าสู่ระบบ',
    logout: 'ออกจากระบบ',
    register: 'สมัครสมาชิก',
    
    // Home Page
    heroTitle: 'HungryHub',
    heroSubtitle: 'เกินกว่าบุฟเฟต์',
    heroDescription: 'เข้าร่วมแคมเปญภายในเพื่อแสดงความคิดสร้างสรรค์ด้านอาหาร สร้างสปิริตทีม และเฉลิมฉลองวัฒนธรรมอาหารที่มีชีวิตชีวาที่นำเรามาสู่กัน',
    campaignBadge: 'แคมเปญการตลาดภายใน 7 สัปดาห์',
    getStarted: 'เริ่มต้น',
    viewLeaderboard: 'ดูอันดับ',
    viewCurrentChallenges: 'ดูภารกิจปัจจุบัน',
    checkLeaderboard: 'ตรวจสอบอันดับ',
    campaignOverview: 'ภาพรวมแคมเปญ',
    campaignOverviewDesc: 'การเดินทาง 7 สัปดาห์เฉลิมฉลองวัฒนธรรมอาหาร ความคิดสร้างสรรค์ และการทำงานร่วมกันของทีมผ่านภารกิจโซเชียลมีเดียที่น่าสนใจ',
    
    // Leaderboard
    teamRankings: 'อันดับทีม',
    teamStandings: 'การจัดอันดับทีม',
    points: 'คะแนน',
    posts: 'โพสต์',
    views: 'การดู',
    members: 'สมาชิก',
    viewDetails: 'ดูรายละเอียด',
    teamDetails: 'รายละเอียดทีม',
    latestPosts: 'โพสต์ล่าสุด',
    totalPosts: 'โพสต์ทั้งหมด',
    totalPoints: 'คะแนนทั้งหมด',
    totalViews: 'การดูทั้งหมด',
    
    // Submit Page
    submitYourContent: 'ส่งเนื้อหาสุดเจ๋งของคุณ!',
    shareYourExperience: 'แบ่งปันประสบการณ์ HungryHub ของคุณและช่วยทีมคุณชนะรางวัลสุดเจ๋ง!',
    teamCompetitionMode: 'โหมดการแข่งขันทีม',
    contentSubmissionPortal: 'พอร์ทัลการส่งเนื้อหา',
    yourName: 'ชื่อของคุณ',
    enterFullName: 'กรอกชื่อเต็มของคุณ',
    department: 'แผนก',
    selectDepartment: 'เลือกแผนกของคุณ',
    contentType: 'ประเภทเนื้อหา',
    selectContentType: 'เลือกประเภทเนื้อหา',
    socialAccount: 'บัญชีโซเชียลมีเดีย',
    selectAccount: 'เลือกบัญชี',
    addAccount: 'เพิ่มบัญชี',
    postUrl: 'URL โพสต์',
    enterPostUrl: 'กรอก URL ของโพสต์โซเชียลมีเดียของคุณ',
    challengeType: 'ประเภทภารกิจ',
    presetChallenge: 'ภารกิจที่กำหนดไว้',
    customContent: 'เนื้อหาที่กำหนดเอง',
    selectChallenge: 'เลือกภารกิจ',
    customDescription: 'คำอธิบายที่กำหนดเอง',
    describeContent: 'อธิบายเนื้อหาที่กำหนดเองของคุณ',
    tagHungryHub: 'ฉันได้แท็ก @HungryHub ในโพสต์ของฉันแล้ว',
    submitPost: 'ส่งโพสต์',
    recentSubmissions: 'การส่งล่าสุด',
    postSubmittedSuccess: 'ส่งโพสต์สำเร็จแล้ว!',
    submissionReviewed: 'การส่งของคุณกำลังถูกตรวจสอบ',
    submitError: 'ไม่สามารถส่งโพสต์ได้ กรุณาลองใหม่อีกครั้ง',
    
    // Authentication
    joinStaff: 'เข้าร่วมพนักงาน HungryHub',
    createAccount: 'สร้างบัญชีแพลตฟอร์มการสนับสนุนของคุณ',
    loginTitle: 'พนักงาน HungryHub',
    loginDescription: 'เข้าสู่ระบบเพื่อเข้าถึงแพลตฟอร์มการสนับสนุน',
    email: 'อีเมล',
    password: 'รหัสผ่าน',
    fullName: 'ชื่อเต็ม',
    nickname: 'ชื่อเล่น',
    team: 'ทีม',
    department: 'แผนก',
    profilePhoto: 'รูปโปรไฟล์',
    optional: 'ไม่บังคับ',
    uploadImage: 'อัปโหลดรูปภาพ',
    selectImage: 'เลือกไฟล์รูปภาพ',
    uploadProfileImage: 'อัปโหลดรูปโปรไฟล์',
    imageUploaded: 'อัปโหลดรูปภาพสำเร็จ!',
    creatingAccount: 'กำลังสร้างบัญชี...',
    signIn: 'เข้าสู่ระบบ',
    signingIn: 'กำลังเข้าสู่ระบบ...',
    alreadyHaveAccount: 'มีบัญชีแล้ว?',
    signInHere: 'เข้าสู่ระบบที่นี่',
    dontHaveAccount: 'ยังไม่มีบัญชี?',
    signUpHere: 'สมัครที่นี่',
    
    // Submit Post
    submitEpicContent: 'ส่งเนื้อหาสุดเจ๋งของคุณ!',
    shareExperience: 'แบ่งปันประสบการณ์ HungryHub ของคุณและช่วยทีมชนะรางวัลที่น่าตื่นตาตื่นใจ!',
    teamCompetition: 'โหมดการแข่งขันทีม',
    teamCompetitionDesc: 'ทุกโพสต์ที่คุณส่งจะได้คะแนนให้ทีมของคุณในการแข่งขัน "Beyond the Buffet"!',
    contentType: 'ประเภทเนื้อหา',
    socialAccount: 'บัญชีโซเชียลมีเดีย',
    postUrl: 'URL โพสต์',
    challengeType: 'ประเภทภารกิจ',
    presetChallenge: 'ภารกิจที่กำหนดไว้',
    createYourOwn: 'สร้างเอง',
    selectChallenge: 'เลือกภารกิจ',
    taggedHungryHub: 'ฉันแท็ก @HungryHub ในโพสต์ของฉัน',
    submitPost: 'ส่งโพสต์',
    submittingPost: 'กำลังส่งโพสต์...',
    
    // Leaderboard
    teamLeaderboard: 'อันดับทีม',
    teamCompetitionNotice: 'การแข่งขันทีมเท่านั้น • 1 สิงหาคม - 15 กันยายน 2025 • 11 คนใน 5 ทีม',
    teamRankings: 'อันดับทีมและผู้ชนะรางวัล',
    distributedPrizes: 'รางวัลที่แจกและผู้ชนะ',
    latestContent: 'โพสต์เนื้อหาล่าสุด',
    viewDetails: 'ดูรายละเอียด',
    teamPosts: 'โพสต์ทีม',
    totalPoints: 'คะแนนรวม',
    totalPosts: 'โพสต์รวม',
    totalViews: 'ยอดดูรวม',
    viewPost: 'ดูโพสต์',
    
    // General
    loading: 'กำลังโหลด...',
    points: 'คะแนน',
    members: 'สมาชิก',
    posts: 'โพสต์',
    views: 'ยอดดู',
    recently: 'เมื่อเร็วๆ นี้',
    week: 'สัปดาห์',
    allChallengesComplete: 'ภารกิจปัจจุบันเสร็จสิ้นแล้ว!',
    challengesCompleteDesc: 'ยินดีด้วย! ภารกิจทั้งหมดสำหรับสัปดาห์ปัจจุบันได้เสร็จสิ้นแล้วและรางวัลได้ถูกแจกแล้ว',
    checkBackSoon: 'กลับมาดูอีกครั้งเร็วๆ นี้สำหรับภารกิจรายสัปดาห์ใหม่ หรือสร้างเนื้อหาที่กำหนดเองโดยใช้ตัวเลือก "สร้างเอง" เมื่อพร้อมใช้งาน'
  }
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('hungryhub-language');
    return (saved === 'th' ? 'th' : 'en') as Language;
  });

  useEffect(() => {
    localStorage.setItem('hungryhub-language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}