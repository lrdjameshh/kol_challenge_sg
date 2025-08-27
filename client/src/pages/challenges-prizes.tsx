import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, TrophyIcon, TargetIcon, Calendar, Trophy, Gift, Users, Clock, CheckCircle, XCircle, ExternalLink, Eye, ArrowLeft } from "lucide-react";

// Utility function to render text with clickable links
const renderTextWithLinks = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  
  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 underline inline-flex items-center gap-1"
        >
          {part}
          <ExternalLink className="w-3 h-3" />
        </a>
      );
    }
    return part;
  });
};
import { Prize, User, Department, Post, Challenge } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { PointDetailsDialog } from "@/components/PointDetailsDialog";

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
    engagements: number;
    socialAccountId?: number;
    status: string;
    createdAt: string;
    customDescription?: string;
    restaurantName?: string;
    photoUrl?: string;
  }>;
  leaderboard: Array<{
    department: string;
    totalPosts: number;
    totalPoints: number;
    totalViews: number;
  }>;
}

interface ChallengeSnapshot {
  id: number;
  challengeId: number;
  challengeName: string;
  week: number;
  teamName: string;
  totalPosts: number;
  totalPoints: number;
  totalViews: number;
  memberCount: number;
  topPostUrl?: string;
  topPostPoints?: number;
  snapshotDate: string;
}

interface CurrentWeekLeaderboardProps {
  weekChallenges: Challenge[];
}

