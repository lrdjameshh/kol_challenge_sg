import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Resources() {
  const examplePosts = [
    {
      title: "🥘 Buffet Reaction",
      description: "Show genuine reactions to different dishes at partner buffets",
      views: "45K",
      earnings: "200",
      image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
    },
    {
      title: "📱 Booking Tips",
      description: "Demonstrate easy booking process and app features",
      views: "32K",
      earnings: "150",
      image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
    },
    {
      title: "💎 Hidden Gem",
      description: "Share unique restaurants and special experiences",
      views: "28K",
      earnings: "175",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
    }
  ];

  const brandAssets = [
    {
      title: "Logo Pack",
      description: "PNG, SVG, White versions",
      icon: "🏷️"
    },
    {
      title: "Brand Guidelines",
      description: "Colors, fonts, usage rules",
      icon: "🎨"
    },
    {
      title: "Social Templates",
      description: "Instagram Story, TikTok frames",
      icon: "📐"
    }
  ];

  const creationTips = [
    {
      title: "📱 Mobile-First Content",
      description: "Always shoot vertical (9:16) for TikTok and Instagram Stories"
    },
    {
      title: "🎵 Trending Audio",
      description: "Use trending sounds to boost visibility and engagement"
    },
    {
      title: "✨ Authenticity Wins",
      description: "Share genuine experiences - audiences connect with real emotions"
    },
    {
      title: "⏰ Perfect Timing",
      description: "Post during lunch (12-2pm) or dinner (6-8pm) for maximum engagement"
    }
  ];

  const trendingSounds = [
    {
      title: "Yummy Food Dance",
      description: "Perfect for buffet reactions",
      uses: "2.1M"
    },
    {
      title: "Food Review Beat",
      description: "Great for restaurant reviews",
      uses: "1.8M"
    },
    {
      title: "Hidden Gem Reveal",
      description: "Ideal for discovery posts",
      uses: "1.5M"
    }
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-hungryhub-dark mb-2">📚 Resources & Inspiration</h2>
        <p className="text-gray-600">Everything you need to create amazing content</p>
      </div>

      {/* Example Posts */}
      <Card className="shadow-lg mb-8">
        <CardHeader>
          <CardTitle>🎬 Example Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {examplePosts.map((post, index) => (
              <div key={index} className="bg-hungryhub-beige rounded-lg p-4">
                <div className="aspect-square bg-gray-200 rounded-lg mb-3 overflow-hidden">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-semibold mb-2">{post.title}</h4>
                <p className="text-sm text-gray-600 mb-3">{post.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-hungryhub-red font-semibold">{post.views} views</span>
                  <span className="text-sm text-green-600">฿{post.earnings} earned</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assets & Tools */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>🎨 Brand Assets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {brandAssets.map((asset, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-hungryhub-beige rounded-lg">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{asset.icon}</span>
                    <div>
                      <p className="font-semibold">{asset.title}</p>
                      <p className="text-sm text-gray-600">{asset.description}</p>
                    </div>
                  </div>
                  <Button className="bg-hungryhub-red text-white hover:bg-red-700">
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>💡 Creation Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {creationTips.map((tip, index) => (
                <div key={index} className="p-4 bg-hungryhub-beige rounded-lg">
                  <h4 className="font-semibold mb-2">{tip.title}</h4>
                  <p className="text-sm text-gray-600">{tip.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trending Sounds */}
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>🎵 Trending Sounds This Week</CardTitle>
            <a href="#" className="text-hungryhub-red hover:underline">View All on TikTok</a>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {trendingSounds.map((sound, index) => (
              <div key={index} className="p-4 bg-hungryhub-beige rounded-lg">
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-2">🎶</span>
                  <div>
                    <p className="font-semibold">{sound.title}</p>
                    <p className="text-sm text-gray-600">{sound.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-hungryhub-red">{sound.uses} uses</span>
                  <Button size="sm" className="bg-hungryhub-red text-white hover:bg-red-700">
                    Use Sound
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
