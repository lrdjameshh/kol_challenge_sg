
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExternalLink, Trophy, Users, Calendar, Eye, ArrowLeft } from "lucide-react";
import { Department, Post } from "@shared/schema";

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
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<TeamLeaderboard[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const { data: teamDetails, isLoading: detailsLoading } = useQuery<TeamDetails>({
    queryKey: ["/api/teams", selectedTeam, "details"],
    enabled: !!selectedTeam,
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
                        {team.memberCount} members
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-hungryhub-red">
                        {team.totalPoints?.toLocaleString() || 0} pts
                      </div>
                      <div className="text-sm text-gray-600">
                        {team.totalPosts} posts • {team.totalViews?.toLocaleString() || 0} views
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
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-hungryhub-red" />
                            {team.teamName} - Team Details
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
                                  {teamDetails.totals.totalPoints || 0}
                                </div>
                                <div className="text-sm text-gray-600">Total Points</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                  {teamDetails.totals.totalPosts || 0}
                                </div>
                                <div className="text-sm text-gray-600">Total Posts</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                  {teamDetails.totals.totalViews?.toLocaleString() || 0}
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
                                {teamDetails.posts.length === 0 && (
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
