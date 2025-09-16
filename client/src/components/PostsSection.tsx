import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ExternalLink, Eye, Heart, Calendar, User } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface DatabasePost {
  id: number;
  userId: number;
  challengeId: number | null;
  challengeName: string;
  platform: string;
  contentType: string;
  socialAccountId: number | null;
  postUrl: string | null;
  photoUrl: string | null;
  status: string;
  views: number;
  engagements: number;
  earnings: number;
  points: number;
  rewards: string | null;
  createdAt: string;
  customDescription: string | null;
  userName: string | null;
  socialAccountUsername: string | null;
  socialAccountDisplayName: string | null;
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

function PostCard({ post }: { post: DatabasePost }) {
  const { postUrl, userName, socialAccountUsername, views, engagements, createdAt, customDescription } = post;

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

  const displayName = socialAccountUsername || userName || "Unknown User";
  const userInitials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <Card className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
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

        {/* Instagram Embed */}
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
            <div className="flex items-center gap-4">
              {views > 0 && (
                <div className="flex items-center gap-1 text-gray-600">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{views.toLocaleString()}</span>
                </div>
              )}
              {engagements > 0 && (
                <div className="flex items-center gap-1 text-gray-600">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm">{engagements.toLocaleString()}</span>
                </div>
              )}
            </div>
            
            {/* Description */}
            {customDescription && (
              <p className="text-sm text-gray-700 line-clamp-2">{customDescription}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PostsSection() {
  const { t } = useLanguage();

  const { data: posts, isLoading, error } = useQuery<DatabasePost[]>({
    queryKey: ["/api/posts"],
    select: (data: DatabasePost[]) => {
      // Filter for Instagram and TikTok posts from main posts endpoint
      return data?.filter((post: DatabasePost) => 
        (post.platform === "instagram" || post.platform === "tiktok") && post.postUrl
      ) || [];
    }
  });

  if (isLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Social Media Posts</h2>
          <p className="text-sm text-gray-600">Loading posts...</p>
        </header>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
              <div className="p-4 flex items-center gap-3 border-b border-gray-100">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="w-20 h-4 bg-gray-300 rounded mb-1"></div>
                  <div className="w-16 h-3 bg-gray-300 rounded"></div>
                </div>
              </div>
              <div className="w-full h-96 bg-gray-300"></div>
              <div className="p-4">
                <div className="w-full h-4 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Social Media Posts</h2>
          <p className="text-sm text-red-600">Failed to load posts. Please try again.</p>
        </header>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8" data-testid="posts-section">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Social Media Posts</h2>
        <p className="text-sm text-gray-600">
          Latest Instagram and TikTok posts from our community ({posts?.length || 0} posts)
        </p>
      </header>

      {posts && posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Posts Yet</h3>
          <p className="text-gray-600 text-sm">
            Be the first to share content! Submit your Instagram or TikTok posts to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="posts-grid">
          {posts?.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}