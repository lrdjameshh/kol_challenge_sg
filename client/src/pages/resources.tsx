import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Smartphone, Image, Video, Edit, Sparkles, FileText, MessageSquare } from "lucide-react";

const contentTools = [
  {
    name: "CapCut",
    category: "Video Editing",
    description: "Free mobile video editor with professional templates, effects, and easy-to-use tools perfect for creating engaging social media content.",
    icon: Video,
    type: "mobile",
    features: ["Templates", "Transitions", "Music Library", "Text Effects"],
    link: "https://www.capcut.com/"
  },
  {
    name: "InShot", 
    category: "Video Editing",
    description: "Popular mobile video and photo editor with powerful editing features, filters, and music integration for social media posts.",
    icon: Video,
    type: "mobile", 
    features: ["Video Trimming", "Filters", "Music", "Text Overlays"],
    link: "https://inshot.com/"
  },
  {
    name: "Canva",
    category: "Design",
    description: "Web-based design platform with thousands of templates for social media posts, stories, and graphics. Perfect for creating eye-catching visuals.",
    icon: Image,
    type: "web",
    features: ["Templates", "Stock Photos", "Brand Kit", "Collaboration"],
    link: "https://www.canva.com/"
  },
  {
    name: "Picsart",
    category: "Photo Editing",
    description: "Comprehensive photo editing app with AI-powered tools, filters, and creative effects to enhance your restaurant photos.",
    icon: Image,
    type: "mobile",
    features: ["AI Tools", "Filters", "Background Removal", "Collages"],
    link: "https://picsart.com/"
  },
  {
    name: "Snapseed",
    category: "Photo Editing", 
    description: "Google's professional photo editing app with advanced tools for fine-tuning your food photography and restaurant shots.",
    icon: Image,
    type: "mobile",
    features: ["Professional Tools", "Selective Editing", "HDR", "Healing"],
    link: "https://snapseed.online/"
  },
  {
    name: "Adobe Lightroom Mobile",
    category: "Photo Editing",
    description: "Professional photo editing with presets and advanced color grading tools to make your food photos look magazine-quality.",
    icon: Image,
    type: "mobile",
    features: ["Presets", "Color Grading", "RAW Editing", "Cloud Sync"],
    link: "https://lightroom.adobe.com/"
  },
  {
    name: "VSCO",
    category: "Photo Editing",
    description: "Photo editing app known for its film-inspired filters and aesthetic presets, perfect for creating cohesive Instagram feeds.",
    icon: Image,
    type: "mobile",
    features: ["Film Presets", "Advanced Editing", "Community", "Inspiration"],
    link: "https://vsco.co/"
  },
  {
    name: "Mematic",
    category: "Meme Creation",
    description: "Simple meme generator for creating funny, relatable content that can boost engagement on your restaurant posts.",
    icon: MessageSquare,
    type: "mobile",
    features: ["Meme Templates", "Text Tools", "Quick Creation", "Trending Formats"],
    link: "https://www.mematic.net/"
  },
  {
    name: "AI Chatbots",
    category: "Content Ideas",
    description: "Use ChatGPT, Claude, or other AI assistants to brainstorm content ideas, write captions, and plan your social media strategy.",
    icon: Sparkles,
    type: "web",
    features: ["Idea Generation", "Caption Writing", "Strategy Planning", "Trend Analysis"],
    link: "https://chatgpt.com/"
  },
  {
    name: "Google Docs",
    category: "Planning",
    description: "Plan your content calendar, write captions in advance, and collaborate with team members on content strategies.",
    icon: FileText,
    type: "web",
    features: ["Content Planning", "Collaboration", "Templates", "Version History"],
    link: "https://docs.google.com/"
  },
  {
    name: "Microsoft Word",
    category: "Planning",
    description: "Alternative to Google Docs for content planning and caption writing with offline capabilities and professional formatting.",
    icon: FileText,
    type: "web",
    features: ["Offline Editing", "Professional Templates", "Real-time Collaboration", "Advanced Formatting"],
    link: "https://office.microsoft.com/word"
  },
  {
    name: "Notes App",
    category: "Quick Ideas",
    description: "Your phone's built-in notes app for jotting down quick content ideas, hashtags, and inspiration when you're on the go.",
    icon: Edit,
    type: "mobile",
    features: ["Quick Access", "Voice Notes", "Photo Attachments", "Cross-device Sync"],
    link: null
  }
];

