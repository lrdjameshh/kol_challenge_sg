
import { useState, useCallback, useEffect } from "react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExternalLink, Trophy, Users, Calendar, Eye, ArrowLeft, Copy, Link, User } from "lucide-react";
import { Post } from "@shared/schema";
import { PointDetailsDialog } from "@/components/PointDetailsDialog";
import { useLanguage } from "@/contexts/LanguageContext";

interface UserDetails {
  userName: string;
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

interface UserLeaderboard {
  userName: string;
  totalPosts: number;
  totalPoints: number;
  totalViews: number;
}

function parseInstagramContent(url: string): { shortcode: string; pathSegment: string } | null {
  try {
    const u = new URL(url);
    // handles /p/<code>/ or /reel/<code>/ or /tv/<code>/
    const parts = u.pathname.split("/").filter(Boolean);
    const idx = parts.findIndex(p => ["p", "reel", "tv"].includes(p));
    if (idx >= 0 && parts[idx + 1]) {
      return {
        shortcode: parts[idx + 1],
        pathSegment: parts[idx]
      };
    }
  } catch {}
  return null;
}

function parseTiktokVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    // Typical: /@user/video/1234567890 or /@user/photo/1234567890
    const m = u.pathname.match(/\/(video|photo)\/(\d+)/);
    if (m) return m[2];
  } catch {}
  return null;
}

function PlatformBadge({ platform }: { platform: string }) {
  if (platform === "instagram") {
    return (
      <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs">
        Instagram
      </Badge>
    );
  } else if (platform === "tiktok") {
    return (
      <Badge className="bg-gradient-to-r from-black to-red-500 text-white text-xs">
        TikTok
      </Badge>
    );
  }
  return (
    <Badge className="bg-gray-500 text-white text-xs">
      {platform}
    </Badge>
  );
}

