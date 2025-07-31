import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink, Smartphone, Image, Video, Edit, Sparkles, FileText, MessageSquare, Monitor, Camera, Palette, FolderOpen } from "lucide-react";

const creationTools = [
  {
    name: "Hungry Hub Restaurant Images & Videos",
    category: "Brand Assets",
    description: "Official HungryHub restaurant photos and videos collection. High-quality assets of restaurant partners, food photography, and dining experiences.",
    icon: FolderOpen,
    platform: "Google Drive",
    bestFor: ["Restaurant Photos", "Food Photography", "Marketing Assets", "Brand Content"],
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
    name: "Snapseed",
    category: "Photo Editing", 
    description: "Google's professional photo editing app with precise controls for color, exposure, and details.",
    icon: Camera,
    platform: "Mobile",
    bestFor: ["Professional Tools", "Selective Editing", "HDR", "Healing"],
    link: "https://snapseed.online/"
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
  }
];

const bestPractices = [
  {
    title: "Photography Tips",
    icon: Camera,
    tips: [
      "Use natural lighting whenever possible - avoid harsh fluorescent or dim lighting",
      "Capture multiple angles and perspectives of dishes and dining experiences",
      "Show the restaurant atmosphere, not just the food",
      "Include people enjoying their meals for authentic social moments",
      "Take photos during golden hour (just after sunrise or before sunset) for warm, appealing light"
    ]
  },
  {
    title: "Video Content",
    icon: Video,
    tips: [
      "Keep videos between 15-60 seconds for optimal engagement",
      "Add trending music or sounds to increase discoverability",
      "Include captions for accessibility and silent viewing",
      "Show behind-the-scenes content like food preparation",
      "Use smooth transitions and stable camera movements"
    ]
  },
  {
    title: "Content Strategy",
    icon: Sparkles,
    tips: [
      "Tell a story with your content - what makes this experience special?",
      "Ask questions in captions to encourage engagement",
      "Use relevant hashtags but don't overdo it (5-10 hashtags max)",
      "Post consistently to build audience expectations",
      "Engage with comments and other creators in your niche"
    ]
  }
];

const campaignGuidelines = [
  {
    title: "📊 HungryHub Points System",
    content: [
      "🎥 Video Content: +100 base points | Per view: ×1 point | Per engagement: ×1.5 points",
      "✍️ Blog Articles: +1000 base points (min 300 words, 50% penalty if under) | Per view: ×4 | Per engagement: ×6",
      "📸 Photo Posts: +50 base points | Per engagement: ×3 points",
      "⚡️ Short-Form Content: Review/Tweet/LinkedIn: +50 points | LinkedIn engagement: ×2 | Add photo: +100 bonus",
      "🚀 New Account Bonus: 1.5× multiplier on all points for new social media accounts created for campaign",
      "💰 Affiliate Booking: +1500 points per booking | Per ฿1 spent (GMV): ×3 points"
    ]
  },
  {
    title: "HungryHub Brand Guidelines",
    content: [
      "Always mention HungryHub when showcasing restaurant experiences",
      "Use our brand colors: Red (#E53E3E) and Beige (#F7FAFC) when creating graphics",
      "Include the HungryHub logo when appropriate and ensure it's clearly visible",
      "Maintain a positive, enthusiastic tone that reflects our brand personality"
    ]
  },
  {
    title: "Content Requirements",
    content: [
      "All posts must feature genuine HungryHub restaurant experiences",
      "Include location tags and restaurant names when posting",
      "Ensure content is appropriate for all audiences",
      "Get permission before filming staff or other diners",
      "Follow platform-specific guidelines for each social media channel"
    ]
  },
  {
    title: "Team Competition Rules",
    content: [
      "Submit content through the HungryHub staff portal for point tracking",
      "Team points are awarded based on engagement, creativity, and adherence to guidelines",
      "Individual contributions count toward your team's overall score",
      "Points calculated using: Base Points + (Views × Multiplier) + (Engagements × Multiplier)",
      "Campaign runs from August 1 - September 15, 2025"
    ]
  }
];

export default function Resources() {
  const { t } = useLanguage();
  
  // Function to get translated tool descriptions
  const getToolDescription = (toolName: string) => {
    switch (toolName) {
      case "Hungry Hub Restaurant Images & Videos":
        return t('hungryhubAssetsDesc');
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
        return tool.description; // fallback to original description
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
                        {t(section.title === 'Photography Tips' ? 'photographyTips' : 
                           section.title === 'Video Content' ? 'videoContent' : 'contentStrategy')}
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
        </TabsContent>

        {/* Campaign Guidelines Tab */}
        <TabsContent value="guidelines" className="space-y-6">
          {campaignGuidelines.map((section, index) => (
            <Card key={index} className="border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  {t(section.title === 'HungryHub Points System' ? 'hungryhubPointsSystem' :
                     section.title === 'HungryHub Brand Guidelines' ? 'hungryhubBrandGuidelines' :
                     section.title === 'Content Requirements' ? 'contentRequirements' :
                     section.title === 'Team Competition Rules' ? 'teamCompetitionRules' :
                     section.title === 'Social Media Best Practices' ? 'socialMediaBestPractices' :
                     'engagementTips')}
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