import { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'th';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isEnglish: boolean;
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
    
    // Submission Guide
    submissionGuideTitle: 'How to Submit Content Correctly',
    submissionGuideDesc: 'Follow these simple steps to ensure your post gets accepted:',
    step1Title: '1. Choose Your Challenge',
    step1Desc: 'Select the current week\'s challenge or create custom content',
    step2Title: '2. Create & Post Content',
    step2Desc: 'Share your HungryHub experience on social media with @HungryHub tag',
    step3Title: '3. Submit Here',
    step3Desc: 'Copy your post URL and submit it through this form',
    step4Title: '4. Wait for Approval',
    step4Desc: 'Your post will be reviewed and points awarded within 24 hours',
    gotIt: 'Got It!',
    importantReminder: 'Important Reminder',
    postSubmittedSuccess: 'Post submitted successfully!',
    submissionReviewed: 'Your submission is being reviewed.',
    submitError: 'Failed to submit post. Please try again.',
    
    // Resources Page
    resourcesTitle: 'Content Creation Resources',
    resourcesDescription: 'Everything you need to create amazing content for the HungryHub campaign.',
    creationTools: 'Creation Tools',
    tipsAndBestPractices: 'Tips & Best Practices',
    campaignGuidelines: 'Campaign Guidelines',
    brandAssets: 'Brand Assets',
    videoEditing: 'Video Editing',
    photoEditing: 'Photo Editing',
    graphicDesign: 'Graphic Design',
    planning: 'Planning',
    getStartedWith: 'Get Started with',
    visitWebsite: 'Visit Website',
    downloadApp: 'Download App',
    platform: 'Platform',
    bestFor: 'Best For',
    photographyTips: 'Photography Tips',
    videoContent: 'Video Content',
    contentStrategy: 'Content Strategy',
    hungryhubPointsSystem: 'HungryHub Points System',
    hungryhubBrandGuidelines: 'HungryHub Brand Guidelines',
    contentRequirements: 'Content Requirements',
    socialMediaBestPractices: 'Social Media Best Practices',
    engagementTips: 'Engagement Tips',
    
    // New Tips & Best Practices sections
    whatCanIPost: 'What can I post?',
    howToParticipate: 'How to Participate',
    
    // Video tips array
    videoTips: [
      'Keep videos under 60 seconds for maximum engagement on most platforms',
      'Show the cooking process, not just the final dish',
      'Add upbeat background music that matches your content mood',
      'Use quick cuts and dynamic angles to maintain viewer interest',
      'Include captions for accessibility and silent viewing'
    ],
    
    // Challenges Page
    challengesAndPrizes: 'Challenges & Prizes',
    challengesDescription: 'Participate in weekly challenges and track prize distributions for the "Beyond the Buffet" campaign.',
    weeklyChallenges: 'Weekly Challenges',
    prizeCalendar: 'Prize Calendar',
    adminManager: 'Admin Manager',
    comingSoon: 'Coming Soon',
    unlocksSoon: 'Unlocks Soon',
    weekChallenges: 'Week {week} Challenges',
    primaryChallenge: 'Primary Challenge',
    bonusChallenge: 'Bonus Challenge',
    platform: 'Platform',
    hashtags: 'Hashtags',
    requirements: 'Requirements',
    tips: 'Tips',
    judgingCriteria: 'Judging Criteria',
    rewards: 'Rewards',
    pastWeeks: 'Past Weeks',
    viewSubmissions: 'View Submissions',
    teamCompetitionRules: 'Team Competition Rules',
    
    // Tools Descriptions (English)
    hungryhubImagesDesc: 'Official HungryHub restaurant photos collection. High-quality images of restaurant partners, food photography, and dining experiences organized in a comprehensive spreadsheet.',
    hungryhubVideosDesc: 'Official HungryHub restaurant videos collection. High-quality video assets of restaurant partners, food preparation, and dining experiences.',
    hungryhubBrandingDesc: 'Complete HungryHub brand guidelines, logos, color palettes, fonts, and visual identity elements for consistent brand representation.',
    capcutDesc: 'Professional video editing app with templates, effects, and easy-to-use features perfect for TikTok and Instagram content.',
    inshotDesc: 'Simple yet powerful video editor for quick social media content creation with music, text, and filters.',
    canvaDesc: 'User-friendly design tool with templates for social media posts, stories, and promotional graphics.',
    picsartDesc: 'Comprehensive photo editing app with filters, effects, and creative tools for stunning food photography.',
    snapseedDesc: "Google's professional photo editing app with precise controls for color, exposure, and details.",
    lightroomDesc: 'Professional-grade photo editing with presets and advanced color grading tools.',
    vscoDesc: 'Popular photo editing app with film-inspired filters and professional editing tools.',
    unfoldDesc: 'Stylish Instagram Story templates and layouts for engaging visual storytelling.',
    hashtagsDesc: 'Research trending hashtags for TikTok and Instagram to increase content visibility and reach.',
    socialbladeDesc: 'Analytics tool to track follower growth, engagement rates, and performance metrics.',
    mematicDesc: 'Simple meme generator for creating funny, relatable content that can boost engagement on your restaurant posts.',
    aiChatbotsDesc: 'Use ChatGPT, Claude, or other AI assistants to brainstorm content ideas, write captions, and plan your social media strategy.',
    googleDocsDesc: 'Plan your content calendar, write captions in advance, and collaborate with team members on content strategies.',
    microsoftWordDesc: 'Alternative to Google Docs for content planning and caption writing with offline capabilities and professional formatting.',
    notesAppDesc: "Your phone's built-in notes app for jotting down quick content ideas, hashtags, and inspiration when you're on the go.",
    availableOnDevice: 'Available on your device',
    creatorResources: 'Creator Resources',
    
    // Home page cards
    campaignDuration: 'Campaign Duration',
    numberOfTeams: 'Number of Teams',
    thisWeekChallenge: "This Week's Challenge",
    challengeDescription: 'Share a photo or short video of your favorite restaurant meal, highlighting what makes it special to you.',
    
    // Resources page tips
    videoTips: [
      'Keep videos between 15-60 seconds for optimal engagement',
      'Add trending music or sounds to increase discoverability', 
      'Include captions for accessibility and silent viewing',
      'Show behind-the-scenes content like food preparation'
    ],
    pointsExplanation: [
      'Base Points: Every qualifying post earns base points',
      'Platform Multipliers: TikTok (2x), Instagram Reels (1.5x), Instagram Posts (1x)',
      'Engagement Bonus: Additional points for likes, comments, shares, and saves',
      'Challenge Bonus: Extra points for participating in weekly challenges',
      'New Account Bonus: 50% bonus for posts from accounts created during campaign'
    ],
    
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
    
    // Profile page
    teamInformation: 'Team Information',
    teamLeader: 'Team Leader',
    teamMembers: 'Team Members',
    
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
    checkBackSoon: 'Check back soon for new weekly challenges, or feel free to create custom content using the "Create Your Own" option when it becomes available.',
    departmentalCompetition: 'Departmental Competition',
    crossDepartmentCollaboration: 'Cross-department collaboration and friendly rivalry',
    selectSocialAccountText: 'Select the social media account you\'ll use for this post. Campaign accounts get 1.5x bonus points!',
    teamTrackingLink: 'Team Tracking Link',
    salesAndBookingMonitoring: 'Sales & Booking Monitoring',
    copy: 'Copy',
    visit: 'Visit',
    addToYourPages: 'Add to your pages',
    trackSalesBookingGMV: 'Track sales, booking & GMV',
    
    // FAQ Section
    frequentlyAskedQuestions: 'Frequently Asked Questions',
    faqDescription: 'Get answers to common questions about the campaign rules, submissions, and scoring',
    faqQuestion1: 'Can I post content for a challenge after it has finished?',
    faqAnswer1: 'Yes! You can submit content for past challenges under "Other Challenges" when submitting a post. However, these submissions won\'t count toward the current week\'s challenge prizes but will still contribute to your team\'s overall points throughout the campaign.',
    faqQuestion2: 'What social media platforms are allowed for submissions?',
    faqAnswer2: 'All social media platforms are authorized for submissions, including TikTok, Instagram, Lemon8, YouTube, Facebook, Twitter/X, and more. Simply include the direct post URL when submitting your content.',
    faqQuestion3: 'How are points calculated for my posts?',
    faqAnswer3: 'Points are calculated based on multiple factors: views, engagement (likes, comments, shares), content type multipliers, platform bonuses, and new account bonuses. Video content typically earns higher points than photos. Check the leaderboard for detailed point breakdowns.',
    faqQuestion4: 'When do new challenges get revealed each week?',
    faqAnswer4: 'New challenges are revealed every Tuesday at midnight Bangkok time and run from Wednesday to Wednesday. This gives you time to plan your content before the challenge week officially starts.',
    faqQuestion5: 'Can I submit multiple posts for the same challenge?',
    faqAnswer5: 'Yes! You can submit multiple posts for each challenge. Each submission earns points based on its individual performance, so more quality content means more opportunities to score points for your team.',
    faqQuestion6: 'What if my post gets rejected? Can I resubmit?',
    faqAnswer6: 'If your post is rejected, you\'ll receive feedback on why it didn\'t meet the challenge requirements. You can absolutely create and submit new content that addresses the feedback. There\'s no limit on resubmissions as long as they meet the guidelines.',
    faqQuestion7: 'How do team competitions work? Are there individual prizes?',
    faqAnswer7: 'The campaign focuses on team-based competition only. All prizes are awarded to winning teams, not individuals. Your posts contribute points to your department\'s team total, fostering collaboration and collective success rather than individual competition.',
    faqQuestion8: 'Do I need to use my personal social media accounts?',
    faqAnswer8: 'You can use personal accounts or create new dedicated accounts for the campaign. New accounts receive bonus point multipliers to help level the playing field. Make sure to link your social accounts in your profile for proper attribution.'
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
    
    // Submission Guide
    submissionGuideTitle: 'วิธีส่งคอนเทนต์ให้ถูกต้อง',
    submissionGuideDesc: 'ทำตามขั้นตอนง่ายๆ เหล่านี้เพื่อให้โพสต์ของคุณได้รับการอนุมัติ:',
    step1Title: '1. เลือกชาเลนจ์',
    step1Desc: 'เลือกชาเลนจ์ของสัปดาห์ปัจจุบันหรือสร้างคอนเทนต์แบบกำหนดเอง',
    step2Title: '2. สร้าง & โพสต์คอนเทนต์',
    step2Desc: 'แชร์ประสบการณ์ HungryHub บนโซเชียลมีเดียพร้อมแท็ก @HungryHub',
    step3Title: '3. ส่งผ่านที่นี่',
    step3Desc: 'คัดลอก URL โพสต์และส่งผ่านแบบฟอร์มนี้',
    step4Title: '4. รอการอนุมัติ',
    step4Desc: 'โพสต์จะได้รับการตรวจสอบและได้คะแนนภายใน 24 ชั่วโมง',
    gotIt: 'เข้าใจแล้ว!',
    importantReminder: 'คำเตือนสำคัญ',
    postSubmittedSuccess: 'ส่งโพสต์สำเร็จแล้ว!',
    submissionReviewed: 'การส่งของคุณกำลังถูกตรวจสอบ',
    submitError: 'ไม่สามารถส่งโพสต์ได้ กรุณาลองใหม่อีกครั้ง',
    
    // Resources Page
    resourcesTitle: 'ทรัพยากรการสร้างเนื้อหา',
    resourcesDescription: 'ทุกสิ่งที่คุณต้องการในการสร้างเนื้อหาที่น่าทึ่งสำหรับแคมเปญ HungryHub',
    creationTools: 'เครื่องมือสร้างเนื้อหา',
    tipsAndBestPractices: 'เคล็ดลับและแนวปฏิบัติที่ดี',
    campaignGuidelines: 'แนวทางแคมเปญ',
    brandAssets: 'สินทรัพย์แบรนด์',
    videoEditing: 'การตัดต่อวิดีโอ',
    photoEditing: 'การแก้ไขภาพ',
    graphicDesign: 'การออกแบบกราฟิก',
    planning: 'การวางแผน',
    getStartedWith: 'เริ่มต้นกับ',
    visitWebsite: 'เยี่ยมชมเว็บไซต์',
    downloadApp: 'ดาวน์โหลดแอป',
    platform: 'แพลตฟอร์ม',
    bestFor: 'เหมาะสำหรับ',
    photographyTips: 'เคล็ดลับการถ่ายภาพ',
    videoContent: 'เนื้อหาวิดีโอ',
    contentStrategy: 'กลยุทธ์เนื้อหา',
    hungryhubPointsSystem: 'ระบบคะแนน HungryHub',
    hungryhubBrandGuidelines: 'แนวทางแบรนด์ HungryHub',
    contentRequirements: 'ข้อกำหนดเนื้อหา',
    socialMediaBestPractices: 'แนวปฏิบัติที่ดีสำหรับโซเชียลมีเดีย',
    engagementTips: 'เคล็ดลับการมีส่วนร่วม',
    
    // New Tips & Best Practices sections
    whatCanIPost: 'ฉันสามารถโพสต์อะไรได้บ้าง?',
    howToParticipate: 'วิธีการเข้าร่วม',
    
    // Video tips array
    videoTips: [
      'ให้วิดีโอสั้นกว่า 60 วินาทีเพื่อการมีส่วนร่วมสูงสุดในแพลตฟอร์มส่วนใหญ่',
      'แสดงกระบวนการทำอาหาร ไม่ใช่แค่จานสุดท้าย',
      'เพิ่มเพลงพื้นหลังสนุกสนานที่เข้ากับอารมณ์เนื้อหาของคุณ',
      'ใช้การตัดเร็วและมุมกล้องที่มีพลังเพื่อรักษาความสนใจของผู้ชม',
      'รวมคำบรรยายเพื่อการเข้าถึงและการรับชมแบบเงียบ'
    ],
    
    // Challenges Page
    challengesAndPrizes: 'ภารกิจและรางวัล',
    challengesDescription: 'เข้าร่วมภารกิจรายสัปดาห์และติดตามการแจกรางวัลสำหรับแคมเปญ "Beyond the Buffet"',
    weeklyChallenges: 'ภารกิจรายสัปดาห์',
    prizeCalendar: 'ปฏิทินรางวัล',
    adminManager: 'ผู้จัดการแอดมิน',
    comingSoon: 'เร็วๆ นี้',
    unlocksSoon: 'ปลดล็อกเร็วๆ นี้',
    weekChallenges: 'ภารกิจสัปดาห์ที่ {week}',
    primaryChallenge: 'ภารกิจหลัก',
    bonusChallenge: 'ภารกิจโบนัส',
    platform: 'แพลตฟอร์ม',
    hashtags: 'แฮชแท็ก',
    requirements: 'ข้อกำหนด',
    tips: 'เคล็ดลับ',
    judgingCriteria: 'เกณฑ์การตัดสิน',
    rewards: 'รางวัล',
    pastWeeks: 'สัปดาห์ที่ผ่านมา',
    viewSubmissions: 'ดูการส่ง',
    teamCompetitionRules: 'กฎการแข่งขันทีม',
    
    // Tools Descriptions (Thai)
    hungryhubImagesDesc: 'คอลเลกชันภาพร้านอาหาร HungryHub อย่างเป็นทางการ ภาพคุณภาพสูงของพันธมิตรร้านอาหาร การถ่ายภาพอาหาร และประสบการณ์การรับประทานอาหารที่จัดไว้ในสเปรดชีตที่ครอบคลุม',
    hungryhubVideosDesc: 'คอลเลกชันวิดีโอร้านอาหาร HungryHub อย่างเป็นทางการ วิดีโอคุณภาพสูงของพันธมิตรร้านอาหาร การเตรียมอาหาร และประสบการณ์การรับประทานอาหาร',
    hungryhubBrandingDesc: 'แนวทางแบรนด์ HungryHub ที่สมบูรณ์ โลโก้ โทนสี ฟอนต์ และองค์ประกอบอัตลักษณ์ทางภาพเพื่อการนำเสนอแบรนด์ที่สอดคล้องกัน',
    capcutDesc: 'แอปแก้ไขวิดีโอระดับมืออาชีพ พร้อมเทมเพลต เอฟเฟกต์ และฟีเจอร์ที่ใช้งานง่าย เหมาะสำหรับเนื้อหา TikTok และ Instagram',
    inshotDesc: 'โปรแกรมแก้ไขวิดีโอที่เรียบง่ายแต่ทรงพลัง สำหรับสร้างเนื้อหาโซเชียลมีเดียอย่างรวดเร็วพร้อมดนตรี ข้อความ และฟิลเตอร์',
    canvaDesc: 'เครื่องมือออกแบบที่ใช้งานง่าย พร้อมเทมเพลตสำหรับโพสต์โซเชียลมีเดีย สตอรี่ และกราฟิกส่งเสริมการขาย',
    picsartDesc: 'แอปแก้ไขภาพที่ครอบคลุม พร้อมฟิลเตอร์ เอฟเฟกต์ และเครื่องมือสร้างสรรค์สำหรับการถ่ายภาพอาหารที่สวยงาม',
    snapseedDesc: 'แอปแก้ไขภาพระดับมืออาชีพของ Google พร้อมการควบคุมที่แม่นยำสำหรับสี แสง และรายละเอียด',
    lightroomDesc: 'การแก้ไขภาพระดับมืออาชีพพร้อมพรีเซ็ตและเครื่องมือปรับสีขั้นสูง',
    vscoDesc: 'แอปแก้ไขภาพยอดนิยมพร้อมฟิลเตอร์ที่ได้แรงบันดาลใจจากฟิล์มและเครื่องมือแก้ไขระดับมืออาชีพ',
    unfoldDesc: 'เทมเพลตและเลย์เอาต์ Instagram Story ที่มีสไตล์สำหรับการเล่าเรื่องด้วยภาพที่น่าสนใจ',
    hashtagsDesc: 'ค้นคว้าแฮชแท็กที่กำลังเป็นที่นิยมสำหรับ TikTok และ Instagram เพื่อเพิ่มการมองเห็นและการเข้าถึงเนื้อหา',
    socialbladeDesc: 'เครื่องมือวิเคราะห์เพื่อติดตามการเติบโตของผู้ติดตาม อัตราการมีส่วนร่วม และเมตริกการทำงาน',
    mematicDesc: 'เครื่องมือสร้างมีมง่ายๆ สำหรับสร้างเนื้อหาตลกๆ ที่น่าสนใจ เพื่อเพิ่มการมีส่วนร่วมในโพสต์ร้านอาหารของคุณ',
    aiChatbotsDesc: 'ใช้ ChatGPT, Claude หรือผู้ช่วย AI อื่นๆ เพื่อระดมความคิดไอเดียเนื้อหา เขียนแคปชั่น และวางแผนกลยุทธ์โซเชียลมีเดีย',
    googleDocsDesc: 'วางแผนปฏิทินเนื้อหา เขียนแคปชั่นล่วงหน้า และร่วมมือกับสมาชิกในทีมเกี่ยวกับกลยุทธ์เนื้อหา',
    microsoftWordDesc: 'ทางเลือกแทน Google Docs สำหรับการวางแผนเนื้อหาและการเขียนแคปชั่น พร้อมความสามารถใช้งานออฟไลน์และการจัดรูปแบบแบบมืออาชีพ',
    notesAppDesc: 'แอปโน๊ตในตัวของโทรศัพท์ของคุณ สำหรับจดไอเดียเนื้อหาอย่างรวดเร็ว แฮชแท็ก และแรงบันดาลใจเมื่อคุณเดินทาง',
    availableOnDevice: 'พร้อมใช้งานบนอุปกรณ์ของคุณ',
    creatorResources: 'แหล่งข้อมูลสำหรับครีเอเตอร์',
    
    // Home page cards  
    campaignDuration: 'ระยะเวลาแคมเปญ',
    numberOfTeams: 'จำนวนทีม',
    thisWeekChallenge: 'ความท้าทายสัปดาห์นี้',
    challengeDescription: 'แบ่งปันภาพถ่ายหรือวิดีโอสั้นของอาหารร้านอาหารที่คุณชื่นชอบ โดยเน้นสิ่งที่ทำให้มันพิเศษสำหรับคุณ',
    
    // Resources page tips
    videoTips: [
      'เก็บวิดีโอไว้ระหว่าง 15-60 วินาทีเพื่อการมีส่วนร่วมที่เหมาะสม',
      'เพิ่มเพลงหรือเสียงที่กำลังเป็นที่นิยมเพื่อเพิ่มการค้นพบ',
      'รวมคำบรรยายเพื่อการเข้าถึงและการดูแบบไม่มีเสียง',
      'แสดงเนื้อหาเบื้องหลังเช่นการเตรียมอาหาร'
    ],
    pointsExplanation: [
      'คะแนนพื้นฐาน: ทุกโพสต์ที่มีคุณสมบัติจะได้รับคะแนนพื้นฐาน',
      'ตัวคูณแพลตฟอร์ม: TikTok (2x), Instagram Reels (1.5x), Instagram Posts (1x)',
      'โบนัสการมีส่วนร่วม: คะแนนเพิ่มเติมสำหรับการกด Like, Comment, Share และ Save',
      'โบนัสความท้าทาย: คะแนนพิเศษสำหรับการเข้าร่วมความท้าทายรายสัปดาห์',
      'โบนัสบัญชีใหม่: โบนัส 50% สำหรับโพสต์จากบัญชีที่สร้างระหว่างแคมเปญ'
    ],
    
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
    
    // Profile page
    teamInformation: 'ข้อมูลทีม',
    teamLeader: 'หัวหน้าทีม',
    teamMembers: 'สมาชิกทีม',
    teamPosts: 'โพสต์ทีม',
    totalPosts: 'โพสต์ทั้งหมด',
    totalViews: 'ยอดดูทั้งหมด',
    totalPoints: 'คะแนนทั้งหมด',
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
    checkBackSoon: 'กลับมาดูอีกครั้งเร็วๆ นี้สำหรับภารกิจรายสัปดาห์ใหม่ หรือสร้างเนื้อหาที่กำหนดเองโดยใช้ตัวเลือก "สร้างเอง" เมื่อพร้อมใช้งาน',
    departmentalCompetition: 'การแข่งขันแผนก',
    crossDepartmentCollaboration: 'การทำงานร่วมกันข้ามแผนกและการแข่งขันที่เป็นมิตร',
    selectSocialAccountText: 'เลือกบัญชีโซเชียลมีเดียที่คุณจะใช้สำหรับโพสต์นี้ บัญชีแคมเปญได้รับคะแนนโบนัส 1.5 เท่า!',
    teamTrackingLink: 'ลิงก์ติดตามทีม',
    salesAndBookingMonitoring: 'การติดตามยอดขายและการจอง',
    copy: 'คัดลอก',
    visit: 'เยี่ยมชม',
    addToYourPages: 'เพิ่มในหน้าของคุณ',
    trackSalesBookingGMV: 'ติดตามยอดขาย การจอง และ GMV',
    
    // FAQ Section
    frequentlyAskedQuestions: 'คำถามที่พบบ่อย',
    faqDescription: 'รับคำตอบสำหรับคำถามทั่วไปเกี่ยวกับกฎของแคมเปญ การส่งผลงาน และการให้คะแนน',
    faqQuestion1: 'ฉันสามารถโพสต์เนื้อหาสำหรับภารกิจที่จบไปแล้วได้ไหม?',
    faqAnswer1: 'ได้! คุณสามารถส่งเนื้อหาสำหรับภารกิจที่ผ่านมาแล้วใต้หัวข้อ "ภารกิจอื่นๆ" เมื่อส่งโพสต์ อย่างไรก็ตาม การส่งงานเหล่านี้จะไม่นับเข้าสำหรับรางวัลภารกิจปัจจุบัน แต่จะยังคงสนับสนุนคะแนนรวมของทีมตลอดแคมเปญ',
    faqQuestion2: 'แพลตฟอร์มโซเชียลมีเดียใดบ้างที่อนุญาตให้ส่งผลงาน?',
    faqAnswer2: 'ทุกแพลตฟอร์มโซเชียลมีเดียได้รับอนุญาตสำหรับการส่งผลงาน รวมถึง TikTok, Instagram, Lemon8, YouTube, Facebook, Twitter/X และอื่นๆ เพียงใส่ URL โพสต์โดยตรงเมื่อส่งเนื้อหาของคุณ',
    faqQuestion3: 'คะแนนสำหรับโพสต์ของฉันคำนวณอย่างไร?',
    faqAnswer3: 'คะแนนคำนวณจากหลายปัจจัย: ยอดดู การมีส่วนร่วม (ไลค์ คอมเมนต์ แชร์) ตัวคูณประเภทเนื้อหา โบนัสแพลตฟอร์ม และโบนัสบัญชีใหม่ เนื้อหาวิดีโอมักจะได้คะแนนสูงกว่าภาพถ่าย ตรวจสอบกระดานผู้นำสำหรับการแบ่งคะแนนโดยละเอียด',
    faqQuestion4: 'ภารกิจใหม่เปิดเผยเมื่อไหร่ในแต่ละสัปดาห์?',
    faqAnswer4: 'ภารกิจใหม่เปิดเผยทุกวันอังคารเที่ยงคืนตามเวลาไทย และดำเนินการตั้งแต่วันพุธถึงวันพุธ ทำให้คุณมีเวลาวางแผนเนื้อหาก่อนสัปดาห์ภารกิจเริ่มต้นอย่างเป็นทางการ',
    faqQuestion5: 'ฉันสามารถส่งโพสต์หลายโพสต์สำหรับภารกิจเดียวกันได้ไหม?',
    faqAnswer5: 'ได้! คุณสามารถส่งโพสต์หลายโพสต์สำหรับแต่ละภารกิจ การส่งแต่ละครั้งจะได้คะแนนตามประสิทธิภาพของแต่ละโพสต์ ดังนั้นเนื้อหาคุณภาพมากขึ้นหมายถึงโอกาสทำคะแนนให้ทีมมากขึ้น',
    faqQuestion6: 'หากโพสต์ของฉันถูกปฏิเสธ ฉันสามารถส่งใหม่ได้ไหม?',
    faqAnswer6: 'หากโพสต์ของคุณถูกปฏิเสธ คุณจะได้รับข้อเสนอแนะว่าทำไมไม่ตรงตามข้อกำหนดภารกิจ คุณสามารถสร้างและส่งเนื้อหาใหม่ที่แก้ไขตามข้อเสนอแนะได้อย่างแน่นอน ไม่มีขีดจำกัดการส่งใหม่ตราบใดที่ตรงตามแนวทาง',
    faqQuestion7: 'การแข่งขันทีมทำงานอย่างไร มีรางวัลส่วนบุคคลไหม?',
    faqAnswer7: 'แคมเปญมุ่งเน้นการแข่งขันแบบทีมเท่านั้น รางวัลทั้งหมดจะมอบให้ทีมที่ชนะ ไม่ใช่บุคคล โพสต์ของคุณสนับสนุนคะแนนรวมของแผนกทีม ส่งเสริมความร่วมมือและความสำเร็จร่วมกันมากกว่าการแข่งขันแต่ละบุคคล',
    faqQuestion8: 'ฉันต้องใช้บัญชีโซเชียลมีเดียส่วนตัวไหม?',
    faqAnswer8: 'คุณสามารถใช้บัญชีส่วนตัวหรือสร้างบัญชีใหม่เฉพาะสำหรับแคมเปญ บัญชีใหม่จะได้รับตัวคูณคะแนนโบนัสเพื่อช่วยปรับสมดุล ตรวจสอบให้แน่ใจว่าได้เชื่อมโยงบัญชีโซเชียลของคุณในโปรไฟล์เพื่อการระบุที่ถูกต้อง'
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
    <LanguageContext.Provider value={{ language, setLanguage, t, isEnglish: language === 'en' }}>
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