const categoryColors = {
  "Video Editing": "bg-red-100 text-red-800 border-red-200",
  "Photo Editing": "bg-blue-100 text-blue-800 border-blue-200", 
  "Design": "bg-purple-100 text-purple-800 border-purple-200",
  "Meme Creation": "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Content Ideas": "bg-green-100 text-green-800 border-green-200",
  "Planning": "bg-indigo-100 text-indigo-800 border-indigo-200",
  "Quick Ideas": "bg-gray-100 text-gray-800 border-gray-200"
};

export default function Resources() {
  const categories = Array.from(new Set(contentTools.map(tool => tool.category)));

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-hungryhub-dark mb-4">
          📱 Content Creation Resources
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Professional tools and apps to help you create amazing content for your HungryHub posts. 
          From video editing to photo enhancement, these tools will take your content to the next level.
        </p>
      </div>

      {/* Quick Tips Banner */}
      <div className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-bold mb-3">💡 Pro Tips for Better Content</h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-semibold mb-1">📸 Photography</div>
            <div>Use natural lighting, capture multiple angles, and show the dining atmosphere</div>
          </div>
          <div>
            <div className="font-semibold mb-1">🎬 Video</div>
            <div>Keep videos short (15-60s), add trending music, and include captions</div>
          </div>
          <div>
            <div className="font-semibold mb-1">✍️ Captions</div>
            <div>Tell a story, ask questions, and include relevant hashtags</div>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="space-y-8">
        {categories.map(category => (
          <div key={category}>
            <h2 className="text-2xl font-bold text-hungryhub-dark mb-4 flex items-center gap-2">
              {category === "Video Editing" && "🎬"}
              {category === "Photo Editing" && "📸"} 
              {category === "Design" && "🎨"}
              {category === "Meme Creation" && "😄"}
              {category === "Content Ideas" && "💡"}
              {category === "Planning" && "📋"}
              {category === "Quick Ideas" && "⚡"}
              {category}
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contentTools
                .filter(tool => tool.category === category)
                .map((tool, index) => {
                  const IconComponent = tool.icon;
                  return (
                    <Card key={index} className="hover:shadow-lg transition-all duration-300 border-2 hover:border-hungryhub-red">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-hungryhub-red/10 rounded-lg">
                              <IconComponent className="w-6 h-6 text-hungryhub-red" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{tool.name}</CardTitle>
                              <Badge className={`text-xs ${categoryColors[tool.category as keyof typeof categoryColors]}`}>
                                {tool.type === "mobile" ? "📱 Mobile" : "💻 Web"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <CardDescription className="text-sm leading-relaxed">
                          {tool.description}
                        </CardDescription>
                        
                        <div className="space-y-2">
                          <div className="text-sm font-semibold text-hungryhub-dark">Key Features:</div>
                          <div className="flex flex-wrap gap-1">
                            {tool.features.map((feature, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        {tool.link && (
                          <Button 
                            asChild 
                            className="w-full bg-hungryhub-red hover:bg-red-700"
                          >
                            <a href={tool.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                              <ExternalLink className="w-4 h-4" />
                              Visit {tool.name}
                            </a>
                          </Button>
                        )}
                        
                        {!tool.link && (
                          <div className="text-center text-sm text-gray-500 py-2">
                            Available on your device
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {/* Getting Started Section */}
      <div className="mt-12 bg-gray-50 p-8 rounded-xl">
        <h2 className="text-2xl font-bold text-hungryhub-dark mb-4 text-center">
          🚀 Getting Started
        </h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div>
            <h3 className="font-semibold mb-2">For Beginners:</h3>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>• Start with your phone's camera and Notes app</li>
              <li>• Try Canva for simple graphics and templates</li>
              <li>• Use CapCut for basic video editing</li>
              <li>• Practice with one tool at a time</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">For Advanced Users:</h3>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>• Combine multiple tools for professional content</li>
              <li>• Use Adobe Lightroom for photo consistency</li>
              <li>• Plan content calendars in Google Docs</li>
              <li>• Experiment with AI for creative ideas</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}