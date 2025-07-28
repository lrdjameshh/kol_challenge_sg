import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, TrophyIcon, TargetIcon, Calendar, Trophy, Gift, Users, Clock, CheckCircle, XCircle, ExternalLink, Eye, ArrowLeft } from "lucide-react";
import { Prize, User, Department, Post, Challenge } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";

interface ChallengeLeaderboard {
  challengeId: number;
  posts: Array<{
    id: number;
    userName: string;
    department: string;
    platform: string;
    postUrl: string;
    contentType: string;
    points: number;
    views: number;
    status: string;
    createdAt: string;
  }>;
  leaderboard: Array<{
    department: string;
    totalPosts: number;
    totalPoints: number;
    totalViews: number;
  }>;
}

const VALUE_COLORS = {
  "Very High": "bg-purple-100 text-purple-800 border-purple-300",
  "High": "bg-red-100 text-red-800 border-red-300",
  "Medium": "bg-orange-100 text-orange-800 border-orange-300",
  "Low": "bg-green-100 text-green-800 border-green-300",
  "Very Low": "bg-gray-100 text-gray-800 border-gray-300"
};

const VALUE_ICONS = {
  "Very High": "🏆",
  "High": "🥇",
  "Medium": "🥈",
  "Low": "🥉",
  "Very Low": "🎖️"
};

// Helper function to check if a week's challenges should be visible
function isWeekVisible(week: number): boolean {
  const now = new Date();
  const bangkokTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Bangkok"}));
  
  // Campaign starts August 1, 2025
  const campaignStart = new Date('2025-08-01T00:00:00+07:00'); // Bangkok timezone
  
  // Calculate which week we're currently in
  const timeDiff = bangkokTime.getTime() - campaignStart.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const currentWeek = Math.floor(daysDiff / 7) + 1;
  
  // Check if it's Sunday 3pm or later for the week reveal
  const sundayRevealTime = new Date(campaignStart);
  sundayRevealTime.setDate(sundayRevealTime.getDate() + (week - 1) * 7 - 1); // Sunday before the week
  sundayRevealTime.setHours(15, 0, 0, 0); // 3pm Bangkok time
  
  return bangkokTime >= sundayRevealTime;
}

function getWeekStatus(week: number): 'past' | 'current' | 'future' {
  const now = new Date();
  const bangkokTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Bangkok"}));
  
  const campaignStart = new Date('2025-08-01T00:00:00+07:00');
  const timeDiff = bangkokTime.getTime() - campaignStart.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const currentWeek = Math.floor(daysDiff / 7) + 1;
  
  if (week < currentWeek) return 'past';
  if (week === currentWeek) return 'current';
  return 'future';
}

