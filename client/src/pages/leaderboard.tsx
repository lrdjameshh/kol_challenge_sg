
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Trophy, Users, Calendar } from "lucide-react";
import { Department, Post } from "@shared/schema";

export default function Leaderboard() {
  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const { data: recentPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  if (teamLoading || postsLoading) {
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
          🏆 Team Leaderboard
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
              Team Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamLeaderboard?.map((team, index) => (
                <div 
                  key={team.id} 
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
                      <h3 className="font-semibold text-lg">{team.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users className="h-4 w-4" />
                        {team.memberCount} members
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-hungryhub-dark">
                      {team.totalPosts}
                    </div>
                    <div className="text-sm text-gray-600">posts</div>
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
                      <div className="text-xs text-gray-500 mt-2">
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
