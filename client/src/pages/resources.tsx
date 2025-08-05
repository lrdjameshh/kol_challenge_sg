import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink, Smartphone, Image, Video, Edit, Sparkles, FileText, MessageSquare, Monitor, Camera, Palette, FolderOpen, Mic, Users } from "lucide-react";

const creationTools = [
  {
    name: "Hungry Hub Restaurant Images",
    category: "Brand Assets", 
    description: "Official HungryHub restaurant photos collection. High-quality images of restaurant partners, food photography, and dining experiences organized in a comprehensive spreadsheet.",
    icon: FolderOpen,
    platform: "Google Sheets",
    bestFor: ["Restaurant Photos", "Food Photography", "Marketing Assets", "Brand Content"],
    link: "https://docs.google.com/spreadsheets/d/1qYfcCwEjHLi4_mAOeNaQaAoXr95yK_1e9GooHYu66zY/edit?gid=0#gid=0"
  },
  {
    name: "Hungry Hub Restaurant Videos",
    category: "Brand Assets",
    description: "Official HungryHub restaurant videos collection. High-quality video assets of restaurant partners, food preparation, and dining experiences.",
    icon: Video,
    platform: "Google Drive", 
    bestFor: ["Restaurant Videos", "Food Preparation", "Marketing Videos", "Brand Content"],
    link: "https://drive.google.com/drive/u/0/folders/1RL7-Pa-_fTLRVFuAKSnvvu6mwnbmwcpm"
  },
  {
    name: "Hungry Hub Branding",
    category: "Brand Assets", 
    description: "Complete HungryHub brand guidelines, logos, color palettes, fonts, and visual identity elements for consistent brand representation.",
    icon: Palette,
    platform: "Google Drive",
    bestFor: ["Brand Guidelines", "Logos", "Color Schemes", "Brand Consistency"],
    link: "https://drive.google.com/drive/u/0/folders/1-bA3IFFSy1YFmyYi2dguVziKM9jNCvEQ"
  },
  {
    name: "CapCut",
    category: "Video Editing",
    description: "Professional video editing app with templates, effects, and easy-to-use features perfect for TikTok and Instagram content.",
    icon: Video,
    platform: "Mobile/Desktop",
    bestFor: ["Video content", "transitions", "effects"],
    link: "https://www.capcut.com/"
  },
  {
    name: "InShot", 
    category: "Video Editing",
    description: "Simple yet powerful video editor for quick social media content creation with music, text, and filters.",
    icon: Video,
    platform: "Mobile", 
    bestFor: ["Quick video edits", "Instagram Stories"],
    link: "https://inshot.com/"
  },
  {
    name: "Canva",
    category: "Graphic Design",
    description: "User-friendly design tool with templates for social media posts, stories, and promotional graphics.",
    icon: Image,
    platform: "Web/Mobile",
    bestFor: ["Graphics", "templates", "social media posts"],
    link: "https://www.canva.com/"
  },
  {
    name: "Picsart",
    category: "Photo Editing",
    description: "Comprehensive photo editing app with filters, effects, and creative tools for stunning food photography.",
    icon: Camera,
    platform: "Mobile/Desktop",
    bestFor: ["AI Tools", "Filters", "Background Removal", "Collages"],
    link: "https://picsart.com/"
  },

  {
    name: "Adobe Lightroom Mobile",
    category: "Photo Editing",
    description: "Professional-grade photo editing with presets and advanced color grading tools.",
    icon: Camera,
    platform: "Mobile/Desktop",
    bestFor: ["Presets", "Color Grading", "RAW Editing", "Cloud Sync"],
    link: "https://lightroom.adobe.com/"
  },
  {
    name: "VSCO",
    category: "Photo Editing",
    description: "Photo editing app known for its film-inspired filters and aesthetic presets, perfect for creating cohesive Instagram feeds.",
    icon: Camera,
    platform: "Mobile",
    bestFor: ["Film Presets", "Advanced Editing", "Community", "Inspiration"],
    link: "https://vsco.co/"
  },
  {
    name: "Mematic",
    category: "Content Creation",
    description: "Simple meme generator for creating funny, relatable content that can boost engagement on your restaurant posts.",
    icon: MessageSquare,
    platform: "Mobile",
    bestFor: ["Meme Templates", "Text Tools", "Quick Creation", "Trending Formats"],
    link: "https://www.mematic.net/"
  },
  {
    name: "AI Chatbots",
    category: "Content Ideas",
    description: "Use ChatGPT, Claude, or other AI assistants to brainstorm content ideas, write captions, and plan your social media strategy.",
    icon: Sparkles,
    platform: "Web",
    bestFor: ["Idea Generation", "Caption Writing", "Strategy Planning", "Trend Analysis"],
    link: "https://chatgpt.com/"
  },
  {
    name: "Google Docs",
    category: "Planning",
    description: "Plan your content calendar, write captions in advance, and collaborate with team members on content strategies.",
    icon: FileText,
    platform: "Web",
    bestFor: ["Content Planning", "Collaboration", "Templates", "Version History"],
    link: "https://docs.google.com/"
  },
  {
    name: "Microsoft Word",
    category: "Planning",
    description: "Alternative to Google Docs for content planning and caption writing with offline capabilities and professional formatting.",
    icon: FileText,
    platform: "Web",
    bestFor: ["Offline Editing", "Professional Templates", "Real-time Collaboration", "Advanced Formatting"],
    link: "https://office.microsoft.com/word"
  },
  {
    name: "Notes App",
    category: "Quick Ideas",
    description: "Your phone's built-in notes app for jotting down quick content ideas, hashtags, and inspiration when you're on the go.",
    icon: Edit,
    platform: "Mobile",
    bestFor: ["Quick Access", "Voice Notes", "Photo Attachments", "Cross-device Sync"],
    link: null
  },
  {
    name: "ElevenLabs",
    category: "Audio & Voice",
    description: "AI voice generation and cloning platform for creating professional voiceovers, narrations, and audio content for your videos.",
    icon: Mic,
    platform: "Web",
    bestFor: ["AI Voice Generation", "Voice Cloning", "Multilingual Support", "Professional Audio"],
    link: "https://elevenlabs.io/"
  },
  {
    name: "Creatify.ai",
    category: "Video Creation",
    description: "AI-powered video creation platform that transforms text into engaging video content with automated editing and effects.",
    icon: Video,
    platform: "Web",
    bestFor: ["AI Video Generation", "Text-to-Video", "Automated Editing", "Content Scaling"],
    link: "https://creatify.ai/"
  }
];