export default function Leaderboard() {
  const { t } = useLanguage();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const { data: userLeaderboard, isLoading: userLoading } = useQuery<UserLeaderboard[]>({
    queryKey: ["/api/leaderboard/individual"],
  });

  const { data: userDetails, isLoading: detailsLoading } = useQuery<UserDetails>({
    queryKey: ["/api/users", selectedUser, "details"],
    enabled: !!selectedUser,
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


  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (userLoading || postsLoading || prizesLoading) {
    return (
      <div className="bg-gray-900 min-h-screen">
        <div className="animate-fade-in p-6">
          <div className="animate-pulse space-y-6">
            <div className="bg-gray-300 rounded-lg h-12"></div>
            <div className="bg-gray-300 rounded-xl h-96"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 min-h-screen">
      <div className="animate-fade-in max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">
          🏆 Winner Takes All
        </h1>
        <div className="bg-hungryhub-beige border border-hungryhub-red/30 rounded-lg p-4 mb-6">
          <p className="text-hungryhub-dark font-medium">
            Track your performance against Singapore's top food influencers. Most views wins an all-expenses-paid trip to Thailand!
          </p>
        </div>
      </div>


      {/* Individual Leaderboard */}
      <div className="mb-12">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-hungryhub-red" />
Rankings & Prize Winners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userLeaderboard?.map((user, index) => (
                <div 
                  key={user.userName} 
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    index === 0 ? 'bg-hungryhub-beige border-hungryhub-red' :
                    index === 1 ? 'bg-hungryhub-beige/70 border-hungryhub-red/70' :
                    index === 2 ? 'bg-hungryhub-beige/50 border-hungryhub-red/50' :
                    'bg-white border-hungryhub-red/20'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${
                      index === 0 ? 'bg-hungryhub-red text-white' :
                      index === 1 ? 'bg-hungryhub-red/80 text-white' :
                      index === 2 ? 'bg-hungryhub-red/60 text-white' :
                      'bg-hungryhub-red/20 text-hungryhub-dark'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{user.userName}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-hungryhub-red">
{(user.totalPoints || 0).toLocaleString()} {t('points')}
                      </div>
                      <div className="text-sm text-gray-600">
{(user.totalPosts || 0).toLocaleString()} {t('posts')} • {(user.totalViews || 0).toLocaleString()} {t('views')}
                      </div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedUser(user.userName)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
{t('viewDetails')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-hungryhub-red" />
{user.userName} - User Details
                          </DialogTitle>
                        </DialogHeader>
                        
                        {detailsLoading ? (
                          <div className="text-center p-8">Loading user details...</div>
                        ) : userDetails ? (
                          <div className="space-y-6">
                            {/* User Summary */}
                            <div className="grid grid-cols-3 gap-4 p-4 bg-hungryhub-beige rounded-lg">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-hungryhub-red">
                                  {(userDetails.totals.totalPoints || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">{t('totalPoints')}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-hungryhub-red">
                                  {(userDetails.totals.totalPosts || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">Total Posts</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-hungryhub-red">
                                  {(userDetails.totals.totalViews || 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">Total Views</div>
                              </div>
                            </div>

                            {/* Posts List */}
                            <div>
                              <h3 className="text-lg font-semibold mb-4">User Posts</h3>
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {userDetails.posts.map((post) => (
                                  <div key={post.id} className="border border-hungryhub-red/20 rounded-lg p-4 hover:bg-hungryhub-beige/50">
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
                                            className="inline-flex items-center gap-1 text-hungryhub-red hover:text-hungryhub-dark text-sm"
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
                                {(!userDetails.posts || userDetails.posts.length === 0) && (
                                  <p className="text-center text-gray-500 py-8">
                                    No posts yet for this user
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
                    <div key={prize.id} className="flex items-center justify-between p-3 bg-hungryhub-beige border border-hungryhub-red/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-hungryhub-red rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {prize.distributionWeek || 'S'}
                        </div>
                        <div>
                          <h4 className="font-medium text-hungryhub-dark">{prize.name}</h4>
                          <p className="text-sm text-hungryhub-dark/70">{prize.howToWin}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-hungryhub-dark capitalize">
                          🏆 {prize.winnerUserName || 'Winner TBD'}
                        </div>
                        <div className="text-sm text-hungryhub-dark/70">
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

     
      {/* Latest Content Posts */}
      <div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-hungryhub-red" />
              Latest Content Posts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentPosts && recentPosts.length > 0 ? (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentPosts.slice(0, 12).map((post) => {
                    const { postUrl, userName, views, engagements, createdAt, customDescription } = post;
                    
                    let iframeSrc = "";
                    let title = "";

                    if (postUrl && post.platform === "instagram") {
                      const content = parseInstagramContent(postUrl);
                      if (content) {
                        iframeSrc = `https://www.instagram.com/${content.pathSegment}/${content.shortcode}/embed`;
                        title = `Instagram ${content.pathSegment} embed`;
                      }
                    } else if (postUrl && post.platform === "tiktok") {
                      const videoId = parseTiktokVideoId(postUrl);
                      if (videoId) {
                        iframeSrc = `https://www.tiktok.com/embed/v2/${videoId}`;
                        title = "TikTok video embed";
                      }
                    }

                    const displayName = userName || "Unknown User";
                    const userInitials = displayName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();

                    return (
                      <Card key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
                        <CardContent className="p-0">
                          {/* Header */}
                          <div className="p-4 flex items-center justify-between border-b border-gray-100">
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs">
                                  {userInitials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm text-gray-900">{displayName}</p>
                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <PlatformBadge platform={post.platform} />
                              {postUrl && (
                                <Button variant="ghost" size="sm" asChild className="text-xs">
                                  <a
                                    href={postUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open original post"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Embed */}
                          <div className="w-full bg-gray-50 aspect-[9/16] flex items-center justify-center">
                            {iframeSrc ? (
                              <iframe
                                src={iframeSrc}
                                title={title}
                                className="w-full h-full"
                                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                allowFullScreen
                                loading="lazy"
                              />
                            ) : (
                              <div className="p-6 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                                  <User className="w-8 h-8 text-purple-500" />
                                </div>
                                <p className="text-sm text-gray-600 mb-2">Preview unavailable</p>
                                {postUrl && (
                                  <Button variant="outline" size="sm" asChild>
                                    <a
                                      href={postUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs"
                                    >
                                      View on {post.platform === "tiktok" ? "TikTok" : "Instagram"}
                                    </a>
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Footer with stats and description */}
                          {(customDescription || views > 0 || engagements > 0) && (
                            <div className="p-4 space-y-3">
                              {/* Stats */}
                              {(views > 0 || engagements > 0) && (
                                <div className="flex items-center gap-4">
                                  {views > 0 && (
                                    <div className="flex items-center gap-1 text-gray-600">
                                      <Eye className="w-4 h-4" />
                                      <span className="text-sm font-medium">{views.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {engagements > 0 && (
                                    <div className="flex items-center gap-1 text-gray-600">
                                      <span className="text-sm">💝</span>
                                      <span className="text-sm font-medium">{engagements.toLocaleString()}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              {/* Description */}
                              {customDescription && (
                                <p className="text-sm text-gray-700 leading-relaxed">{customDescription}</p>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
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
    </div>
  );
}
