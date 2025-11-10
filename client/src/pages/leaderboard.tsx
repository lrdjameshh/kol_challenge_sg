
import { useState, useCallback, useEffect } from "react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExternalLink, Trophy, Users, Calendar, Eye, ArrowLeft, Copy, Link, User, Crown, Heart } from "lucide-react";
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
  id: number;
  userName: string;
  photo: string | null;
  totalPosts: number;
  totalPoints: number;
  totalViews: number;
  totalLikes: number;
  primarySocialHandle: string | null;
  primarySocialPlatform: string | null;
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
    staleTime: 60000, // 60 seconds - refetch after 1 minute
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when user returns to tab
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

      {/* Challenge Champions Banner */}
      <div className="mb-8 bg-gradient-to-r from-orange-400 via-orange-500 to-red-500 rounded-2xl p-8 shadow-xl" data-testid="champions-banner">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Trophy className="h-8 w-8 text-white" />
            <h2 className="text-3xl font-bold text-white">Challenge Champions!</h2>
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <p className="text-white/90 text-lg">Top 3 Posts Challenge Winners</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* 1st Place - Winner */}
          <div className="bg-white/95 backdrop-blur rounded-xl p-6 text-center transform hover:scale-105 transition-transform" data-testid="winner-card-1">
            <div className="text-4xl mb-3">🥇</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">RoadTrippers.asia</h3>
            <div className="text-3xl font-bold text-orange-600 mb-1">496.9K views</div>
            <p className="text-sm text-gray-600">Top 3 posts</p>
          </div>

          {/* 2nd Place - Runner Up */}
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 text-center transform hover:scale-105 transition-transform" data-testid="winner-card-2">
            <div className="text-4xl mb-3">🥈</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Myfoodiegallerysg</h3>
            <div className="text-3xl font-bold text-gray-600 mb-1">448.8K views</div>
            <p className="text-sm text-gray-600">Top 3 videos</p>
          </div>

          {/* 3rd Place - Placeholder */}
          <div className="bg-white/85 backdrop-blur rounded-xl p-6 text-center transform hover:scale-105 transition-transform" data-testid="winner-card-3">
            <div className="text-4xl mb-3">🥉</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Coming Soon</h3>
            <div className="text-2xl font-bold text-orange-400 mb-1">-</div>
            <p className="text-sm text-gray-600">Keep creating!</p>
          </div>
        </div>

        <div className="text-center">
          <p className="text-white text-lg font-medium">
            Congratulations to <span className="font-bold">RoadTrippers.asia</span> for dominating with an outstanding 496.9K total views!
          </p>
          <p className="text-white/80 text-sm mt-2">🎉 Exceptional performance across all top 3 posts! 🎉</p>
        </div>
      </div>

      {/* Individual Leaderboard */}
      <div className="mb-12">
        <div className="space-y-4">
          {userLeaderboard?.map((user, index) => {
            const getRankIcon = (position: number) => {
              if (position === 0) {
                return <Crown className="h-6 w-6 text-yellow-500" data-testid={`rank-icon-${position + 1}`} />;
              } else if (position === 1) {
                return <Trophy className="h-6 w-6 text-gray-400" data-testid={`rank-icon-${position + 1}`} />;
              } else if (position === 2) {
                return <Trophy className="h-6 w-6 text-orange-600" data-testid={`rank-icon-${position + 1}`} />;
              } else {
                return (
                  <div 
                    className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600 text-sm font-medium"
                    data-testid={`rank-number-${position + 1}`}
                  >
                    #{position + 1}
                  </div>
                );
              }
            };

            const userInitials = user.userName?.split(' ')
              .map((n: string) => n[0])
              .join('')
              .substring(0, 2)
              .toUpperCase() || 'U';

            const formatNumber = (num: number | null | undefined) => {
              if (!num || num === 0) return '0';
              if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
              if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
              return num.toString();
            };

            return (
              <Card 
                key={user.id || user.userName} 
                className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 hover:shadow-md transition-all duration-200"
                data-testid={`leaderboard-card-${index + 1}`}
              >
                <div className="flex items-center justify-between">
                  {/* Left side - Rank, Avatar, User Info */}
                  <div className="flex items-center gap-4">
                    {getRankIcon(index)}
                    
                    <Avatar className="h-12 w-12" data-testid={`avatar-${index + 1}`}>
                      {user.photo ? (
                        <AvatarImage src={user.photo} alt={user.userName} />
                      ) : null}
                      <AvatarFallback className="bg-gray-200 text-gray-700 font-semibold">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col">
                      <h3 className="text-lg font-semibold text-gray-900" data-testid={`username-${index + 1}`}>
                        {user.userName}
                      </h3>
                      {user.primarySocialHandle && (
                        <p className="text-orange-600 text-sm font-medium" data-testid={`social-handle-${index + 1}`}>
                          @{user.primarySocialHandle}
                        </p>
                      )}
                      <div className="flex items-center gap-1 text-gray-600 text-sm">
                        <Users className="h-4 w-4" />
                        <span data-testid={`posts-count-${index + 1}`}>
                          {user.totalPosts || 0} posts
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right side - Stats */}
                  <div className="flex items-center gap-6">
                    {/* Views */}
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-gray-600 mb-1">
                        <Eye className="h-4 w-4 text-blue-500" />
                        <span className="text-xs text-gray-500">Views</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-500" data-testid={`views-${index + 1}`}>
                        {formatNumber(user.totalViews)}
                      </div>
                    </div>

                    {/* Likes */}
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-gray-600 mb-1">
                        <Heart className="h-4 w-4 text-red-500" />
                        <span className="text-xs text-gray-500">Likes</span>
                      </div>
                      <div className="text-2xl font-bold text-red-500" data-testid={`likes-${index + 1}`}>
                        {formatNumber(user.totalLikes)}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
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
