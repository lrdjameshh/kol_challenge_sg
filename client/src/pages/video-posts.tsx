import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Play, Heart, MessageCircle, Share, ExternalLink, User, Calendar, Tag } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Post, User as UserType } from "@shared/schema";

interface PostWithUser extends Post {
  user: UserType;
}

export default function VideoPosts() {
  const { t } = useLanguage();
  const [selectedPost, setSelectedPost] = useState<PostWithUser | null>(null);

  const { data: posts, isLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/posts/video-feed"],
  });

  const { data: users } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  // Combine posts with user data
  const postsWithUsers = posts?.map(post => {
    const user = users?.find(u => u.id === post.userId);
    return {
      ...post,
      user: user || { 
        id: 0, 
        name: "",
        createdAt: null,
        fullName: "Unknown", 
        email: "", 
        password: "",
        nickname: "",
        photo: null,
        department: "", 
        totalPosts: 0,
        totalViews: 0,
        totalEarnings: 0
      }
    };
  }) || [];

  // Filter only video content
  const videoPosts = postsWithUsers.filter(post => 
    post.contentType === 'video' || post.platform === 'TikTok'
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-3xl p-4 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                <div>
                  <div className="w-24 h-4 bg-gray-300 rounded mb-1"></div>
                  <div className="w-16 h-3 bg-gray-300 rounded"></div>
                </div>
              </div>
              <div className="w-full h-96 bg-gray-300 rounded-2xl"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const VideoPostCard = ({ post }: { post: PostWithUser }) => (
    <Card className="bg-white rounded-3xl shadow-lg border-0 overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <CardContent className="p-4">
        {/* User Header */}
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-10 h-10 border-2 border-gray-100">
            <AvatarImage src={post.user.photo || undefined} />
            <AvatarFallback className="bg-hungryhub-red text-white text-sm">
              {post.user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-sm">{post.user.fullName}</h3>
            <p className="text-xs text-gray-500">{post.user.department}</p>
          </div>
          <div className="text-xs text-gray-400">
            {new Date(post.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Video Thumbnail/Player Area */}
        <div className="relative mb-4">
          <div className="w-full h-96 bg-gradient-to-br from-hungryhub-red/10 to-orange-100 rounded-2xl flex items-center justify-center relative overflow-hidden group">
            {/* Video Placeholder/Thumbnail */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-all duration-300"></div>
            
            {/* Play Button */}
            <Dialog open={selectedPost?.id === post.id} onOpenChange={(open) => !open && setSelectedPost(null)}>
              <DialogTrigger asChild>
                <Button
                  size="icon"
                  className="w-16 h-16 rounded-full bg-white/90 hover:bg-white text-hungryhub-red shadow-lg group-hover:scale-110 transition-all duration-300"
                  onClick={() => setSelectedPost(post)}
                >
                  <Play className="h-8 w-8 ml-1" fill="currentColor" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    {post.challengeName || 'Video Post'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Play className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-600">Video Player</p>
                      <p className="text-xs text-gray-400">Platform: {post.platform}</p>
                    </div>
                  </div>
                  
                  {post.customDescription && (
                    <div>
                      <h4 className="font-medium mb-1">Description</h4>
                      <p className="text-sm text-gray-600">{post.customDescription}</p>
                    </div>
                  )}
                  
                  <div className="flex gap-2 flex-wrap">
                    {post.challengeName && (
                      <Badge variant="outline" className="text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {post.challengeName}
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-xs">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </Badge>
                  </div>
                  
                  {post.postUrl && (
                    <Button asChild className="w-full">
                      <a href={post.postUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View on {post.platform}
                      </a>
                    </Button>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            {/* Content Type Badge */}
            <div className="absolute top-3 left-3">
              <Badge className="bg-black/70 text-white text-xs">
                {post.platform}
              </Badge>
            </div>

            {/* Challenge Badge */}
            {post.challengeName && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-hungryhub-red text-white text-xs">
                  {post.challengeName}
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* Post Description */}
        {post.customDescription && (
          <div className="mb-4">
            <p className="text-sm text-gray-700 line-clamp-2">{post.customDescription}</p>
          </div>
        )}

        {/* Engagement Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-red-500 p-2">
              <Heart className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-500 p-2">
              <MessageCircle className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-500 p-2">
              <Share className="h-5 w-5" />
            </Button>
          </div>
          
          {post.postUrl && (
            <Button variant="ghost" size="sm" asChild>
              <a href={post.postUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-hungryhub-red text-white text-xs">HH</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-semibold text-gray-900">HungryHub</h1>
                <p className="text-xs text-gray-500">Team Posts</p>
              </div>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex gap-1 bg-gray-100 rounded-full p-1">
              <Button variant="ghost" size="sm" className="bg-white text-hungryhub-red font-medium rounded-full px-4 py-1 text-xs">
                Videos
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-600 font-medium rounded-full px-4 py-1 text-xs">
                Rewards
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-600 font-medium rounded-full px-4 py-1 text-xs">
                Hub
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Video Feed */}
      <div className="max-w-md mx-auto p-4 space-y-6">
        {videoPosts.length === 0 ? (
          <div className="text-center py-12">
            <Play className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Videos Yet</h3>
            <p className="text-gray-600 text-sm">
              Be the first to share a video! Start creating content for the team.
            </p>
          </div>
        ) : (
          videoPosts.map((post) => (
            <VideoPostCard key={post.id} post={post} />
          ))
        )}
      </div>

      {/* Bottom padding for mobile navigation */}
      <div className="h-20"></div>
    </div>
  );
}