export default function ChallengesPrizes() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [distributionDialog, setDistributionDialog] = useState<Prize | null>(null);
  const [selectedWinner, setSelectedWinner] = useState<{ type: 'user' | 'team', id: number } | null>(null);
  const [distributionNotes, setDistributionNotes] = useState("");
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Check if user is admin
  const isAdmin = user?.email === "guillaume@hungryhub.com";

  const { data: allPrizes, isLoading: prizesLoading } = useQuery<Prize[]>({
    queryKey: ["/api/prizes"],
  });

  const { data: challengeLeaderboard, isLoading: challengeLoading } = useQuery<ChallengeLeaderboard>({
    queryKey: ["/api/challenges", selectedChallenge?.id, "leaderboard"],
    enabled: !!selectedChallenge?.id,
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: teams } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const { data: allChallenges, isLoading: challengesLoading } = useQuery({
    queryKey: ["/api/challenges"],
  });

  const { data: weekChallenges } = useQuery({
    queryKey: ["/api/challenges/week", selectedWeek],
  });

  const { data: posts } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const distributePrizeMutation = useMutation({
    mutationFn: async ({ prizeId, winnerId, winnerTeamId, notes }: {
      prizeId: number;
      winnerId?: number;
      winnerTeamId?: number;
      notes?: string;
    }) => {
      const response = await fetch(`/api/prizes/${prizeId}/distribute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winnerId, winnerTeamId, notes })
      });
      if (!response.ok) throw new Error('Failed to distribute prize');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setDistributionDialog(null);
      setSelectedWinner(null);
      setDistributionNotes("");
    }
  });

  // Weekly challenge data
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

  const weeklyPrizes = allPrizes?.filter(p => p.distributionWeek === selectedWeek) || [];
  const specialPrizes = allPrizes?.filter(p => p.distributionWeek === null) || [];

  const handleDistribute = () => {
    if (!distributionDialog || !selectedWinner) return;

    distributePrizeMutation.mutate({
      prizeId: distributionDialog.id,
      winnerId: selectedWinner.type === 'user' ? selectedWinner.id : undefined,
      winnerTeamId: selectedWinner.type === 'team' ? selectedWinner.id : undefined,
      notes: distributionNotes || undefined
    });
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
            <span className="text-xs font-semibold text-gray-700">#️⃣ Required Hashtags</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {challenge.hashtags.map((hashtag: string, idx: number) => (
              <Badge key={idx} variant="outline" className="text-xs text-blue-700 border-blue-300 bg-blue-50">
                {hashtag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-gray-700">⚖️ Judging Criteria</span>
          </div>
          <p className="text-xs text-gray-600">{challenge.judgingCriteria}</p>
        </div>

        <Button className={`w-full ${challenge.buttonColor} text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200`}>
          {challenge.buttonText} 🚀
        </Button>
      </CardContent>
    </Card>
  );

  if (prizesLoading) {
    return (
      <div className="animate-fade-in">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-300 rounded-lg h-12"></div>
          <div className="bg-gray-300 rounded-xl h-96"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-hungryhub-dark mb-4">
          🎯 Challenges & Prizes
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Participate in weekly challenges and track prize distributions for the "Beyond the Buffet" campaign.
        </p>
      </div>

      <Tabs defaultValue="challenges" className="space-y-6">
        <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="challenges">Weekly Challenges</TabsTrigger>
          <TabsTrigger value="calendar">Prize Calendar</TabsTrigger>
          {isAdmin && <TabsTrigger value="admin">Admin Manager</TabsTrigger>}
        </TabsList>

        {/* Weekly Challenges Tab */}
        <TabsContent value="challenges" className="space-y-6">
          {/* Team Competition Banner */}
          <div className="bg-gradient-to-r from-orange-100 via-red-50 to-orange-100 border border-orange-200 rounded-xl p-6 text-center">
            <h2 className="text-2xl font-bold text-orange-900 mb-2">🏆 Team Competition: "Beyond the Buffet"</h2>
            <p className="text-orange-700 mb-4">August 1 - September 15, 2025 • Teams compete for shared rewards</p>
            <div className="flex justify-center items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-orange-600" />
                <span className="text-orange-800 font-medium">6 weeks remaining</span>
              </div>
              <div className="flex items-center gap-2">
                <TrophyIcon className="w-4 h-4 text-orange-600" />
                <span className="text-orange-800 font-medium">5 teams competing</span>
              </div>
            </div>
          </div>

          {/* Week Selector */}
          <div className="flex items-center justify-center gap-4">
            <span className="text-sm font-medium">Select Week:</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((week) => (
                <Button
                  key={week}
                  variant={selectedWeek === week ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedWeek(week)}
                  className={selectedWeek === week ? "bg-orange-500 hover:bg-orange-600" : ""}
                >
                  Week {week}
                </Button>
              ))}
            </div>
          </div>

          {/* Challenge Cards */}
          {challengesLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-300 rounded-xl h-96"></div>
                </div>
              ))}
            </div>
          ) : !isWeekVisible(selectedWeek) ? (
            <div className="col-span-full text-center py-12">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                Week {selectedWeek} Challenges Coming Soon
              </h3>
              <p className="text-gray-500 mb-4">
                New challenges will be revealed on Sunday at 3:00 PM Bangkok time.
              </p>
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                Reveals Sunday 3:00 PM (Bangkok Time)
              </Badge>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {weekChallenges?.map((challenge: any) => (
                  <Card key={challenge.id} className={`hover:shadow-lg transition-shadow border-2 ${
                    challenge.challengeType === 'primary' 
                      ? 'border-hungryhub-red/20' 
                      : 'border-orange-200'
                  }`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-hungryhub-dark">
                          {challenge.challengeType === 'primary' ? (
                            <TrophyIcon className="h-5 w-5 text-hungryhub-red" />
                          ) : (
                            <TargetIcon className="h-5 w-5 text-orange-600" />
                          )}
                          {challenge.name}
                          <Badge className={
                            challenge.challengeType === 'primary'
                              ? "bg-hungryhub-red text-white text-xs"
                              : "bg-orange-500 text-white text-xs"
                          }>
                            {challenge.challengeType.toUpperCase()}
                          </Badge>
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-700">{challenge.description}</p>
                      
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">📱 Platforms</h4>
                          <div className="flex gap-2">
                            {challenge.platform === 'both' ? (
                              <>
                                <Badge variant="secondary">TikTok</Badge>
                                <Badge variant="secondary">Instagram</Badge>
                              </>
                            ) : (
                              <Badge variant="secondary" className="capitalize">{challenge.platform}</Badge>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">🏷️ Hashtags</h4>
                          <p className="text-sm text-gray-600">
                            {challenge.hashtags?.join(' ') || 'No hashtags specified'}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">✅ Requirements</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {challenge.requirements?.map((req: string, index: number) => (
                              <li key={index}>• {req}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">💡 Tips</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {challenge.tips?.map((tip: string, index: number) => (
                              <li key={index}>• {tip}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">⚖️ Judging Criteria</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {challenge.judgingCriteria?.map((criteria: string, index: number) => (
                              <li key={index}>• {criteria}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="flex items-center justify-between pt-2 border-t">
                          <span className="text-sm font-medium text-hungryhub-dark">
                            Team Points: {challenge.rewards?.teamPoints || 0}
                          </span>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => setSelectedChallenge(challenge)}
                                >
                                  <Trophy className="h-3 w-3 mr-1" />
                                  Leaderboard
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2">
                                    <Trophy className="h-5 w-5 text-hungryhub-red" />
                                    {challenge.name} - Challenge Leaderboard
                                  </DialogTitle>
                                </DialogHeader>
                                
                                {challengeLoading ? (
                                  <div className="text-center p-8">Loading challenge data...</div>
                                ) : challengeLeaderboard ? (
                                  <div className="space-y-6">
                                    {/* Team Leaderboard */}
                                    <div>
                                      <h3 className="text-lg font-semibold mb-4">Team Rankings</h3>
                                      <div className="space-y-3">
                                        {challengeLeaderboard.leaderboard.map((team, index) => (
                                          <div key={team.department} className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                                            index === 0 ? 'bg-yellow-50 border-yellow-300' :
                                            index === 1 ? 'bg-gray-50 border-gray-300' :
                                            index === 2 ? 'bg-orange-50 border-orange-300' :
                                            'bg-white border-gray-200'
                                          }`}>
                                            <div className="flex items-center gap-3">
                                              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                                                index === 0 ? 'bg-yellow-500 text-white' :
                                                index === 1 ? 'bg-gray-500 text-white' :
                                                index === 2 ? 'bg-orange-500 text-white' :
                                                'bg-gray-200 text-gray-700'
                                              }`}>
                                                {index + 1}
                                              </div>
                                              <span className="font-medium">{team.department}</span>
                                            </div>
                                            <div className="text-right">
                                              <div className="font-bold text-hungryhub-red">
                                                {team.totalPoints || 0} pts
                                              </div>
                                              <div className="text-sm text-gray-600">
                                                {team.totalPosts} posts • {team.totalViews || 0} views
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                        {challengeLeaderboard.leaderboard.length === 0 && (
                                          <p className="text-center text-gray-500 py-8">
                                            No submissions yet for this challenge
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    {/* Challenge Posts */}
                                    <div>
                                      <h3 className="text-lg font-semibold mb-4">All Posts</h3>
                                      <div className="space-y-3 max-h-96 overflow-y-auto">
                                        {challengeLeaderboard.posts.map((post) => (
                                          <div key={post.id} className="border rounded-lg p-4 hover:bg-gray-50">
                                            <div className="flex justify-between items-start">
                                              <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                  <Badge variant="outline" className="capitalize">
                                                    {post.platform}
                                                  </Badge>
                                                  <Badge variant="secondary">
                                                    {post.contentType}
                                                  </Badge>
                                                  <Badge 
                                                    variant={post.status === 'approved' ? 'default' : 
                                                           post.status === 'rejected' ? 'destructive' : 'secondary'}
                                                  >
                                                    {post.status}
                                                  </Badge>
                                                </div>
                                                <h4 className="font-medium text-hungryhub-dark">
                                                  {post.userName} ({post.department})
                                                </h4>
                                                <p className="text-sm text-gray-600">
                                                  {new Date(post.createdAt).toLocaleDateString()}
                                                </p>
                                              </div>
                                              <div className="text-right">
                                                <div className="text-lg font-bold text-hungryhub-red">
                                                  {post.points} pts
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                  {post.views} views
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                  <a 
                                                    href={post.postUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                                                  >
                                                    <ExternalLink className="h-3 w-3" />
                                                    View Post
                                                  </a>
                                                  <Dialog>
                                                    <DialogTrigger asChild>
                                                      <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
                                                        📊 See Point Details
                                                      </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="max-w-md">
                                                      <DialogHeader>
                                                        <DialogTitle>Point Breakdown</DialogTitle>
                                                      </DialogHeader>
                                                      <div className="space-y-3">
                                                        <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                                          <span className="font-semibold text-blue-800">Content Type:</span>
                                                          <span className="capitalize bg-blue-100 px-2 py-1 rounded text-blue-800">
                                                            {post.contentType} Post
                                                          </span>
                                                        </div>
                                                        
                                                        <div className="space-y-2">
                                                          <div className="flex justify-between">
                                                            <span>Base Points:</span>
                                                            <span className="font-medium">50 points</span>
                                                          </div>
                                                          <div className="flex justify-between">
                                                            <span>Views ({post.views.toLocaleString()}):</span>
                                                            <span className="font-medium">{Math.floor(post.views * 0.1)} points</span>
                                                          </div>
                                                          <div className="flex justify-between">
                                                            <span>Engagement Bonus:</span>
                                                            <span className="font-medium">{Math.max(0, post.points - 50 - Math.floor(post.views * 0.1))} points</span>
                                                          </div>
                                                          <hr className="my-2" />
                                                          <div className="flex justify-between text-lg font-bold text-hungryhub-red">
                                                            <span>Total Points:</span>
                                                            <span>{post.points} points</span>
                                                          </div>
                                                        </div>
                                                        
                                                        <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                                                          <strong>Calculation:</strong> Base Points + (Views × 0.1) + Engagement Bonus
                                                        </div>
                                                      </div>
                                                    </DialogContent>
                                                  </Dialog>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                        {challengeLeaderboard.posts.length === 0 && (
                                          <p className="text-center text-gray-500 py-8">
                                            No posts submitted for this challenge yet
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ) : null}
                              </DialogContent>
                            </Dialog>
                            <Badge className={`${
                              getWeekStatus(selectedWeek) === 'current' 
                                ? 'bg-green-100 text-green-800 border-green-300'
                                : getWeekStatus(selectedWeek) === 'past'
                                ? 'bg-gray-100 text-gray-800 border-gray-300'
                                : 'bg-blue-100 text-blue-800 border-blue-300'
                            }`}>
                              {getWeekStatus(selectedWeek) === 'current' ? 'Active' : 
                               getWeekStatus(selectedWeek) === 'past' ? 'Completed' : 'Upcoming'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {(!weekChallenges || weekChallenges.length === 0) && (
                  <div className="col-span-full text-center py-12">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">
                      No Challenges Available
                    </h3>
                    <p className="text-gray-500">
                      Challenges for this week are not yet available.
                    </p>
                  </div>
                )}
              </div>

              {/* Show posts for past challenges */}
              {getWeekStatus(selectedWeek) === 'past' && posts && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold text-hungryhub-dark mb-4 flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    This Week's Challenge Posts
                  </h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {posts
                      .filter((post: Post) => 
                        weekChallenges?.some((challenge: any) => challenge.id === post.challengeId)
                      )
                      .slice(0, 6)
                      .map((post: Post) => (
                        <Card key={post.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="pt-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-hungryhub-dark mb-1">
                                  {users?.find(u => u.id === post.userId)?.email?.split('@')[0] || 'Anonymous'}
                                </p>
                                <Badge className={`text-xs ${
                                  post.status === 'approved' 
                                    ? 'bg-green-100 text-green-800' 
                                    : post.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {post.status}
                                </Badge>
                              </div>
                              {post.socialMediaUrl && (
                                <Button variant="ghost" size="sm" asChild>
                                  <a href={post.socialMediaUrl} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              )}
                            </div>
                            {post.description && (
                              <p className="text-xs text-gray-600 line-clamp-2">
                                {post.description}
                              </p>
                            )}
                            <div className="mt-2 text-xs text-gray-500">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                  {posts.filter((post: Post) => 
                    weekChallenges?.some((challenge: any) => challenge.id === post.challengeId)
                  ).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No posts submitted for this week's challenges yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Weekly Prizes Preview */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-xl font-bold text-hungryhub-dark mb-4">🏅 This Week's Prizes</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {weeklyPrizes.slice(0, 3).map((prize) => (
                <Card key={prize.id} className="border-gray-200">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs`}>
                        {VALUE_ICONS[prize.value as keyof typeof VALUE_ICONS]} {prize.value}
                      </Badge>
                      {prize.isDistributed ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Clock className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                    <h4 className="font-medium text-sm mb-1">{prize.name}</h4>
                    <p className="text-xs text-gray-600">{prize.howToWin}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => {
              const tabsList = document.querySelector('[value="calendar"]') as HTMLElement;
              if (tabsList) tabsList.click();
            }}>
              View All Prizes →
            </Button>
          </div>
        </TabsContent>

        {/* Prize Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          {/* Week Selector */}
          <div className="flex items-center justify-center gap-4">
            <span className="text-sm font-medium">Select Week:</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((week) => (
                <Button
                  key={week}
                  variant={selectedWeek === week ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedWeek(week)}
                  className={selectedWeek === week ? "bg-hungryhub-red" : ""}
                >
                  Week {week}
                </Button>
              ))}
            </div>
          </div>

          {/* Weekly Prizes Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklyPrizes.map((prize) => (
              <Card key={prize.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight mb-2">{prize.name}</CardTitle>
                      <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs`}>
                        {VALUE_ICONS[prize.value as keyof typeof VALUE_ICONS]} {prize.value}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {prize.isDistributed ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">How to Win:</p>
                      <p className="text-sm text-gray-600">{prize.howToWin}</p>
                    </div>
                    
                    {prize.isDistributed && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-xs text-green-800 font-medium">
                          ✅ Distributed on {new Date(prize.distributedAt!).toLocaleDateString()}
                        </p>
                        {prize.notes && (
                          <p className="text-xs text-green-700 mt-1">{prize.notes}</p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Special Prizes */}
          {specialPrizes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-hungryhub-dark mb-4">Special Achievements</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {specialPrizes.map((prize) => (
                  <Card key={prize.id} className="hover:shadow-lg transition-shadow border-purple-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg leading-tight mb-2">{prize.name}</CardTitle>
                          <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-xs">
                            ⭐ Special
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          {prize.isDistributed ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <Clock className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">How to Win:</p>
                          <p className="text-sm text-gray-600">{prize.howToWin}</p>
                        </div>
                        
                        {prize.isDistributed && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-xs text-green-800 font-medium">
                              ✅ Distributed on {new Date(prize.distributedAt!).toLocaleDateString()}
                            </p>
                            {prize.notes && (
                              <p className="text-xs text-green-700 mt-1">{prize.notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Admin Manager Tab - Only for Admin */}
        {isAdmin && <TabsContent value="admin" className="space-y-6">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-800 mb-2">Admin Prize Distribution</h3>
            <p className="text-sm text-orange-700">
              Use this section to manually distribute prizes to winners. Select a prize and assign it to a user or team.
            </p>
          </div>

          {/* Undistributed Prizes */}
          <div>
            <h2 className="text-xl font-bold text-hungryhub-dark mb-4">Pending Distributions</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPrizes?.filter(p => !p.isDistributed).map((prize) => (
                <Card key={prize.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base leading-tight mb-2">{prize.name}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs`}>
                            {VALUE_ICONS[prize.value as keyof typeof VALUE_ICONS]} {prize.value}
                          </Badge>
                          {prize.distributionWeek && (
                            <Badge variant="outline" className="text-xs">
                              Week {prize.distributionWeek}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-3">{prize.howToWin}</p>
                    <Dialog open={distributionDialog?.id === prize.id} onOpenChange={(open) => !open && setDistributionDialog(null)}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={() => setDistributionDialog(prize)}
                        >
                          <Gift className="h-4 w-4 mr-2" />
                          Distribute Prize
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Distribute: {prize.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium mb-2 block">Select Winner Type</label>
                            <Select 
                              value={selectedWinner?.type} 
                              onValueChange={(type) => setSelectedWinner(type === 'user' || type === 'team' ? { type, id: 0 } : null)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Choose user or team" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">Individual User</SelectItem>
                                <SelectItem value="team">Team</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {selectedWinner?.type === 'user' && (
                            <div>
                              <label className="text-sm font-medium mb-2 block">Select User</label>
                              <Select 
                                value={selectedWinner.id.toString()} 
                                onValueChange={(id) => setSelectedWinner({ type: 'user', id: parseInt(id) })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose user" />
                                </SelectTrigger>
                                <SelectContent>
                                  {users?.map((user) => (
                                    <SelectItem key={user.id} value={user.id.toString()}>
                                      {user.fullName} ({user.department})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {selectedWinner?.type === 'team' && (
                            <div>
                              <label className="text-sm font-medium mb-2 block">Select Team</label>
                              <Select 
                                value={selectedWinner.id.toString()} 
                                onValueChange={(id) => setSelectedWinner({ type: 'team', id: parseInt(id) })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose team" />
                                </SelectTrigger>
                                <SelectContent>
                                  {teams?.map((team) => (
                                    <SelectItem key={team.id} value={team.id.toString()}>
                                      {team.name} ({team.memberCount} members)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div>
                            <label className="text-sm font-medium mb-2 block">Notes (optional)</label>
                            <Textarea
                              value={distributionNotes}
                              onChange={(e) => setDistributionNotes(e.target.value)}
                              placeholder="Add any notes about this prize distribution..."
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button 
                              onClick={handleDistribute}
                              disabled={!selectedWinner || selectedWinner.id === 0 || distributePrizeMutation.isPending}
                              className="flex-1"
                            >
                              {distributePrizeMutation.isPending ? "Distributing..." : "Confirm Distribution"}
                            </Button>
                            <Button variant="outline" onClick={() => setDistributionDialog(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Distributed Prizes Summary */}
          <div className="mt-8">
            <h2 className="text-xl font-bold text-hungryhub-dark mb-4">Distributed Prizes</h2>
            <div className="grid gap-4">
              {allPrizes?.filter(p => p.isDistributed).map((prize) => (
                <Card key={prize.id} className="bg-green-50 border-green-200">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{prize.name}</h4>
                        <p className="text-sm text-gray-600">{prize.howToWin}</p>
                        {prize.notes && (
                          <p className="text-sm text-green-700 mt-1">{prize.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800 border-green-300">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Distributed
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(prize.distributedAt!).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>}
      </Tabs>
    </div>
  );
}