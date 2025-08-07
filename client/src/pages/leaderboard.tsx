
import { useState, useCallback, useEffect } from "react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExternalLink, Trophy, Users, Calendar, Eye, ArrowLeft, Copy, Link } from "lucide-react";
import { Department, Post } from "@shared/schema";
import { PointDetailsDialog } from "@/components/PointDetailsDialog";
import { useLanguage } from "@/contexts/LanguageContext";

interface TeamDetails {
  teamName: string;
  posts: Array<{
    id: number;
    challengeName: string;
    platform: string;
    postUrl: string;
    contentType: string;
    points: number;
    views: number;
    engagements: number;
    socialAccountId?: number;
    status: string;
    createdAt: string;
    userName: string;
    challengeId: number;
  }>;
  totals: {
    totalPosts: number;
    totalPoints: number;
    totalViews: number;
  };
}

interface TeamLeaderboard {
  teamName: string;
  totalPosts: number;
  totalPoints: number;
  totalViews: number;
  memberCount: number;
}

export default function Leaderboard() {
  const { t } = useLanguage();
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<TeamLeaderboard[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const { data: teamDetails, isLoading: detailsLoading } = useQuery<TeamDetails>({
    queryKey: ["/api/teams", selectedTeam, "details"],
    enabled: !!selectedTeam,
    staleTime: 0, // Force fresh data
    gcTime: 0, // Don't cache (previously cacheTime)
  });

  // Replace the regular query with an infinite query for posts
  const {
    data: postsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: postsLoading,
  } = useInfiniteQuery({
    queryKey: ["/api/posts/paginated"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await fetch(`/api/posts/paginated?page=${pageParam}&limit=10`);
      if (!response.ok) throw new Error('Failed to fetch posts');
      return response.json();
    },
    getNextPageParam: (lastPage, pages) => {
      return lastPage.hasMore ? pages.length : undefined;
    },
    initialPageParam: 0,
  });

  // Flatten the paginated data
  const recentPosts = postsData?.pages.flatMap(page => page.posts) || [];

  const { data: distributedPrizes, isLoading: prizesLoading } = useQuery({
    queryKey: ["/api/prizes"],
    select: (data: any[]) => data.filter(prize => prize.isDistributed)
  });

  // Fetch departments with tracking links
  const { data: departments, isLoading: departmentsLoading } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (teamLoading || postsLoading || prizesLoading || departmentsLoading) {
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
    <div className="animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-hungryhub-dark mb-4">
          🏆 {t('teamStandings')}
        </h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800 font-medium">
            TEAM COMPETITION ONLY • August 1 - September 15, 2025 • 11 people across 5 teams
          </p>
        </div>
      </div>

      {/* Team Leaderboard */}
      <div className="mb-12">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
{t('teamRankings')} & Prize Winners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamLeaderboard?.map((team, index) => (
                <div 
                  key={team.teamName} 
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    index === 0 ? 'bg-yellow-50 border-yellow-300' :
                    index === 1 ? 'bg-gray-50 border-gray-300' :
                    index === 2 ? 'bg-orange-50 border-orange-300' :
                    'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${
                      index === 0 ? 'bg-yellow-500 text-white' :
                      index === 1 ? 'bg-gray-500 text-white' :
                      index === 2 ? 'bg-orange-500 text-white' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{team.teamName}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users className="h-4 w-4" />
{team.memberCount} {t('members')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-hungryhub-red">
{(team.totalPoints || 0).toLocaleString()} {t('points')}
                      </div>
                      <div className="text-sm text-gray-600">
{(team.totalPosts || 0).toLocaleString()} {t('posts')} • {(team.totalViews || 0).toLocaleString()} {t('views')}
                      </div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedTeam(team.teamName)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
{t('viewDetails')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-hungryhub-red" />
{team.teamName} - {t('teamDetails')}
                          </DialogTitle>
                        </DialogHeader>
                        
                        {detailsLoading ? (
                          <div className="text-center p-8">Loading team details...</div>
                        ) : teamDetails ? (
                          <div className="space-y-6">
                            {/* Team Summary */}
                            <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-hungryhub-red">
                                  {(teamDetails.totals.totalPoints || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">{t('totalPoints')}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                  {(teamDetails.totals.totalPosts || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">Total Posts</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                  {(teamDetails.totals.totalViews || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">Total Views</div>
                              </div>
                            </div>

                            {/* Posts List */}
                            <div>
                              <h3 className="text-lg font-semibold mb-4">Team Posts</h3>
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {teamDetails.posts.map((post) => (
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
                                          {post.challengeName}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                          By {post.userName} • {new Date(post.createdAt).toLocaleDateString()}
                                        </p>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-lg font-bold text-hungryhub-red">
                                          {post.points.toLocaleString()} pts
                                        </div>
                                        <div className="text-sm text-gray-600">
                                          {post.views.toLocaleString()} views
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
                                          <PointDetailsDialog post={post} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {(!teamDetails.posts || teamDetails.posts.length === 0) && (
                                  <p className="text-center text-gray-500 py-8">
                                    No posts yet for this team
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : null}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>

            {/* Distributed Prizes Section */}
            {distributedPrizes && distributedPrizes.length > 0 && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  🏆 Distributed Prizes & Winners
                </h3>
                <div className="grid gap-3">
                  {distributedPrizes.map((prize: any) => (
                    <div key={prize.id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {prize.distributionWeek || 'S'}
                        </div>
                        <div>
                          <h4 className="font-medium text-green-900">{prize.name}</h4>
                          <p className="text-sm text-green-700">{prize.howToWin}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-900 capitalize">
                          🏆 {prize.winnerTeamName}
                        </div>
                        <div className="text-sm text-green-600">
                          {prize.distributedAt ? new Date(prize.distributedAt).toLocaleDateString() : 'Recently'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Team Tracking Links */}
      <div className="mb-12">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link className="h-5 w-5 text-blue-500" />
              Team Tracking Links - Sales & Booking Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {departments?.filter(dept => dept.trackingLink).map((dept) => (
                <div key={dept.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{dept.name}</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(dept.trackingLink!)}
                      className="flex items-center gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600 break-all mb-3">
                    {dept.trackingLink}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(dept.trackingLink!, '_blank')}
                      className="flex items-center gap-2"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Visit
                    </Button>
                  </div>
                  <div className="mt-2 text-xs text-blue-600">
                    Add to your pages • Track sales, booking & GMV
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Latest Content Posts */}
      <div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Latest Content Posts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentPosts && recentPosts.length > 0 ? (
              <div className="space-y-4">
                {recentPosts.slice(0, 10).map((post) => (
                  <div 
                    key={post.id} 
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`${
                          post.platform === 'tiktok' ? 'bg-black text-white' :
                          post.platform === 'instagram' ? 'bg-pink-100 text-pink-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {post.platform}
                        </Badge>
                        <Badge variant={
                          post.status === 'approved' ? 'default' :
                          post.status === 'pending' ? 'secondary' :
                          'destructive'
                        }>
                          {post.status}
                        </Badge>
                      </div>
                      <h4 className="font-medium">{post.challengeName}</h4>
                      {post.customDescription && (
                        <p className="text-sm text-gray-600 mt-1">{post.customDescription}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="text-sm text-hungryhub-red font-medium">
                          👤 {post.userName || 'Unknown User'}
                        </div>
                        <div className="text-sm text-blue-600 font-medium">
                          🏢 {post.userDepartment || 'No Team'}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <a
                      href={post.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View Post
                    </a>
                  </div>
                ))}
                
                {/* Load More Button */}
                {hasNextPage && (
                  <div className="text-center pt-4">
                    <Button
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      variant="outline"
                      className="w-full"
                    >
                      {isFetchingNextPage ? 'Loading more...' : 'Load More Posts'}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No content posts yet. Be the first to submit!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