// bestPractices and campaignGuidelines will be defined inside the component

export default function Resources() {
  const { t, isEnglish } = useLanguage();

  const totalTools = creationTools.filter(tool => tool.link).length;
  const creationToolsWithShortcuts = creationTools.filter(tool => tool.link);
  const totalToolsIncludingShortcuts = creationToolsWithShortcuts.length;

  // Define bestPractices inside component to access translation functions
  const bestPractices = [
    {
      title: isEnglish ? "What can I post?" : "ฉันสามารถโพสต์อะไรได้บ้าง?",
      icon: MessageSquare,
      tips: [
        isEnglish ? "Post anything related to HungryHub - from showcasing how great it is to work here to sharing your dining experiences" : "โพสต์ทุกอย่างที่เกี่ยวข้องกับ HungryHub - ตั้งแต่การแสดงให้เห็นว่าการทำงานที่นี่ดีแค่ไหนไปจนถึงการแบ่งปันประสบการณ์การรับประทานอาหารของคุณ",
        isEnglish ? "Share behind-the-scenes content: office culture, team meetings, workspace tours, or day-in-the-life content" : "แบ่งปันเนื้อหาเบื้องหลัง: วัฒนธรรมสำนักงาน การประชุมทีม ทัวร์พื้นที่ทำงาน หรือเนื้อหาชีวิตประจำวัน",
        isEnglish ? "Repost and share existing HungryHub content with your personal touch and commentary" : "รีโพสต์และแบ่งปันเนื้อหา HungryHub ที่มีอยู่พร้อมกับการสัมผัสและความคิดเห็นส่วนตัวของคุณ",
        isEnglish ? "Create memes, funny content, or creative interpretations related to food, dining, or HungryHub" : "สร้างมีม เนื้อหาตลก หรือการตีความเชิงสร้างสรรค์ที่เกี่ยวข้องกับอาหาร การรับประทานอาหาร หรือ HungryHub",
        isEnglish ? "We want to see your creativity! There are no strict limits - just keep it professional and positive" : "เราต้องการเห็นความคิดสร้างสรรค์ของคุณ! ไม่มีข้อจำกัดที่เข้มงวด - เพียงรักษาความเป็นมืออาชีพและเป็นบวก"
      ]
    },
    {
      title: isEnglish ? "How to Participate" : "วิธีการเข้าร่วม",
      icon: Sparkles,
      tips: [
        isEnglish ? "You can participate in official weekly challenges for structured content creation" : "คุณสามารถเข้าร่วมในความท้าทายรายสัปดาห์อย่างเป็นทางการสำหรับการสร้างเนื้อหาที่มีโครงสร้าง",
        isEnglish ? "Create your own custom challenges and content ideas - innovation is encouraged!" : "สร้างความท้าทายและไอเดียเนื้อหาที่กำหนดเองของคุณ - นวัตกรรมได้รับการส่งเสริม!",
        isEnglish ? "Submit both challenge entries and freestyle content through the submission portal" : "ส่งทั้งรายการความท้าทายและเนื้อหาแบบฟรีสไตล์ผ่านพอร์ทัลการส่ง",
        isEnglish ? "Mix and match: complete official challenges while also sharing your own creative content" : "ผสมผสานและจับคู่: ทำความท้าทายอย่างเป็นทางการให้เสร็จในขณะที่แบ่งปันเนื้อหาสร้างสรรค์ของคุณเอง",
        isEnglish ? "All content contributes to your team's points - whether it's a challenge or your own idea!" : "เนื้อหาทั้งหมดมีส่วนช่วยให้ทีมของคุณได้คะแนน - ไม่ว่าจะเป็นความท้าทายหรือไอเดียของคุณเอง!"
      ]
    },
    {
      title: isEnglish ? "Photography Tips" : "เคล็ดลับการถ่ายภาพ",
      icon: Camera,
      tips: [
        isEnglish ? "Use natural lighting whenever possible - avoid harsh fluorescent or dim lighting" : "ใช้แสงธรรมชาติเมื่อใดก็ตามที่เป็นไปได้ - หลีกเลี่ยงแสงฟลูออเรสเซนต์ที่รุนแรงหรือแสงสลัว",
        isEnglish ? "Capture multiple angles and perspectives of dishes and dining experiences" : "จับภาพมุมและมุมมองที่หลากหลายของอาหารและประสบการณ์การรับประทานอาหาร",
        isEnglish ? "Show the restaurant atmosphere, not just the food" : "แสดงบรรยากาศร้านอาหาร ไม่ใช่แค่อาหาร",
        isEnglish ? "Include people enjoying their meals for authentic social moments" : "รวมผู้คนที่เพลิดเพลินกับอาหารสำหรับช่วงเวลาทางสังคมที่แท้จริง",
        isEnglish ? "Take photos during golden hour (just after sunrise or before sunset) for warm, appealing light" : "ถ่ายภาพในช่วงโกลเดนอาวร์ (หลังพระอาทิตย์ขึ้นหรือก่อนพระอาทิตย์ตก) เพื่อแสงที่อบอุ่นและน่าดึงดูด"
      ]
    },
    {
      title: isEnglish ? "Video Content" : "เนื้อหาวิดีโอ",
      icon: Video,
      tips: [
        isEnglish ? "Keep videos under 60 seconds for maximum engagement on most platforms" : "ให้วิดีโอสั้นกว่า 60 วินาทีเพื่อการมีส่วนร่วมสูงสุดในแพลตฟอร์มส่วนใหญ่",
        isEnglish ? "Show the cooking process, not just the final dish" : "แสดงกระบวนการทำอาหาร ไม่ใช่แค่จานสุดท้าย",
        isEnglish ? "Add upbeat background music that matches your content mood" : "เพิ่มเพลงพื้นหลังสนุกสนานที่เข้ากับอารมณ์เนื้อหาของคุณ",
        isEnglish ? "Use quick cuts and dynamic angles to maintain viewer interest" : "ใช้การตัดเร็วและมุมกล้องที่มีพลังเพื่อรักษาความสนใจของผู้ชม",
        isEnglish ? "Include captions for accessibility and silent viewing" : "รวมคำบรรยายเพื่อการเข้าถึงและการรับชมแบบเงียบ",
        isEnglish ? "Use smooth transitions and stable camera movements" : "ใช้การเปลี่ยนผ่านที่ลื่นไหลและการเคลื่อนไหวกล้องที่มั่นคง"
      ]
    },
    {
      title: isEnglish ? "Content Strategy" : "กลยุทธ์เนื้อหา",
      icon: Sparkles,
      tips: [
        isEnglish ? "Tell a story with your content - what makes this experience special?" : "เล่าเรื่องราวด้วยเนื้อหาของคุณ - อะไรทำให้ประสบการณ์นี้พิเศษ?",
        isEnglish ? "Ask questions in captions to encourage engagement" : "ถามคำถามในแคปชั่นเพื่อส่งเสริมการมีส่วนร่วม",
        isEnglish ? "Use relevant hashtags but don't overdo it (5-10 hashtags max)" : "ใช้แฮชแท็กที่เกี่ยวข้อง แต่อย่าทำมากเกินไป (แฮชแท็กสูงสุด 5-10 ตัว)",
        isEnglish ? "Post consistently to build audience expectations" : "โพสต์อย่างสม่ำเสมอเพื่อสร้างความคาดหวังของผู้ชม",
        isEnglish ? "Engage with comments and other creators in your niche" : "มีส่วนร่วมกับความคิดเห็นและครีเอเตอร์อื่นๆ ในช่องทางของคุณ"
      ]
    }
  ];

  // Define campaignGuidelines inside component to access translation functions
  const campaignGuidelines = [
    {
      title: isEnglish ? "📊 HungryHub Points System" : "📊 ระบบคะแนน HungryHub",
    content: isEnglish ? [
      "🎥 Video Content: +100 base points | Per view: ×1 point | Per engagement: ×1.5 points",
      "✍️ Blog Articles: +1000 base points (min 300 words, 50% penalty if under) | Per view: ×4 | Per engagement: ×6",
      "📸 Photo Posts: +50 base points | Per engagement: ×3 points",
      "⚡️ Short-Form Content: Review/Tweet/LinkedIn: +50 points | LinkedIn engagement: ×2 | Add photo: +100 bonus",
      "🚀 New Account Bonus: 1.5× multiplier on all points for new social media accounts created for campaign",
      "💰 Affiliate Booking: +1500 points per booking | Per ฿1 spent (GMV): ×3 points"
    ] : [
      "🎥 เนื้อหาวิดีโอ: +100 คะแนนพื้นฐาน | ต่อการดู: ×1 คะแนน | ต่อการมีส่วนร่วม: ×1.5 คะแนน",
      "✍️ บทความบล็อก: +1000 คะแนนพื้นฐาน (ขั้นต่ำ 300 คำ, ปรับลด 50% หากต่ำกว่า) | ต่อการดู: ×4 | ต่อการมีส่วนร่วม: ×6",
      "📸 โพสต์ภาพ: +50 คะแนนพื้นฐาน | ต่อการมีส่วนร่วม: ×3 คะแนน",
      "⚡️ เนื้อหาแบบสั้น: รีวิว/ทวีต/LinkedIn: +50 คะแนน | การมีส่วนร่วม LinkedIn: ×2 | เพิ่มภาพ: +100 โบนัส",
      "🚀 โบนัสบัญชีใหม่: ตัวคูณ 1.5× สำหรับทุกคะแนนสำหรับบัญชีโซเชียลมีเดียใหม่ที่สร้างสำหรับแคมเปญ",
      "💰 การจองพันธมิตร: +1500 คะแนนต่อการจอง | ต่อ ฿1 ที่ใช้ (GMV): ×3 คะแนน"
    ]
  },
  {
    title: isEnglish ? "HungryHub Brand Guidelines" : "แนวทาง HungryHub",
    content: [
      isEnglish ? "Always mention HungryHub when showcasing restaurant experiences" : "ระบุ HungryHub เสมอเมื่อนำเสนอประสบการณ์ร้านอาหาร",
      isEnglish ? "Use our brand colors: Red (#E53E3E) and Beige (#F7FAFC) when creating graphics" : "ใช้สีของแบรนด์เรา: แดง (#E53E3E) และเบจ (#F7FAFC) เมื่อสร้างกราฟิก",
      isEnglish ? "Include the HungryHub logo when appropriate and ensure it's clearly visible" : "รวมโลโก้ HungryHub เมื่อเหมาะสมและให้แน่ใจว่ามองเห็นได้ชัดเจน",
      isEnglish ? "Maintain a positive, enthusiastic tone that reflects our brand personality" : "รักษาน้ำเสียงที่เป็นบวกและกระตือรือร้นที่สะท้อนบุคลิกภาพของแบรนด์เรา"
    ]
  },
  {
    title: isEnglish ? "Content Requirements" : "ข้อกำหนดเนื้อหา",
    content: [
      isEnglish ? "All posts must feature genuine HungryHub restaurant experiences" : "โพสต์ทั้งหมดต้องแสดงประสบการณ์ร้านอาหาร HungryHub ที่แท้จริง",
      isEnglish ? "Include location tags and restaurant names when posting" : "รวมแท็กสถานที่และชื่อร้านอาหารเมื่อโพสต์",
      isEnglish ? "Ensure content is appropriate for all audiences" : "ให้แน่ใจว่าเนื้อหาเหมาะสมสำหรับผู้ชมทุกคน",
      isEnglish ? "Get permission before filming staff or other diners" : "ขออนุญาตก่อนถ่ายทำพนักงานหรือผู้รับประทานอาหารคนอื่น",
      isEnglish ? "Follow platform-specific guidelines for each social media channel" : "ปฏิบัติตามแนวทางเฉพาะแพลตฟอร์มสำหรับช่องทางโซเชียลมีเดียแต่ละช่อง"
    ]
  },
  {
    title: isEnglish ? "Team Competition Rules" : "กฎการแข่งขันทีม",
    content: [
      isEnglish ? "Submit content through the HungryHub staff portal for point tracking" : "ส่งเนื้อหาผ่านพอร์ทัลพนักงาน HungryHub เพื่อติดตามคะแนน",
      isEnglish ? "Team points are awarded based on engagement, creativity, and adherence to guidelines" : "คะแนนทีมจะได้รับจากการมีส่วนร่วม ความคิดสร้างสรรค์ และการปฏิบัติตามแนวทาง",
      isEnglish ? "Individual contributions count toward your team's overall score" : "การมีส่วนร่วมของแต่ละบุคคลนับรวมในคะแนนรวมของทีมคุณ",
      isEnglish ? "Points calculated using: Base Points + (Views × Multiplier) + (Engagements × Multiplier)" : "คำนวณคะแนนโดยใช้: คะแนนพื้นฐาน + (ยอดดู × ตัวคูณ) + (การมีส่วนร่วม × ตัวคูณ)",
      isEnglish ? "Campaign runs from August 1 - September 15, 2025" : "แคมเปญดำเนินการตั้งแต่ 1 สิงหาคม - 15 กันยายน 2025"
    ]
  }
  ];

  // Function to get translated tool descriptions
  const getToolDescription = (toolName: string) => {
    switch (toolName) {
      case "Hungry Hub Restaurant Images":
        return t('hungryhubImagesDesc');
      case "Hungry Hub Restaurant Videos":
        return t('hungryhubVideosDesc');
      case "Hungry Hub Branding":
        return t('hungryhubBrandingDesc');
      case "CapCut":
        return t('capcutDesc');
      case "InShot":
        return t('inshotDesc');
      case "Canva":
        return t('canvaDesc');
      case "Picsart":
        return t('picsartDesc');
      case "Snapseed":
        return t('snapseedDesc');
      case "Adobe Lightroom Mobile":
        return t('lightroomDesc');
      case "VSCO":
        return t('vscoDesc');
      case "Unfold":
        return t('unfoldDesc');
      case "Hashtag Research":
        return t('hashtagsDesc');
      case "Social Blade":
        return t('socialbladeDesc');
      case "Mematic":
        return t('mematicDesc');
      case "AI Chatbots":
        return t('aiChatbotsDesc');
      case "Google Docs":
        return t('googleDocsDesc');
      case "Microsoft Word":
        return t('microsoftWordDesc');
      case "Notes App":
        return t('notesAppDesc');
      default:
        return toolName; // fallback to tool name
    }
  };
  return (
    <div className="animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
          {t('creatorResources')}
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {t('resourcesTitle')}
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          {t('resourcesDescription')}
        </p>
      </div>

      {/* Tabbed Interface */}
      <Tabs defaultValue="tools" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="tools" className="text-base font-medium">{t('creationTools')}</TabsTrigger>
          <TabsTrigger value="tips" className="text-base font-medium">{t('tipsAndBestPractices')}</TabsTrigger>
          <TabsTrigger value="guidelines" className="text-base font-medium">{t('campaignGuidelines')}</TabsTrigger>
        </TabsList>

        {/* Creation Tools Tab */}
        <TabsContent value="tools" className="space-y-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creationTools.map((tool, index) => {
              const IconComponent = tool.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-all duration-300 border border-gray-200">
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <IconComponent className="w-5 h-5 text-gray-700" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold">{tool.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {tool.category}
                          </Badge>
                          <Badge 
                            className={`text-xs ${
                              tool.platform.includes('Mobile') ? 'bg-green-100 text-green-800' : 
                              'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {tool.platform.includes('Mobile') ? '📱 Mobile' : '💻 Web'}{tool.platform.includes('/') ? '/Desktop' : ''}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <CardDescription className="text-sm leading-relaxed text-gray-600">
                      {getToolDescription(tool.name)}
                    </CardDescription>
                    
                    <div>
                      <div className="text-sm font-semibold text-gray-900 mb-2">{t('bestFor')}:</div>
                      <div className="text-sm text-gray-600">
                        {tool.bestFor.join(', ')}
                      </div>
                    </div>
                    
                    {tool.link ? (
                      <Button 
                        asChild 
                        variant="outline"
                        className="w-full border-gray-300 hover:bg-gray-50"
                      >
                        <a href={tool.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <ExternalLink className="w-4 h-4" />
{t('visitWebsite')}
                        </a>
                      </Button>
                    ) : (
                      <div className="text-center text-sm text-gray-500 py-2 border border-gray-200 rounded">
                        {t('availableOnDevice')}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tips & Best Practices Tab */}
        <TabsContent value="tips" className="space-y-8">
          <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6">
            {bestPractices.map((section, index) => {
              const IconComponent = section.icon;
              return (
                <Card key={index} className="border border-gray-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-hungryhub-red/10 rounded-lg">
                        <IconComponent className="w-5 h-5 text-hungryhub-red" />
                      </div>
                      <CardTitle className="text-lg font-semibold">
                        {section.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {section.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-hungryhub-red font-bold">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          {/* New sections: What can I post? and How to Participate */}
          <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <Card className="border border-gray-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-hungryhub-red/10 rounded-lg">
                    <Camera className="w-5 h-5 text-hungryhub-red" />
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    {t('whatCanIPost')}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {(isEnglish ? [
                    "Restaurant reviews and dining experiences",
                    "Behind-the-scenes content of your HungryHub meals",
                    "Food photography and styling tutorials",
                    "Team dining activities and celebrations",
                    "Personal food stories and recommendations",
                    "Creative content that showcases your personality alongside HungryHub"
                  ] : [
                    "รีวิวร้านอาหารและประสบการณ์การรับประทานอาหาร",
                    "เนื้อหาเบื้องหลังของมื้ออาหาร HungryHub ของคุณ",
                    "การถ่ายภาพอาหารและการจัดแต่งตัวอย่าง",
                    "กิจกรรมการรับประทานอาหารของทีมและการเฉลิมฉลอง",
                    "เรื่องราวอาหารส่วนตัวและคำแนะนำ",
                    "เนื้อหาสร้างสรรค์ที่แสดงบุคลิกภาพของคุณร้วมกับ HungryHub"
                  ]).map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-hungryhub-red font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            
            <Card className="border border-gray-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-hungryhub-red/10 rounded-lg">
                    <Users className="w-5 h-5 text-hungryhub-red" />
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    {t('howToParticipate')}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {(isEnglish ? [
                    "Join weekly challenges for structured content ideas",
                    "Create your own custom content anytime",
                    "Use both approaches - challenges AND freestyle posts",
                    "Submit through our portal to earn team points",
                    "Follow campaign guidelines for maximum impact",
                    "Collaborate with your team for bonus opportunities"
                  ] : [
                    "เข้าร่วมภารกิจรายสัปดาห์สำหรับไอเดียเนื้อหาที่มีโครงสร้าง",
                    "สร้างเนื้อหาที่กำหนดเองได้ตลอดเวลา",
                    "ใช้ทั้งสองวิธี - ภารกิจ และ โพสต์แบบอิสระ",
                    "ส่งผ่านพอร์ทัลของเราเพื่อรับคะแนนทีม",
                    "ปฏิบัติตามแนวทางแคมเปญเพื่อผลกระทบสูงสุด",
                    "ทำงานร่วมกับทีมของคุณสำหรับโอกาสโบนัส"
                  ]).map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-hungryhub-red font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Campaign Guidelines Tab */}
        <TabsContent value="guidelines" className="space-y-6">
          {campaignGuidelines.map((section, index) => (
            <Card key={index} className="border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {section.content.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-hungryhub-red font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}