import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Link } from "wouter";
import ChallengeCard from "@/components/challenge-card";
import SpotlightCard from "@/components/spotlight-card";
import { Challenge, User, Department } from "@shared/schema";
import heroImage from "@assets/image_1753420853426.png";
import chillAvatar from "@assets/Chill HH Avatar_1753421388869.png";
import foodieAvatar from "@assets/avatar standing with knife and fork _1753421388869.png";

export default function Home() {
  const { data: challenges, isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges/active"],
  });

  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  // Template challenges for showcase
  const templateChallenges = [
    {
      id: 1,
      title: "🍜 Foodie Adventure Challenge",
      description: "Share your most creative dining moments",
      emoji: "🍜",
      gradient: "from-orange-400 to-red-500",
      deadline: "Dec 31, 2025",
      points: "500 points",
      details: "Create content showcasing unique dishes, behind-the-scenes moments, or creative food presentations. Perfect for TikTok videos and Instagram stories!",
      requirements: ["Post on TikTok or Instagram", "Tag @HungryHub", "Include restaurant location", "Show genuine dining experience"],
      tips: ["Use trending sounds for better reach", "Film in good lighting", "Show your authentic reaction", "Engage with comments"]
    },
    {
      id: 2,
      title: "🎥 Behind the Scenes Magic",
      description: "Show the kitchen wizardry and staff interactions",
      emoji: "🎥",
      gradient: "from-purple-400 to-pink-500",
      deadline: "Dec 31, 2025",
      points: "750 points",
      details: "Capture the magic happening behind the scenes - chef preparations, staff teamwork, kitchen energy, or service excellence moments.",
      requirements: ["Get permission from restaurant staff", "Focus on positive interactions", "Highlight HungryHub experience", "Minimum 30 seconds for video"],
      tips: ["Ask chefs about signature dishes", "Show plating process", "Capture team dynamics", "Use multiple angles"]
    },
    {
      id: 3,
      title: "👥 Group Dining Experience",
      description: "Celebrate social moments and group bookings",
      emoji: "👥",
      gradient: "from-blue-400 to-indigo-500",
      deadline: "Dec 31, 2025",
      points: "650 points",
      details: "Showcase the social aspect of dining - group celebrations, team lunches, date nights, or family gatherings booked through HungryHub.",
      requirements: ["Feature group of 3+ people", "Show dining atmosphere", "Highlight social interaction", "Mention HungryHub booking"],
      tips: ["Capture candid moments", "Show table setup", "Include group reactions", "Film toast or celebration moments"]
    }
  ];

  const topTeams = teamLeaderboard?.slice(0, 3) || [];

  if (challengesLoading || teamLoading) {
    return (
      <div className="animate-fade-in">
        <div className="animate-pulse space-y-8">
          <div className="bg-gray-300 rounded-2xl h-64"></div>
          <div className="bg-gray-300 rounded-2xl h-96"></div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-300 rounded-xl h-48"></div>
            <div className="bg-gray-300 rounded-xl h-48"></div>
            <div className="bg-gray-300 rounded-xl h-48"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Team Competition Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-xl shadow-xl mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-xl md:text-2xl font-bold mb-2 flex items-center gap-2">
              🏆 Hungry Hub, Beyond the buffet
            </h2>
            <p className="text-base md:text-lg mb-2">August 1 - September 15</p>
            <p className="text-sm opacity-90 leading-relaxed">
              Teams compete for: Spa Days, Rooftop Party, Free Restaurants, Custom Medals & More!
            </p>
          </div>
          <div className="text-center md:text-right">
            <div className="text-2xl md:text-3xl font-bold">5</div>
            <div className="text-sm">Teams</div>
            <div className="text-base md:text-lg font-semibold">11 People</div>
          </div>
        </div>
      </div>

      {/* Hero Section with Image */}
      <div className="bg-gradient-to-r from-hungryhub-red via-red-600 to-pink-600 rounded-2xl mb-8 text-white shadow-2xl overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-8 items-center p-8 min-h-[500px]">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-4 mb-4">
              <img 
                src={chillAvatar} 
                alt="HungryHub Avatar" 
                className="w-16 h-16 rounded-full bg-white/20 p-2"
              />
              <div className="text-sm">
                <div className="font-bold">Transform Your Dining Experience</div>
                <div className="opacity-90">Into Rewards!</div>
              </div>
            </div>
            
            <h2 className="text-4xl lg:text-5xl font-bold leading-tight">
              Transform Your Dining Experiences Into Rewards!
            </h2>
            
            <div className="space-y-4 text-lg text-red-100">
              <p className="leading-relaxed">
                Our staff advocacy program turns every HungryHub restaurant visit into an opportunity. 
                Share authentic moments, create engaging content, and help build our community while earning amazing rewards.
              </p>
              <p className="text-red-200">
                From spa days to team celebrations, your creativity drives both personal rewards and team success in our "Beyond the Buffet" competition.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/submit">
                <Button className="bg-white text-hungryhub-red hover:bg-gray-100 px-8 py-4 text-lg font-bold shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center gap-2">
                  🚀 Start Creating
                </Button>
              </Link>
              <Link href="/rewards">
                <Button className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-hungryhub-red px-8 py-4 text-lg font-bold transition-all duration-300 flex items-center gap-2">
                  🎁 View Rewards
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <img 
              src={heroImage} 
              alt="HungryHub Dining Experience" 
              className="w-full h-auto max-h-[400px] object-cover rounded-xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
            <div className="absolute bottom-4 right-4">
              <img 
                src={foodieAvatar} 
                alt="Foodie Avatar" 
                className="w-12 h-12 rounded-full bg-white/90 p-1 shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Challenges Section */}
      <div className="mb-8">
        <div className="text-center mb-8">
          <h3 className="text-2xl md:text-3xl font-bold text-hungryhub-dark mb-4 animate-pulse">
            🎯 Active Challenges - Join the Fun!
          </h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Click on any challenge below to see detailed requirements and start earning points for your team!
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {templateChallenges.map((challenge) => (
            <Dialog key={challenge.id}>
              <DialogTrigger asChild>
                <Card className="cursor-pointer transform hover:scale-105 transition-all duration-300 hover:shadow-2xl border-2 border-transparent hover:border-hungryhub-red h-full">
                  <CardContent className="p-6 h-full flex flex-col">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${challenge.gradient} flex items-center justify-center text-2xl mb-4 mx-auto shadow-lg`}>
                      {challenge.emoji}
                    </div>
                    <h4 className="text-lg md:text-xl font-bold text-center mb-3 text-hungryhub-dark">
                      {challenge.title}
                    </h4>
                    <p className="text-gray-600 text-center mb-4 flex-1 text-sm md:text-base">
                      {challenge.description}
                    </p>
                    <div className="text-center space-y-2 mt-auto">
                      <div className="text-sm text-hungryhub-red font-semibold bg-red-50 px-3 py-1 rounded-full">
                        Earn {challenge.points}
                      </div>
                      <div className="text-xs text-gray-500">
                        Deadline: {challenge.deadline}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-3">
                    <span className="text-3xl">{challenge.emoji}</span>
                    {challenge.title}
                  </DialogTitle>
                  <DialogDescription className="text-base text-gray-600">
                    {challenge.details}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-lg mb-3 text-hungryhub-red">📋 Requirements</h4>
                    <ul className="space-y-2">
                      {challenge.requirements.map((req, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-hungryhub-red rounded-full"></span>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-3 text-green-600">💡 Tips for Success</h4>
                    <ul className="space-y-2">
                      {challenge.tips.map((tip, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-gradient-to-r from-hungryhub-red/10 to-red-200/20 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-hungryhub-red">Reward: {challenge.points}</div>
                        <div className="text-sm text-gray-600">Deadline: {challenge.deadline}</div>
                      </div>
                      <Link href="/submit">
                        <Button className="bg-hungryhub-red hover:bg-red-700 text-white">
                          🚀 Join Challenge
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>

      {/* Rotating Spotlight */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <SpotlightCard 
          title="Advocate of the Week"
          emoji="⭐"
          person={{
            name: "Sarah Kim",
            department: "Marketing Team",
            achievement: "Created 8 posts this week with 45K total views!",
            avatar: chillAvatar
          }}
        />
        <SpotlightCard 
          title="Creative Post of the Month"
          emoji="🎨"
          person={{
            name: "Mike Chen",
            department: "Tech Team",
            achievement: "\"Hidden Gem\" video series gained 100K views!",
            avatar: foodieAvatar
          }}
        />
        <SpotlightCard 
          title="Top Team This Week"
          emoji="🏆"
          person={{
            name: "Marketing Team",
            department: "12 posts • 180K views",
            achievement: "Team collaboration at its finest!",
            avatar: chillAvatar
          }}
        />
      </div>

      {/* Team Leaderboard Preview */}
      <div className="max-w-2xl mx-auto">
        {/* Team Leaderboard Preview */}
        <Card className="shadow-xl border-2 border-hungryhub-red">
          <CardHeader className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold flex items-center gap-3">
                <span className="text-2xl">🏅</span>
                Team Leaderboard
              </CardTitle>
              <Link href="/leaderboard" className="text-white hover:text-red-200 underline">
                View Full Board
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {topTeams.map((team, index) => (
                <div 
                  key={team.id} 
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300' : 
                    index === 1 ? 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300' :
                    'bg-gradient-to-r from-orange-50 to-red-50 border-orange-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-hungryhub-dark">{team.name}</p>
                      <p className="text-sm text-gray-600">
                        {team.totalPosts} posts • {team.memberCount} team members
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-xl text-hungryhub-red">{team.totalEarnings} pts</p>
                    <p className="text-sm text-gray-600">{team.totalViews} views</p>
                  </div>
                </div>
              ))}
              {topTeams.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl mb-2 block">🚀</span>
                  Teams are forming... Be the first to submit content!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
