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

  const bonusRewards = [
    {
      emoji: "🔥",
      title: "Viral Post",
      description: "5K+ views within 24 hours",
      reward: "Free Dinner",
      gradient: "from-yellow-100 to-orange-100"
    },
    {
      emoji: "💬",
      title: "High Engagement",
      description: "50+ comments on your post",
      reward: "Boba Drop",
      gradient: "from-purple-100 to-pink-100"
    },
    {
      emoji: "🎨",
      title: "Most Creative",
      description: "Selected by management weekly",
      reward: "Surprise Box",
      gradient: "from-green-100 to-teal-100"
    }
  ];

  const teamRewards = [
    {
      emoji: "📊",
      title: "Most Posts",
      description: "Team with highest post count monthly",
      reward: "Team Lunch"
    },
    {
      emoji: "👀",
      title: "Most Views",
      description: "Team with highest combined views",
      reward: "Snack Drop"
    },
    {
      emoji: "🏆",
      title: "Winning Team",
      description: "Monthly department winner raffle",
      reward: "Staycation"
    }
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-hungryhub-dark mb-2">🎁 Rewards Structure</h2>
        <p className="text-gray-600">Earn rewards for every post and unlock special bonuses</p>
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

      {/* Bonus Rewards */}
      <Card className="shadow-lg mb-8">
        <CardHeader>
          <CardTitle>🎉 Bonus Rewards</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {bonusRewards.map((reward, index) => (
              <div key={index} className={`bg-gradient-to-br ${reward.gradient} rounded-lg p-6`}>
                <div className="text-center">
                  <span className="text-4xl mb-3 block">{reward.emoji}</span>
                  <h4 className="font-semibold text-hungryhub-dark mb-2">{reward.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{reward.description}</p>
                  <p className="font-bold text-hungryhub-red text-lg">{reward.reward}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Rewards */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>🤝 Team Rewards</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {teamRewards.map((reward, index) => (
              <div key={index} className="bg-hungryhub-beige rounded-lg p-6">
                <div className="text-center">
                  <span className="text-4xl mb-3 block">{reward.emoji}</span>
                  <h4 className="font-semibold text-hungryhub-dark mb-2">{reward.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{reward.description}</p>
                  <p className="font-bold text-hungryhub-red text-lg">{reward.reward}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
