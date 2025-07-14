import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Rewards() {
  const guaranteedRewards = [
    {
      contentType: "🎥 TikTok Post",
      platform: "TikTok",
      reward: "฿200",
      requirements: "Tag @HungryHub, use #HungryHubStaffUGC"
    },
    {
      contentType: "📸 Instagram Post",
      platform: "Instagram",
      reward: "฿150",
      requirements: "Tag @HungryHub, use #HungryHubStaffUGC"
    },
    {
      contentType: "📱 Instagram Story",
      platform: "Instagram",
      reward: "฿75",
      requirements: "Tag @HungryHub, use #HungryHubStaffUGC"
    },
    {
      contentType: "🎵 Trending Audio",
      platform: "Any",
      reward: "Double Credit",
      requirements: "Use trending sound + regular requirements",
      highlight: "bonus"
    },
    {
      contentType: "🎯 3 Posts in Month",
      platform: "Any",
      reward: "Free Meal",
      requirements: "Complete 3 posts within calendar month",
      highlight: "milestone"
    }
  ];

  const personalRewards = [
    {
      emoji: "🧋",
      title: "Bubble Tea",
      description: "Individual achievement reward",
      reward: "Free Bubble Tea",
      gradient: "from-purple-100 to-pink-100"
    },
    {
      emoji: "🍽️",
      title: "Free Restaurant 1",
      description: "Dining credit at partner restaurant",
      reward: "Free Meal",
      gradient: "from-blue-100 to-cyan-100"
    },
    {
      emoji: "💰",
      title: "Cash-Back",
      description: "Direct monetary reward",
      reward: "Cash Back",
      gradient: "from-green-100 to-teal-100"
    },
    {
      emoji: "🏠",
      title: "Free Rooftop",
      description: "Special rooftop dining experience",
      reward: "Rooftop Access",
      gradient: "from-orange-100 to-red-100"
    },
    {
      emoji: "🎁",
      title: "Gift Card",
      description: "Flexible reward options",
      reward: "Gift Card",
      gradient: "from-yellow-100 to-orange-100"
    },
    {
      emoji: "🎡",
      title: "Surprise Meal Box",
      description: "Mystery dining experience",
      reward: "Surprise Box",
      gradient: "from-pink-100 to-purple-100"
    },
    {
      emoji: "🎫",
      title: "Free Subscription",
      description: "HungryHub premium access",
      reward: "Free Subscription",
      gradient: "from-indigo-100 to-blue-100"
    },
    {
      emoji: "🍽️",
      title: "Free Restaurant 3",
      description: "Premium dining experience",
      reward: "Premium Meal",
      gradient: "from-teal-100 to-green-100"
    },
    {
      emoji: "🌅",
      title: "Extra 1 Day Off",
      description: "Additional personal day",
      reward: "Day Off",
      gradient: "from-cyan-100 to-blue-100"
    },
    {
      emoji: "🧘",
      title: "Field Trip (Spa Day)",
      description: "Wellness and relaxation reward",
      reward: "Spa Experience",
      gradient: "from-green-100 to-teal-100"
    }
  ];

  const teamRewards = [
    {
      emoji: "🧘",
      title: "Spa Day / Cinema Day",
      description: "2 winners get ultimate relaxation experience",
      reward: "฿8,800 value",
      quantity: "2 winners"
    },
    {
      emoji: "🍿",
      title: "Choose Team Snack",
      description: "Winning team selects office snacks",
      reward: "฿770 value",
      quantity: "1 team"
    },
    {
      emoji: "🏠",
      title: "Rooftop Experience",
      description: "Exclusive rooftop dining access",
      reward: "฿11,000 value",
      quantity: "1 team"
    },
    {
      emoji: "🍽️",
      title: "Free Restaurant Tier 1",
      description: "Premium dining experience",
      reward: "฿4,400 value",
      quantity: "1 team"
    },
    {
      emoji: "🧋",
      title: "Bubble Tea / Coffee",
      description: "Team refreshment package",
      reward: "฿715 value",
      quantity: "11 people"
    },
    {
      emoji: "🏆",
      title: "Team Medals",
      description: "Victory medals for winning team",
      reward: "฿2,500 value",
      quantity: "1 per person"
    }
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-hungryhub-dark mb-2">🎁 Rewards Structure</h2>
        <p className="text-gray-600">Earn rewards for every post and unlock special bonuses</p>
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>New Reward System:</strong> We've expanded our rewards to include both individual achievements and team-based incentives. 
            From bubble tea to staycations, there's something for everyone!
          </p>
        </div>
      </div>

      {/* Guaranteed Rewards */}
      <Card className="shadow-lg mb-8">
        <CardHeader>
          <CardTitle>💰 Guaranteed Rewards</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-hungryhub-beige">
                <TableRow>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-hungryhub-dark">
                    Content Type
                  </TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-hungryhub-dark">
                    Platform
                  </TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-hungryhub-dark">
                    Reward
                  </TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-hungryhub-dark">
                    Requirements
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {guaranteedRewards.map((reward, index) => (
                  <TableRow 
                    key={index} 
                    className={
                      reward.highlight === "bonus" ? "bg-yellow-50" : 
                      reward.highlight === "milestone" ? "bg-green-50" : ""
                    }
                  >
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="font-semibold">{reward.contentType}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      {reward.platform}
                    </TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-semibold ${
                        reward.highlight === "bonus" ? "text-orange-600" :
                        reward.highlight === "milestone" ? "text-green-600" :
                        "text-hungryhub-red"
                      }`}>
                        {reward.reward}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-600">
                      {reward.requirements}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Team Competition Notice */}
      <Card className="shadow-lg mb-8 border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-600">🚨 Team Competition Only - No Individual Participation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-purple-800 font-medium mb-2">August 1 - September 15, 2025</p>
            <p className="text-purple-700">This competition is exclusively for teams. All rewards are team-based with a total budget of ฿30,000 and 11 team members competing across 5 teams.</p>
            <p className="text-purple-600 text-sm mt-2">Teams: PPT Team, Sales Team, Accounting and Ops Team, Marketing Team, and Surasit & Mik (Founders)</p>
          </div>
        </CardContent>
      </Card>

      {/* Team Rewards */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>👥 Team Based Rewards</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {teamRewards.map((reward, index) => (
              <div key={index} className="bg-hungryhub-beige rounded-lg p-4">
                <div className="text-center">
                  <span className="text-3xl mb-2 block">{reward.emoji}</span>
                  <h4 className="font-semibold text-hungryhub-dark mb-1 text-sm">{reward.title}</h4>
                  <p className="text-xs text-gray-600 mb-2">{reward.description}</p>
                  <p className="font-bold text-hungryhub-red text-sm">{reward.reward}</p>
                  <p className="text-xs text-purple-600 mt-1">{reward.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
