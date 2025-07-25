import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, TrophyIcon, TargetIcon } from "lucide-react";

export default function Rewards() {
  const weeklyTabs = [
    { week: 1, active: true, label: "Week 1" },
    { week: 2, active: false, label: "Week 2" },
    { week: 3, active: false, label: "Week 3" }
  ];

  const primaryChallenge = {
    type: "Primary Challenge",
    title: "My Favorite Bite",
    description: "Share a photo or short video of your favorite restaurant meal, highlighting what makes it special to you. Show off the dish that never fails to satisfy your cravings!",
    platforms: ["TikTok", "Lemon8", "Instagram (Reels/Posts)"],
    hashtags: ["#HungryHubs", "#MyFavoriteBite", "#BeyondTheBuffet"],
    judgingCriteria: "Visual appeal, originality of caption, engagement (likes/comments)",
    buttonText: "Submit Your Entry",
    buttonColor: "bg-orange-500 hover:bg-orange-600"
  };

  const bonusChallenge = {
    type: "Bonus Challenge", 
    title: "Guess the Dish",
    description: "Post a close-up photo or short video of a dish without revealing what it is. Let your followers guess what delicious creation you're enjoying!",
    platforms: ["Instagram Stories", "TikTok"],
    hashtags: ["#GuessTheDish", "#HungryHubs", "#HungryHubsChallenge"],
    judgingCriteria: "Creativity of the visual, number of correct guesses (screenshot proof)",
    buttonText: "Submit Bonus Entry",
    buttonColor: "bg-red-600 hover:bg-red-700"
  };
  const ChallengeCard = ({ challenge, isPrimary }: { challenge: any, isPrimary: boolean }) => (
    <Card className={`h-full ${isPrimary ? 'border-orange-300 bg-orange-50' : 'border-red-300 bg-red-50'}`}>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          {isPrimary ? (
            <TrophyIcon className="w-5 h-5 text-orange-600" />
          ) : (
            <TargetIcon className="w-5 h-5 text-red-600" />
          )}
          <Badge variant="outline" className={`text-xs ${isPrimary ? 'border-orange-400 text-orange-700' : 'border-red-400 text-red-700'}`}>
            {challenge.type}
          </Badge>
        </div>
        <CardTitle className={`text-xl font-bold ${isPrimary ? 'text-orange-900' : 'text-red-900'}`}>
          {challenge.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-700 text-sm leading-relaxed">
          {challenge.description}
        </p>
        
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-gray-700">📱 Suggested Platforms</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {challenge.platforms.map((platform: string, idx: number) => (
              <Badge key={idx} variant="secondary" className={`text-xs ${
                platform.includes('TikTok') ? 'bg-black text-white' :
                platform.includes('Lemon8') ? 'bg-yellow-100 text-yellow-800' :
                platform.includes('Instagram') ? 'bg-pink-100 text-pink-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {platform}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-gray-700"># Required Hashtags</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {challenge.hashtags.map((hashtag: string, idx: number) => (
              <Badge key={idx} variant="outline" className="text-xs font-mono">
                {hashtag}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-gray-700 mb-1">Judging Criteria</div>
          <p className="text-xs text-gray-600">{challenge.judgingCriteria}</p>
        </div>

        <Button className={`w-full ${challenge.buttonColor} text-white font-semibold`}>
          {challenge.buttonText}
        </Button>
      </CardContent>
    </Card>
  );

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
    <div className="animate-fade-in max-w-6xl mx-auto">
      {/* Weekly Tabs */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
          {weeklyTabs.map((tab) => (
            <button
              key={tab.week}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                tab.active 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Week Header */}
      <div className="text-center mb-8 bg-gray-50 rounded-lg p-6">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
          <CalendarIcon className="w-4 h-4" />
          2024-01-08 - 2024-01-14
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Week 1 Challenges
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Complete both challenges to maximize your team's weekly points
        </p>
      </div>

      {/* Challenge Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        <ChallengeCard challenge={primaryChallenge} isPrimary={true} />
        <ChallengeCard challenge={bonusChallenge} isPrimary={false} />
      </div>

      {/* Rewards Section */}
      <div className="border-t border-gray-200 pt-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-hungryhub-dark mb-4">
            🎁 Competition Rewards
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            These are the amazing rewards you can earn through our "Hungry Hub, Beyond the buffet" team competition! 
            All rewards will be distributed based on team performance from August 1 - September 15, 2025.
          </p>
        </div>

        {/* Team Competition Banner */}
        <div className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white p-6 rounded-xl shadow-lg mb-8">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-2">🏆 TEAM COMPETITION ONLY</h3>
            <p className="text-red-100 mb-2">NO individual participation - teams compete for shared rewards</p>
            <p className="text-red-200 text-sm">11 people competing across 5 teams • August 1 - September 15, 2025</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {finalRewards.map((reward, index) => (
            <Card key={index} className="overflow-hidden transform hover:scale-105 transition-all duration-300 hover:shadow-lg border border-gray-200">
              <div className={`h-2 bg-gradient-to-r ${getTypeColor(reward.type)}`}></div>
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${getTypeColor(reward.type)} flex items-center justify-center text-2xl mb-4 mx-auto shadow-lg`}>
                  {reward.emoji}
                </div>
                <h4 className="text-lg font-bold text-hungryhub-dark mb-2">
                  {reward.title}
                </h4>
                <p className="text-gray-600 text-sm mb-4">
                  {reward.description}
                </p>
                <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${getTypeColor(reward.type)} text-white shadow-sm`}>
                  {reward.type.charAt(0).toUpperCase() + reward.type.slice(1)} Reward
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-12 bg-gray-50 p-8 rounded-xl">
          <h3 className="text-2xl font-bold text-hungryhub-dark mb-4 text-center">
            📋 How Rewards Work
          </h3>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div>
              <h4 className="font-semibold mb-2 text-hungryhub-red">Team-Based Distribution:</h4>
              <ul className="text-sm space-y-1 text-gray-700">
                <li>• All rewards are shared among team members</li>
                <li>• Teams earn points collectively through individual contributions</li>
                <li>• Higher team scores unlock better reward tiers</li>
                <li>• Winning teams choose rewards first</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-hungryhub-red">Reward Categories:</h4>
              <ul className="text-sm space-y-1 text-gray-700">
                <li>• <span className="font-medium">Lifestyle:</span> Flexible work, extra holidays</li>
                <li>• <span className="font-medium">Team:</span> Shared experiences and subscriptions</li>
                <li>• <span className="font-medium">Wellness:</span> Spa and entertainment experiences</li>
                <li>• <span className="font-medium">Recognition:</span> Trophies and achievement medals</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}