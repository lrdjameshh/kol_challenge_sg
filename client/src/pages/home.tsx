import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import ChallengeCard from "@/components/challenge-card";
import SpotlightCard from "@/components/spotlight-card";
import { Challenge, User, Department } from "@shared/schema";

export default function Home() {
  const { data: challenges, isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges/active"],
  });

  const { data: individualLeaderboard, isLoading: individualLoading } = useQuery<User[]>({
    queryKey: ["/api/leaderboard/individual"],
  });

  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const weeklyChallenge = challenges?.[0];
  const topUsers = individualLeaderboard?.slice(0, 3) || [];
  const topTeams = teamLeaderboard?.slice(0, 3) || [];

  if (challengesLoading || individualLoading || teamLoading) {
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
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-lg shadow-xl mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">🏆 Hungry Hub, Beyond the buffet</h2>
            <p className="text-lg">August 1 - September 15 | 11 People, 5 Teams</p>
            <p className="text-sm mt-2 opacity-90">Teams compete for: 22 Spa Days, Rooftop Party, 11 Free Restaurants, Custom Medals & More!</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">5</div>
            <div className="text-sm">Teams</div>
            <div className="text-lg font-semibold">11 People</div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-hungryhub-red via-red-600 to-pink-600 rounded-2xl p-8 mb-8 text-white shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 text-8xl opacity-10 transform rotate-12">🍽️</div>
        <div className="absolute bottom-0 left-0 text-6xl opacity-10">🎉</div>
        <div className="max-w-3xl relative z-10">
          <h2 className="text-5xl font-bold mb-4 animate-pulse">🎉 Turn Your Foodie Life Into Epic Rewards!</h2>
          <p className="text-xl mb-6 text-red-100 leading-relaxed">
            Share your HungryHub restaurant experiences on TikTok & Instagram. Create amazing content, 
            compete with your team, and win incredible prizes! 🏆
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/submit">
              <Button className="bg-white text-hungryhub-red hover:bg-gray-100 px-8 py-3 text-lg font-bold shadow-lg transform hover:scale-105 transition-all duration-300">
                🚀 Submit Content Now
              </Button>
            </Link>
            <Link href="/rewards">
              <Button className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-hungryhub-red px-8 py-3 text-lg font-bold transition-all duration-300">
                🎁 View Rewards
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Weekly Challenge Highlight */}
      {weeklyChallenge && (
        <div className="mb-8">
          <ChallengeCard 
            challenge={weeklyChallenge} 
            onJoin={() => window.location.href = "/submit"}
          />
        </div>
      )}

      {/* Rotating Spotlight */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <SpotlightCard 
          title="Advocate of the Week"
          emoji="⭐"
          person={{
            name: "Sarah Kim",
            department: "Marketing Team",
            achievement: "Created 8 posts this week with 45K total views! 🎉",
            avatar: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
          }}
        />
        <SpotlightCard 
          title="Creative Post of the Month"
          emoji="🎨"
          person={{
            name: "Mike Chen",
            department: "Tech Team",
            achievement: "\"Hidden Gem\" video series gained 100K views! 🔥",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
          }}
        />
        <SpotlightCard 
          title="Top Team This Week"
          emoji="🏆"
          person={{
            name: "Marketing Team",
            department: "12 posts • 180K views",
            achievement: "Team collaboration at its finest! 🎯",
            avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"
          }}
        />
      </div>

      {/* Leaderboard Previews */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Individual Leaderboard Preview */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-hungryhub-dark">
                🏆 Top Individual Contributors
              </CardTitle>
              <Link href="/leaderboard" className="text-hungryhub-red hover:underline">
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topUsers.map((user, index) => (
                <div 
                  key={user.id} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    index === 0 ? 'bg-hungryhub-beige' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </span>
                    <div>
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.department} • {user.totalPosts} posts</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-hungryhub-red">฿{user.totalEarnings}</p>
                    <p className="text-sm text-gray-600">{Math.floor(user.totalViews / 1000)}K views</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Team Leaderboard Preview */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-hungryhub-dark">
                🏅 Department Rankings
              </CardTitle>
              <Link href="/leaderboard" className="text-hungryhub-red hover:underline">
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topTeams.map((team, index) => (
                <div 
                  key={team.id} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    index === 0 ? 'bg-hungryhub-beige' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </span>
                    <div>
                      <p className="font-semibold">{team.name}</p>
                      <p className="text-sm text-gray-600">{team.totalPosts} posts • {team.memberCount} members</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-hungryhub-red">฿{team.totalEarnings}</p>
                    <p className="text-sm text-gray-600">{Math.floor(team.totalViews / 1000)}K views</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
