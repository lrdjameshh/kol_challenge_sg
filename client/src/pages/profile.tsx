import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { User, Crown, Users, Video, Image, ExternalLink, Calendar, Award, Link, Copy, Camera, Upload } from "lucide-react";
import { Department, Post, type User as UserType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import Header from "@/components/header";
import { useState } from "react";
import { queryClient } from "@/lib/queryClient";

export default function Profile() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Fetch user's department details including team lead
  const { data: userDepartment, isLoading: departmentLoading } = useQuery<Department>({
    queryKey: ["/api/departments/by-name", user?.department],
    enabled: !!user?.department,
  });

  // Fetch all users in the same department
  const { data: teamMembers, isLoading: membersLoading } = useQuery<UserType[]>({
    queryKey: ["/api/users/by-department", user?.department],
    enabled: !!user?.department,
  });

  // Fetch team lead separately using the teamLeadId
  const { data: teamLead } = useQuery<UserType>({
    queryKey: ["/api/users", userDepartment?.teamLeadId],
    enabled: !!userDepartment?.teamLeadId,
  });

  // Fetch posts by team members
  const { data: teamPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts/by-department", user?.department],
    enabled: !!user?.department,
  });

  // Get current user's stats from team posts
  const currentUserPosts = teamPosts?.filter(post => post.userId === user?.id) || [];
  const userStats = {
    totalPosts: currentUserPosts.length,
    totalViews: currentUserPosts.reduce((sum, post) => sum + post.views, 0),
    totalPoints: currentUserPosts.reduce((sum, post) => sum + post.points, 0)
  };

  // Fetch departments with tracking links
  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  // Get current team's tracking link
  const currentTeamDepartment = departments?.find(dept => dept.name === user?.department);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Photo upload mutation
  const uploadPhotoMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('photo', file);
      
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/users/profile/photo', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload photo');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      setIsEditDialogOpen(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      toast({
        title: "Profile photo updated",
        description: "Your profile picture has been successfully updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: "Failed to upload profile photo. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadPhotoMutation.mutate(selectedFile);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600">Please log in to view your profile</h2>
        </div>
      </div>
    );
  }

  const getContentTypeIcon = (contentType: string) => {
    switch (contentType) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'photo': return <Image className="h-4 w-4" />;
      default: return <ExternalLink className="h-4 w-4" />;
    }
  };

  const getPlatformBadgeColor = (platform: string) => {
    switch (platform) {
      case 'tiktok': return 'bg-black text-white';
      case 'instagram': return 'bg-pink-500 text-white';
      case 'linkedin': return 'bg-blue-600 text-white';
      case 'facebook': return 'bg-blue-500 text-white';
      case 'x': return 'bg-gray-800 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-hungryhub-beige">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="mb-8">
          <Card className="shadow-xl border-2 border-hungryhub-red">
            <CardHeader className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="h-20 w-20 border-4 border-white">
                      <AvatarImage src={user.photo || undefined} alt={user.fullName} />
                      <AvatarFallback className="text-2xl bg-white text-hungryhub-red">
                        {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-white text-hungryhub-red hover:bg-gray-100 border-2 border-hungryhub-red"
                        >
                          <Camera className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Update Profile Photo</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex flex-col items-center gap-4">
                            <Avatar className="h-24 w-24 border-4 border-hungryhub-red">
                              <AvatarImage src={previewUrl || user.photo || undefined} alt={user.fullName} />
                              <AvatarFallback className="text-2xl bg-hungryhub-red text-white">
                                {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                              <Label htmlFor="photo">Choose new photo</Label>
                              <Input
                                id="photo"
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="cursor-pointer"
                              />
                              <p className="text-sm text-gray-500">
                                Maximum file size: 5MB. Supported formats: JPG, PNG, GIF
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setIsEditDialogOpen(false);
                                setSelectedFile(null);
                                setPreviewUrl(null);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleUpload}
                              disabled={!selectedFile || uploadPhotoMutation.isPending}
                            >
                              {uploadPhotoMutation.isPending ? (
                                <>
                                  <Upload className="h-4 w-4 mr-2 animate-spin" />
                                  Uploading...
                                </>
                              ) : (
                                <>
                                  <Upload className="h-4 w-4 mr-2" />
                                  Upload Photo
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-hungryhub-red">{user.fullName}</h1>
                    <p className="text-xl text-hungryhub-red opacity-90">@{user.nickname}</p>
                    <p className="text-lg text-hungryhub-red opacity-80">{user.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-white text-hungryhub-red text-lg px-4 py-2">
                    <Users className="h-5 w-5 mr-2" />
                    {user.department}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-hungryhub-red">{userStats.totalPosts}</div>
                  <div className="text-gray-600">{t('totalPosts')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-hungryhub-red">{userStats.totalViews.toLocaleString()}</div>
                  <div className="text-gray-600">{t('totalViews')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-hungryhub-red">{userStats.totalPoints.toLocaleString()}</div>
                  <div className="text-gray-600">{t('totalPoints')}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Team Tracking Link - Top Priority */}
        {currentTeamDepartment?.trackingLink && (
          <div className="mb-8">
            <Card className="border-2 border-blue-500 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <Link className="h-5 w-5" />
                  {t('teamTrackingLink')} - {t('salesAndBookingMonitoring')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 border border-gray-200 rounded-lg bg-blue-50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg text-blue-800">{user?.department}</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(currentTeamDepartment.trackingLink!)}
                      className="flex items-center gap-2 border-blue-500 text-blue-600 hover:bg-blue-100"
                    >
                      <Copy className="h-4 w-4" />
                      {t('copy')}
                    </Button>
                  </div>
                  <div className="text-sm text-gray-700 break-all mb-4 p-3 bg-white rounded border border-blue-200">
                    {currentTeamDepartment.trackingLink}
                  </div>
                  <div className="flex gap-2 mb-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(currentTeamDepartment.trackingLink!, '_blank')}
                      className="flex items-center gap-2 border-blue-500 text-blue-600 hover:bg-blue-100"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {t('visit')}
                    </Button>
                  </div>
                  <div className="text-sm text-blue-700 bg-blue-100 p-3 rounded border border-blue-300">
                    💡 <strong>{t('addToYourPages')}</strong> • {t('trackSalesBookingGMV')}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Team Information */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-hungryhub-red" />
                  {t('teamInformation')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Team Lead */}
                  {teamLead && (
                    <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Crown className="h-4 w-4 text-yellow-600" />
                        <span className="font-semibold text-yellow-800">{t('teamLeader')}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={teamLead.photo || undefined} alt={teamLead.fullName} />
                          <AvatarFallback>
                            {teamLead.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{teamLead.fullName}</div>
                          <div className="text-sm text-gray-600">@{teamLead.nickname}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Team Stats */}
                  {userDepartment && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{userDepartment.memberCount}</div>
                        <div className="text-sm text-blue-800">{t('members')}</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{userDepartment.totalPosts}</div>
                        <div className="text-sm text-green-800">{t('teamPosts')}</div>
                      </div>
                    </div>
                  )}

                  {/* Team Members */}
                  <div>
                    <h4 className="font-semibold mb-3">{t('teamMembers')}</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {membersLoading ? (
                        <div className="text-sm text-gray-500">Loading team members...</div>
                      ) : teamMembers && teamMembers.length > 0 ? (
                        teamMembers.map((member) => (
                          <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={member.photo || undefined} alt={member.fullName} />
                              <AvatarFallback className="text-xs">
                                {member.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">{member.fullName}</div>
                              <div className="text-xs text-gray-500">@{member.nickname}</div>
                            </div>
                            <div className="text-xs text-gray-400">
                              {teamPosts?.filter(post => post.userId === member.id).length || 0} {t('posts')}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-gray-500">No team members found</div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Team Posts */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-hungryhub-red" />
                  {t('teamPosts')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {postsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-24 bg-gray-200 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : teamPosts && teamPosts.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {teamPosts.map((post) => {
                      const postAuthor = teamMembers?.find(member => member.id === post.userId);
                      return (
                        <div key={post.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={postAuthor?.photo || undefined} alt={postAuthor?.fullName} />
                              <AvatarFallback className="text-xs">
                                {postAuthor?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium">{postAuthor?.fullName || 'Unknown User'}</span>
                                <Badge className={`text-xs ${getPlatformBadgeColor(post.platform)}`}>
                                  {post.platform}
                                </Badge>
                                <div className="flex items-center gap-1 text-gray-500">
                                  {getContentTypeIcon(post.contentType)}
                                  <span className="text-xs capitalize">{post.contentType}</span>
                                </div>
                              </div>
                              
                              <div className="text-sm text-gray-600 mb-2">
                                <strong>{post.challengeName}</strong>
                                {post.customDescription && (
                                  <div className="mt-1 text-gray-500">{post.customDescription}</div>
                                )}
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  <span>{post.views.toLocaleString()} views</span>
                                  <span>{post.points} points</span>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                                  </div>
                                </div>
                                <Button size="sm" variant="outline" asChild>
                                  <a href={post.postUrl} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-3 w-3 mr-1" />
                                    View
                                  </a>
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📱</div>
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No Team Posts Yet</h3>
                    <p className="text-gray-500">Your team hasn't submitted any content yet. Be the first to contribute!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>


        </div>
      </div>
    </div>
  );
}