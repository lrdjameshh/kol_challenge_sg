import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Rewards() {
  const finalRewards = [
    {
      emoji: "🍽️",
      title: "Lunch on HH",
      description: "Free lunch sponsored by HungryHub",
      type: "meal"
    },
    {
      emoji: "🏠", 
      title: "Work from home",
      description: "Flexible work arrangement privilege",
      type: "lifestyle"
    },
    {
      emoji: "☕",
      title: "Week of Sukhumvit coffee",
      description: "Premium coffee for one week",
      type: "beverage"
    },
    {
      emoji: "🍿",
      title: "Team Snacks", 
      description: "Snacks for your entire team",
      type: "team"
    },
    {
      emoji: "📱",
      title: "Free 129 THB subscription for all team",
      description: "Premium subscription for everyone",
      type: "team"
    },
    {
      emoji: "🏆",
      title: "Cup",
      description: "Trophy cup award",
      type: "trophy"
    },
    {
      emoji: "🥇",
      title: "Medal",
      description: "Achievement medal",
      type: "trophy"
    },
    {
      emoji: "💆",
      title: "Spa ½ Day",
      description: "Half day spa treatment",
      type: "wellness"
    },
    {
      emoji: "🎬",
      title: "Cinema ½ Day", 
      description: "Half day cinema experience",
      type: "entertainment"
    },
    {
      emoji: "🎉",
      title: "Rooftop celebration",
      description: "Special rooftop party event",
      type: "celebration"
    },
    {
      emoji: "🏖️",
      title: "1 extra day Holiday",
      description: "Additional vacation day",
      type: "lifestyle"
    }
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'meal': return 'from-orange-400 to-red-500';
      case 'lifestyle': return 'from-blue-400 to-indigo-500';
      case 'beverage': return 'from-amber-400 to-orange-500';
      case 'team': return 'from-purple-400 to-pink-500';
      case 'trophy': return 'from-yellow-400 to-amber-500';
      case 'wellness': return 'from-green-400 to-teal-500';
      case 'entertainment': return 'from-red-400 to-pink-500';
      case 'celebration': return 'from-indigo-400 to-purple-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'meal': return '🍽️';
      case 'lifestyle': return '🏠';
      case 'beverage': return '☕';
      case 'team': return '👥';
      case 'trophy': return '🏆';
      case 'wellness': return '💆';
      case 'entertainment': return '🎬';
      case 'celebration': return '🎉';
      default: return '🎁';
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-hungryhub-dark mb-2 animate-bounce">
          🎁 Epic Rewards Await!
        </h2>
        <p className="text-lg text-gray-600">
          Participate in "Beyond the Buffet" and win amazing prizes! 🚀
        </p>
        <div className="mt-4 p-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl border-2 border-purple-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl animate-pulse">🏆</span>
            <h3 className="text-xl font-bold text-purple-800">Competition Period</h3>
          </div>
          <p className="text-purple-700 font-semibold text-lg">
            August 1 - September 15, 2025
          </p>
          <p className="text-purple-600 mt-2">
            5 Teams • 11 Participants • Endless Fun!
          </p>
        </div>
      </div>

      {/* Final Rewards Grid */}
      <Card className="shadow-xl mb-8 border-2 border-hungryhub-red overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white">
          <CardTitle className="text-2xl flex items-center gap-3">
            <span className="text-3xl animate-bounce">🎯</span>
            Competition Rewards
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {finalRewards.map((reward, index) => (
              <div 
                key={index} 
                className={`relative p-6 rounded-xl bg-gradient-to-br ${getTypeColor(reward.type)} text-white shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer group`}
              >
                <div className="absolute top-2 right-2 opacity-20 text-6xl">
                  {getTypeIcon(reward.type)}
                </div>
                <div className="relative z-10">
                  <div className="text-4xl mb-3 group-hover:animate-bounce">
                    {reward.emoji}
                  </div>
                  <h4 className="font-bold text-lg mb-2 text-white">
                    {reward.title}
                  </h4>
                  <p className="text-sm text-white/90 leading-relaxed">
                    {reward.description}
                  </p>
                  <div className="mt-3 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold uppercase tracking-wide">
                    {reward.type}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Competition Notice */}
      <Card className="shadow-xl border-2 border-purple-300 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
          <CardTitle className="flex items-center gap-3">
            <span className="text-3xl animate-pulse">⚡</span>
            Team Competition Rules
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-6 rounded-xl border border-purple-200">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-purple-800 mb-3 text-lg">
                  🎯 Competition Format
                </h4>
                <ul className="space-y-2 text-purple-700">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    Team-based competition only
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    No individual participation
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    Points awarded manually by judges
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-purple-800 mb-3 text-lg">
                  👥 Participating Teams
                </h4>
                <div className="space-y-2 text-purple-700">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📊</span>
                    PPT Team
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💼</span>
                    Sales Team
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📈</span>
                    Accounting and Ops Team
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🎨</span>
                    Marketing Team
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">👑</span>
                    Surasit & Mik (Founders)
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg border border-yellow-300">
              <p className="text-yellow-800 font-medium text-center">
                <span className="text-xl mr-2">🔥</span>
                Submit your best content and help your team win these amazing rewards!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}