function CurrentWeekLeaderboard({ weekChallenges }: CurrentWeekLeaderboardProps) {
  const [combinedLeaderboard, setCombinedLeaderboard] = useState<{
    teamRankings: Array<{
      department: string;
      totalPosts: number;
      totalPoints: number;
      totalViews: number;
    }>;
    allPosts: Array<{
      id: number;
      userName: string;
      department: string;
      platform: string;
      postUrl: string;
      contentType: string;
      points: number;
      views: number;
      engagements: number;
      socialAccountId?: number;
      status: string;
      createdAt: string;
      challengeName: string;
      customDescription?: string;
      restaurantName?: string;
      photoUrl?: string;
    }>;
  }>({ teamRankings: [], allPosts: [] });
  
  const [loading, setLoading] = useState(true);
  const [showPhotosOnly, setShowPhotosOnly] = useState(false);

  useEffect(() => {
    const fetchCombinedData = async () => {
      if (!weekChallenges || weekChallenges.length === 0) return;
      
      setLoading(true);
      try {
        // Fetch leaderboard data for all challenges in the current week
        const leaderboardPromises = weekChallenges.map(challenge =>
          fetch(`/api/challenges/${challenge.id}/leaderboard`).then(res => res.json())
        );
        
        const leaderboards = await Promise.all(leaderboardPromises);
        
        // Combine all posts from all challenges
        const allPosts = leaderboards.flatMap((lb, index) => 
          lb.posts.map((post: any) => ({
            ...post,
            challengeName: weekChallenges[index].name
          }))
        );
        
        // Calculate combined team rankings
        const teamStats = new Map<string, {
          totalPosts: number;
          totalPoints: number;
          totalViews: number;
        }>();
        
        allPosts.forEach(post => {
          if (post.status !== 'rejected' && post.department) {
            const existing = teamStats.get(post.department) || { totalPosts: 0, totalPoints: 0, totalViews: 0 };
            teamStats.set(post.department, {
              totalPosts: existing.totalPosts + 1,
              totalPoints: existing.totalPoints + (post.points || 0),
              totalViews: existing.totalViews + (post.views || 0)
            });
          }
        });
        
        const teamRankings = Array.from(teamStats.entries())
          .map(([department, stats]) => ({
            department,
            ...stats
          }))
          .sort((a, b) => b.totalPoints - a.totalPoints);
        
        setCombinedLeaderboard({
          teamRankings,
          allPosts: allPosts.sort((a, b) => b.points - a.points)
        });
      } catch (error) {
        console.error('Error fetching combined leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCombinedData();
  }, [weekChallenges]);

  if (loading) {
    return <div className="text-center p-8">Loading combined leaderboard data...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Combined Team Rankings */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Team Rankings (All Challenges)</h3>
        <div className="space-y-3">
          {combinedLeaderboard.teamRankings.map((team, index) => (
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
          {combinedLeaderboard.teamRankings.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No submissions yet for this week's challenges
            </p>
          )}
        </div>
      </div>

      {/* All Posts from All Challenges */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">All Posts This Week</h3>
          <div className="flex items-center gap-2">
            <Button
              variant={showPhotosOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setShowPhotosOnly(!showPhotosOnly)}
              className={showPhotosOnly ? "bg-hungryhub-red hover:bg-hungryhub-red/90" : ""}
            >
              📷 Photos Only
            </Button>
          </div>
        </div>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {combinedLeaderboard.allPosts
            .filter(post => showPhotosOnly ? (post.contentType === 'photo' || post.photoUrl) : true)
            .map((post) => (
            <div key={`${post.id}-${post.challengeName}`} className="border rounded-lg p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {post.challengeName}
                    </Badge>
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
                  <p className="text-sm text-gray-600 mb-2">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  {post.customDescription && (
                    <p className="text-sm text-gray-700 mb-2 italic">
                      "{post.customDescription}"
                    </p>
                  )}
                  {post.restaurantName && (
                    <p className="text-sm text-hungryhub-red font-medium">
                      📍 {post.restaurantName}
                    </p>
                  )}
                </div>
                
                {/* Photo thumbnail for photo posts or posts with photoUrl */}
                {(post.contentType === 'photo' || post.photoUrl) && post.photoUrl && (
                  <div className="flex-shrink-0">
                    <img 
                      src={post.photoUrl} 
                      alt="Post photo" 
                      className="w-20 h-20 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => window.open(post.photoUrl, '_blank')}
                    />
                  </div>
                )}
                
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-bold text-hungryhub-red">
                    {post.points} pts
                  </div>
                  <div className="text-sm text-gray-600">
                    {post.views} views • {post.engagements || 0} engagements
                  </div>
                  <div className="flex flex-col gap-1">
                    {post.postUrl && (
                      <a 
                        href={post.postUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        <ExternalLink className="h-3 w-3" />
                        View Post
                      </a>
                    )}
                    <PointDetailsDialog 
                      post={{
                        id: post.id,
                        contentType: post.contentType,
                        views: post.views,
                        engagements: post.engagements,
                        points: post.points,
                        socialAccountId: post.socialAccountId
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {combinedLeaderboard.allPosts.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No posts submitted yet for this week's challenges
            </p>
          )}
        </div>
      </div>
    </div>
  );
}



// Helper function to check if a week's challenges should be visible
function isWeekVisible(week: number): boolean {
  const now = new Date();
  const bangkokTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Bangkok"}));
  
  // Campaign starts August 1, 2025 (Thursday) - challenges run Wednesday to Wednesday
  const campaignStart = new Date('2025-08-01T00:00:00+07:00'); // Bangkok timezone
  
  // Calculate when the specific week's challenges should be revealed (Tuesday midnight)
  // Week 1 challenges revealed on Tuesday August 6, 2025 at midnight (for Wednesday start)
  const firstTuesdayReveal = new Date('2025-08-06T00:00:00+07:00'); // First Tuesday reveal
  
  // Calculate the reveal time for this specific week (every Tuesday at midnight)
  const tuesdayRevealTime = new Date(firstTuesdayReveal);
  tuesdayRevealTime.setDate(tuesdayRevealTime.getDate() + (week - 1) * 7);
  
  return bangkokTime >= tuesdayRevealTime;
}

function getWeekStatus(week: number): 'past' | 'current' | 'future' {
  const now = new Date();
  const bangkokTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Bangkok"}));
  
  // Define actual week end dates based on challenge schedules
  const weekEndDates: Record<number, Date> = {
    1: new Date('2025-08-07T23:59:59+07:00'), // Week 1 ended Aug 7
    2: new Date('2025-08-19T23:59:59+07:00'), // Week 2 ends Aug 19
    3: new Date('2025-08-26T23:59:59+07:00'), // Week 3 ends Aug 26 (estimate)
    4: new Date('2025-09-02T23:59:59+07:00'), // Week 4 ends Sep 2 (estimate)
    5: new Date('2025-09-09T23:59:59+07:00'), // Week 5 ends Sep 9 (estimate)
    6: new Date('2025-09-16T23:59:59+07:00'), // Week 6 ends Sep 16 (estimate)
    7: new Date('2025-09-23T23:59:59+07:00'), // Week 7 ends Sep 23 (estimate)
  };
  
  const weekStartDates: Record<number, Date> = {
    1: new Date('2025-08-01T00:00:00+07:00'), // Week 1 started Aug 1
    2: new Date('2025-08-08T00:00:00+07:00'), // Week 2 started Aug 8
    3: new Date('2025-08-20T00:00:00+07:00'), // Week 3 starts Aug 20
    4: new Date('2025-08-27T00:00:00+07:00'), // Week 4 starts Aug 27 (estimate)
    5: new Date('2025-09-03T00:00:00+07:00'), // Week 5 starts Sep 3 (estimate)
    6: new Date('2025-09-10T00:00:00+07:00'), // Week 6 starts Sep 10 (estimate)
    7: new Date('2025-09-17T00:00:00+07:00'), // Week 7 starts Sep 17 (estimate)
  };
  
  const weekStart = weekStartDates[week];
  const weekEnd = weekEndDates[week];
  
  if (!weekStart || !weekEnd) return 'future';
  
  if (bangkokTime < weekStart) return 'future';
  if (bangkokTime > weekEnd) return 'past';
  return 'current';
}

// Helper function to get the current week for prize distribution (Wednesday schedule)
function getCurrentDistributionWeek(): number {
  const now = new Date();
  const bangkokTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Bangkok"}));
  
  // Week 1 starts on Wednesday August 7, 2025
  const firstWednesday = new Date('2025-08-07T00:00:00+07:00');
  
  // If we're before the first Wednesday, return week 0 (pre-campaign)
  if (bangkokTime < firstWednesday) return 0;
  
  // Calculate which week we're in
  const timeDiff = bangkokTime.getTime() - firstWednesday.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const currentWeek = Math.floor(daysDiff / 7) + 1;
  
  // Cap at week 7 (campaign end)
  return Math.min(currentWeek, 7);
}

export default function ChallengesPrizes() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [distributionDialog, setDistributionDialog] = useState<Prize | null>(null);
  const [selectedWinner, setSelectedWinner] = useState<{ type: 'user' | 'team', id: number } | null>(null);
  const [distributionNotes, setDistributionNotes] = useState("");
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { t } = useLanguage();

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

  const { data: weekChallenges } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges/week", selectedWeek],
  });

  const { data: posts } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: challengeSnapshots } = useQuery<ChallengeSnapshot[]>({
    queryKey: ["/api/challenges/snapshots", selectedWeek],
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
{t(challenge.type === 'Primary Challenge' ? 'primaryChallenge' : 'bonusChallenge')}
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
          🎯 {t('challengesAndPrizes')}
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          {t('challengesDescription')}
        </p>
      </div>

      <Tabs defaultValue="challenges" className="space-y-6">
        <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="challenges">{t('weeklyChallenges')}</TabsTrigger>
          <TabsTrigger value="calendar">{t('prizeCalendar')}</TabsTrigger>
          {isAdmin && <TabsTrigger value="admin">{t('adminManager')}</TabsTrigger>}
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

          {/* Week Selector with Current Challenge Leaderboard Button */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <span className="text-sm font-medium">Select Week:</span>
            <div className="flex gap-2 flex-wrap">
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
            
            {/* Current Challenge Leaderboard Button - only show for current week */}
            {getWeekStatus(selectedWeek) === 'current' && weekChallenges && weekChallenges.length > 0 && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button 
                    variant="default" 
                    className="bg-hungryhub-red hover:bg-hungryhub-red/90 text-white"
                  >
                    <Trophy className="h-4 w-4 mr-2" />
                    Current Week Leaderboard
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-hungryhub-red" />
                      Week {selectedWeek} - Combined Challenge Leaderboard
                    </DialogTitle>
                  </DialogHeader>
                  <CurrentWeekLeaderboard weekChallenges={weekChallenges} />
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Champion Celebration Banner for Week 3 */}
          {selectedWeek === 3 && (
            <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-lg border-2 border-yellow-600">
              <div className="flex items-center justify-center gap-4 mb-4">
                <Trophy className="h-10 w-10 text-yellow-200" />
                <div className="text-center">
                  <h2 className="text-3xl font-bold mb-2">🏆 Challenge Champions! 🏆</h2>
                  <p className="text-lg opacity-90">
                    Week 3 - All you can eat & Let's Go Viral Winners
                  </p>
                </div>
                <Trophy className="h-10 w-10 text-yellow-200" />
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-lg bg-yellow-600/30 border-2 border-yellow-300">
                  <div className="text-2xl mb-2">🥇</div>
                  <h3 className="font-bold text-lg">Marketing team</h3>
                  <p className="text-sm opacity-90 mb-1">11,500 points</p>
                  <p className="text-xs opacity-75">1 post • 4 members</p>
                </div>
                <div className="p-4 rounded-lg bg-white/20 border border-white/30">
                  <div className="text-2xl mb-2">🥈</div>
                  <h3 className="font-bold text-lg">Sit team</h3>
                  <p className="text-sm opacity-90 mb-1">9,280 points</p>
                  <p className="text-xs opacity-75">2 posts • 2 members</p>
                </div>
                <div className="p-4 rounded-lg bg-orange-600/30 border border-orange-300">
                  <div className="text-2xl mb-2">🥉</div>
                  <h3 className="font-bold text-lg">Sales Team</h3>
                  <p className="text-sm opacity-90 mb-1">3,150 points</p>
                  <p className="text-xs opacity-75">3 posts • 3 members</p>
                </div>
              </div>
              
              <div className="text-center mt-4">
                <p className="text-lg font-semibold">
                  Congratulations to <span className="text-yellow-200 font-bold">Marketing team</span> for winning Week 3 
                  with an incredible <span className="font-bold">11,500 points</span>!
                </p>
                <p className="text-sm opacity-90 mt-1">
                  Outstanding performance across both All you can eat and Let's Go Viral challenges! 🎉
                </p>
              </div>
            </div>
          )}

          {/* Champion Celebration Banner for Completed Weeks */}
          {(selectedWeek === 1 || selectedWeek === 2) && getWeekStatus(selectedWeek) === 'past' && challengeSnapshots && challengeSnapshots.length > 0 && (
            <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-lg border-2 border-yellow-600">
              <div className="flex items-center justify-center gap-4 mb-4">
                <Trophy className="h-10 w-10 text-yellow-200" />
                <div className="text-center">
                  <h2 className="text-3xl font-bold mb-2">🏆 Challenge Champions! 🏆</h2>
                  <p className="text-lg opacity-90">
                    Week {selectedWeek} - {selectedWeek === 1 ? 'Repost Remix Relay Winners' : 'Storytellers & Underdog Challenge Winners'}
                  </p>
                </div>
                <Trophy className="h-10 w-10 text-yellow-200" />
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 text-center">
                {challengeSnapshots
                  .sort((a, b) => b.totalPoints - a.totalPoints)
                  .slice(0, 3)
                  .map((snapshot, index) => (
                  <div key={snapshot.id} className={`p-4 rounded-lg ${
                    index === 0 ? 'bg-yellow-600/30 border-2 border-yellow-300' :
                    index === 1 ? 'bg-white/20 border border-white/30' :
                    'bg-orange-600/30 border border-orange-300'
                  }`}>
                    <div className="text-2xl mb-2">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </div>
                    <h3 className="font-bold text-lg">{snapshot.teamName}</h3>
                    <p className="text-sm opacity-90 mb-1">
                      {snapshot.totalPoints?.toLocaleString()} points
                    </p>
                    <p className="text-xs opacity-75">
                      {snapshot.totalPosts} posts • {snapshot.memberCount} members
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="text-center mt-4">
                <p className="text-lg font-semibold">
                  {selectedWeek === 1 ? (
                    <>
                      Congratulations to <span className="text-yellow-200 font-bold">Sit team</span> for winning Week 1 
                      with an incredible <span className="font-bold">880,460 points</span>!
                    </>
                  ) : (
                    <>
                      Congratulations to <span className="text-yellow-200 font-bold">Sales Team</span> for dominating Week 2 
                      with an outstanding <span className="font-bold">4,700 total points</span>!
                    </>
                  )}
                </p>
                <p className="text-sm opacity-90 mt-1">
                  {selectedWeek === 1 ? 
                    'Amazing teamwork from everyone who participated in our first challenge! 🎉' :
                    'Exceptional performance across both Storytellers and Underdog challenges! 🎉'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Individual Excellence Award for Week 3 */}
          {selectedWeek === 3 && (
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 rounded-xl p-4 text-white shadow-lg border-2 border-blue-400">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="text-2xl">⭐</div>
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-1">⭐ Rising Star Award!</h3>
                  <p className="text-sm opacity-90">Individual Excellence Award</p>
                </div>
                <div className="text-2xl">⭐</div>
              </div>
              
              <div className="text-center">
                <div className="inline-block bg-white/20 rounded-lg p-3 border border-white/30">
                  <div className="w-16 h-16 mx-auto mb-2 rounded-full overflow-hidden border-2 border-white/30 bg-gray-300 flex items-center justify-center">
                    <div className="text-2xl">👨‍💼</div>
                  </div>
                  <h4 className="font-bold text-lg">Phanudet Tepa</h4>
                  <p className="text-sm opacity-90">Marketing team • Viral Content Champion</p>
                  <p className="text-xs opacity-75">
                    Highest single post: 4,000 points • 120.7K views
                  </p>
                </div>
              </div>
              
              <div className="text-center mt-3">
                <p className="text-sm font-medium">
                  Congratulations to <span className="text-blue-200 font-bold">Phanudet Tepa</span> for earning the Rising Star Award 
                  with the <span className="font-bold">highest-performing single post (4,000 points)</span> this week!
                </p>
              </div>
            </div>
          )}

          {/* Secondary Challenge Winner - Most Active Team / Rising Star Award */}
          {(selectedWeek === 1 || selectedWeek === 2) && getWeekStatus(selectedWeek) === 'past' && challengeSnapshots && challengeSnapshots.length > 0 && (
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 rounded-xl p-4 text-white shadow-lg border-2 border-blue-400">
              <div className="flex items-center justify-center gap-3 mb-3">
                {selectedWeek === 1 ? (
                  <TargetIcon className="h-8 w-8 text-blue-200" />
                ) : (
                  <div className="text-2xl">⭐</div>
                )}
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-1">
                    {selectedWeek === 1 ? '🎯 Most Active Team Award!' : '⭐ Rising Star Award!'}
                  </h3>
                  <p className="text-sm opacity-90">
                    {selectedWeek === 1 ? 'Secondary Challenge Winner' : 'Individual Excellence Award'}
                  </p>
                </div>
                {selectedWeek === 1 ? (
                  <TargetIcon className="h-8 w-8 text-blue-200" />
                ) : (
                  <div className="text-2xl">⭐</div>
                )}
              </div>
              
              <div className="text-center">
                <div className="inline-block bg-white/20 rounded-lg p-3 border border-white/30">
                  {selectedWeek === 1 ? (
                    <>
                      <div className="text-lg mb-1">📊</div>
                      <h4 className="font-bold text-lg">Marketing team</h4>
                      <p className="text-sm opacity-90">13 posts submitted (until Aug 12)</p>
                      <p className="text-xs opacity-75">
                        Most content created • {challengeSnapshots.find(s => s.teamName === 'Marketing team')?.memberCount || 13} members
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 mx-auto mb-2 rounded-full overflow-hidden border-2 border-white/30">
                        <img 
                          src="/objects/uploads/17a65954-040a-4847-aea7-8aaeb59cb963" 
                          alt="Isariya Trakulhoon (Dew)"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h4 className="font-bold text-lg">Isariya Trakulhoon (Dew)</h4>
                      <p className="text-sm opacity-90">PPT Team • Video Content Champion</p>
                      <p className="text-xs opacity-75">
                        Most videos posted: 12 total • 5,200 points earned
                      </p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="text-center mt-3">
                <p className="text-sm font-medium">
                  {selectedWeek === 1 ? (
                    <>
                      Congratulations to <span className="text-blue-200 font-bold">Marketing team</span> for being our most active participants 
                      with <span className="font-bold">13 posts</span> submitted across all challenges!
                    </>
                  ) : (
                    <>
                      Congratulations to <span className="text-blue-200 font-bold">Isariya Trakulhoon (Dew)</span> for earning the Rising Star Award 
                      by posting the <span className="font-bold">most videos (12 total)</span> across both challenges!
                    </>
                  )}
                </p>
              </div>
            </div>
          )}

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
                New challenges will be revealed on Wednesday at midnight Bangkok time.
              </p>
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                Reveals Wednesday Midnight (Bangkok Time)
              </Badge>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {(weekChallenges || []).map((challenge) => (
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
                      <div className="text-gray-700 space-y-3">
                        {challenge.description.split('\n\n').map((paragraph: string, index: number) => (
                          <div key={index}>
                            {paragraph.includes('Ideas:') ? (
                              <div>
                                <h4 className="font-semibold text-hungryhub-dark mb-2">💡 Content Ideas:</h4>
                                <div className="space-y-2 ml-2">
                                  {paragraph.split('\n').slice(1).map((idea: string, ideaIndex: number) => {
                                    if (idea.trim()) {
                                      const [title, ...rest] = idea.split(':');
                                      return (
                                        <div key={ideaIndex} className="bg-gray-50 p-3 rounded-lg border-l-4 border-hungryhub-red">
                                          <h5 className="font-medium text-hungryhub-dark">{title.trim()}</h5>
                                          {rest.length > 0 && (
                                            <p className="text-sm text-gray-600 mt-1">{renderTextWithLinks(rest.join(':').trim())}</p>
                                          )}
                                        </div>
                                      );
                                    }
                                    return null;
                                  })}
                                </div>
                              </div>
                            ) : (
                              <p className="leading-relaxed">{renderTextWithLinks(paragraph)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">🏷️ Hashtags</h4>
                          <p className="text-sm text-gray-600">
                            {(() => {
                              try {
                                const hashtags = typeof challenge.hashtags === 'string' 
                                  ? JSON.parse(challenge.hashtags) 
                                  : challenge.hashtags;
                                return Array.isArray(hashtags) 
                                  ? hashtags.join(' ') 
                                  : 'No hashtags specified';
                              } catch (e) {
                                return 'No hashtags specified';
                              }
                            })()}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-sm text-hungryhub-dark mb-1">🛠️ Recommended Tools</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {(() => {
                              try {
                                const requirements = typeof challenge.requirements === 'string' 
                                  ? JSON.parse(challenge.requirements) 
                                  : challenge.requirements;
                                return Array.isArray(requirements) 
                                  ? requirements.map((req: string, index: number) => (
                                      <li key={index}>• {req}</li>
                                    ))
                                  : null;
                              } catch (e) {
                                return <li className="text-gray-400">• No tools specified</li>;
                              }
                            })()}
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
                                            <div className="flex justify-between items-start gap-4">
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
                                                <p className="text-sm text-gray-600 mb-2">
                                                  {new Date(post.createdAt).toLocaleDateString()}
                                                </p>
                                                {post.customDescription && (
                                                  <p className="text-sm text-gray-700 mb-2 italic">
                                                    "{post.customDescription}"
                                                  </p>
                                                )}
                                                {post.restaurantName && (
                                                  <p className="text-sm text-hungryhub-red font-medium">
                                                    📍 {post.restaurantName}
                                                  </p>
                                                )}
                                              </div>
                                              
                                              {/* Photo thumbnail for photo posts or posts with photoUrl */}
                                              {(post.contentType === 'photo' || post.photoUrl) && post.photoUrl && (
                                                <div className="flex-shrink-0">
                                                  <img 
                                                    src={post.photoUrl} 
                                                    alt="Post photo" 
                                                    className="w-20 h-20 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                                                    onClick={() => window.open(post.photoUrl, '_blank')}
                                                  />
                                                </div>
                                              )}
                                              
                                              <div className="text-right flex-shrink-0">
                                                <div className="text-lg font-bold text-hungryhub-red">
                                                  {post.points} pts
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                  {post.views} views
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                  {post.postUrl && (
                                                    <a 
                                                      href={post.postUrl} 
                                                      target="_blank" 
                                                      rel="noopener noreferrer"
                                                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                                                    >
                                                      <ExternalLink className="h-3 w-3" />
                                                      View Post
                                                    </a>
                                                  )}
                                                  <PointDetailsDialog post={post} />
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
                
                {(!weekChallenges || !Array.isArray(weekChallenges) || weekChallenges.length === 0) && (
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
                        (weekChallenges || []).some((challenge) => challenge.id === post.challengeId)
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
                              {post.postUrl && (
                                <Button variant="ghost" size="sm" asChild>
                                  <a href={post.postUrl} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              )}
                            </div>
                            {post.customDescription && (
                              <p className="text-xs text-gray-600 line-clamp-2">
                                {post.customDescription}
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
                    (weekChallenges || []).some((challenge) => challenge.id === post.challengeId)
                  ).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No posts submitted for this week's challenges yet.
                    </div>
                  )}
                </div>
              )}

              {/* Weekly Challenge Snapshot for Completed Weeks */}
              {getWeekStatus(selectedWeek) === 'past' && challengeSnapshots && challengeSnapshots.length > 0 && (
                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-2 mb-6">
                    <Trophy className="h-6 w-6 text-yellow-600" />
                    <h3 className="text-2xl font-bold text-hungryhub-dark">
                      Week {selectedWeek} Final Results
                    </h3>
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      Completed
                    </Badge>
                  </div>
                  
                  <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
                    <CardHeader>
                      <CardTitle className="text-lg text-hungryhub-dark">
                        Team Performance Snapshot - {challengeSnapshots[0]?.challengeName}
                      </CardTitle>
                      <p className="text-sm text-gray-600">
                        Final standings captured on {new Date(challengeSnapshots[0]?.snapshotDate).toLocaleDateString()}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {challengeSnapshots
                          .sort((a, b) => b.totalPoints - a.totalPoints)
                          .map((snapshot, index) => (
                          <div key={snapshot.id} className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                            index === 0 ? 'bg-yellow-100 border-yellow-400' :
                            index === 1 ? 'bg-gray-100 border-gray-400' :
                            index === 2 ? 'bg-orange-100 border-orange-400' :
                            'bg-white border-gray-300'
                          }`}>
                            <div className="flex items-center gap-3">
                              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                                index === 0 ? 'bg-yellow-500 text-white' :
                                index === 1 ? 'bg-gray-500 text-white' :
                                index === 2 ? 'bg-orange-500 text-white' :
                                'bg-blue-500 text-white'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-semibold text-hungryhub-dark">{snapshot.teamName}</h4>
                                <p className="text-sm text-gray-600">
                                  {snapshot.memberCount} members
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-6 text-sm">
                              <div className="text-center">
                                <div className="font-semibold text-hungryhub-dark">
                                  {snapshot.totalPosts?.toLocaleString() || 0}
                                </div>
                                <div className="text-gray-500">Posts</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-green-600">
                                  {snapshot.totalPoints?.toLocaleString() || 0}
                                </div>
                                <div className="text-gray-500">Points</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-blue-600">
                                  {snapshot.totalViews?.toLocaleString() || 0}
                                </div>
                                <div className="text-gray-500">Views</div>
                              </div>
                              {snapshot.topPostUrl && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                  className="ml-2"
                                >
                                  <a
                                    href={snapshot.topPostUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <Eye className="h-3 w-3 mr-1" />
                                    Top Post
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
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
              {[1, 2, 3, 4, 5, 6, 7].map((week) => {
                const currentWeek = getCurrentDistributionWeek();
                const isAvailable = week <= currentWeek;
                const isCurrent = week === currentWeek;
                
                return (
                  <Button
                    key={week}
                    variant={selectedWeek === week ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedWeek(week)}
                    className={`${selectedWeek === week ? "bg-hungryhub-red" : ""} ${
                      isCurrent ? "ring-2 ring-green-400" : ""
                    } ${!isAvailable ? "opacity-50" : ""}`}
                    title={
                      !isAvailable ? "Week not yet available" :
                      isCurrent ? "Current week" : ""
                    }
                  >
                    Week {week}
                    {isCurrent && <span className="ml-1 text-xs">●</span>}
                  </Button>
                );
              })}
            </div>
          </div>
          
          <div className="text-center text-sm text-gray-600">
            Current distribution week: <strong>{getCurrentDistributionWeek()}</strong> 
            {getCurrentDistributionWeek() === 0 && " (Campaign not yet started)"}
            <span className="ml-2">• Challenges revealed Tuesday midnight, prizes on Wednesday schedule</span>
          </div>

          {/* Weekly Prizes Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklyPrizes.map((prize) => (
              <Card key={prize.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight mb-2">{prize.name}</CardTitle>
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
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Distribution Schedule:</strong> Prizes are available for distribution based on the Wednesday-to-Wednesday challenge cycle. 
                Current distribution week: {getCurrentDistributionWeek()} 
                {getCurrentDistributionWeek() === 0 && " (Pre-campaign)"}
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPrizes?.filter(p => {
                // Only show undistributed prizes
                if (p.isDistributed) return false;
                
                // Always show special prizes (no distribution week)
                if (!p.distributionWeek) return true;
                
                // Show weekly prizes only if their week has started (Wednesday schedule)
                const currentWeek = getCurrentDistributionWeek();
                return p.distributionWeek <= currentWeek;
              }).map((prize) => (
                <Card key={prize.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base leading-tight mb-2">{prize.name}</CardTitle>
                        <div className="flex items-center gap-2">
                          {prize.distributionWeek ? (
                            <Badge variant="outline" className="text-xs">
                              Week {prize.distributionWeek}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-300">
                              Special Prize
                            </Badge>
                          )}
                          {prize.distributionWeek && prize.distributionWeek <= getCurrentDistributionWeek() && (
                            <Badge className="text-xs bg-green-100 text-green-800">
                              Ready to Distribute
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
                                  {users?.filter(user => user.id != null && user.id !== undefined).map((user) => (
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
                                  {teams?.map((team, index) => (
                                    <SelectItem key={team.name} value={index.toString()}>
                                      {team.name} ({team.memberCount || 0} members)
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