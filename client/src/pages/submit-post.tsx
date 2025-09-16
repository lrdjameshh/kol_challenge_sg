import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Challenge, Post, SocialAccount } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Plus, AlertCircle, Upload, CheckCircle } from "lucide-react";
import backgroundImage from "@assets/generated_images/Thailand_temples_Singapore_skyline_background_5d7ef77b.png";

// Create dynamic form schema that considers social account platform
const createFormSchema = (socialAccounts: SocialAccount[] | undefined) => z.object({
  name: z.string().min(1, "Name is required"),
  contentType: z.literal("video"),
  socialAccountId: z.number().optional(),
  postUrl: z.string().optional(),
  photoFile: z.any().optional(),
  challengeType: z.enum(["preset", "custom"]),
  challengeId: z.number().optional(),
  customDescription: z.string().optional(),
  restaurantName: z.string().optional(),
  taggedHungryHub: z.boolean().refine((val) => val === true, "You must tag @HungryHub"),
}).refine((data) => {
  // Social account is required for video content
  if (!data.socialAccountId) {
    return false;
  }
  
  // URL/link required for video content
  if (!data.postUrl || data.postUrl.trim() === "") {
    return false;
  }
  // URL validation is handled separately below
  return true;
}, {
  message: "Please select a social media account",
  path: ["socialAccountId"],
}).refine((data) => {
  // URL validation for video content
  if (data.postUrl) {
    const url = data.postUrl.trim();
    const validFormats = [
      /^https?:\/\/.+/i,
      /^www\..+/i,
      /^[a-zA-Z0-9\s]+$/
    ];
    return validFormats.some(pattern => pattern.test(url));
  }
  return true;
}, {
  message: "Please enter a valid URL (https://, www.) or platform name (e.g., 'Apple App Store', 'Google Play')",
  path: ["postUrl"],
}).refine((data) => {
  // Require restaurant name for Challenge ID 4 (The Underdog Challenge)
  if (data.challengeType === "preset" && data.challengeId === 4) {
    return data.restaurantName && data.restaurantName.trim().length > 0;
  }
  return true;
}, {
  message: "Restaurant name is required for The Underdog Challenge",
  path: ["restaurantName"],
});

const socialAccountSchema = z.object({
  platform: z.enum(["tiktok", "instagram", "linkedin", "facebook", "x", "lemon8", "pantip", "youtube", "threads", "discord", "other"]),
  username: z.string().min(1, "Username is required"),
  displayName: z.string().min(1, "Display name is required"),
  profileUrl: z.string().url("Please enter a valid profile URL"),
  createdForCampaign: z.boolean(),
});

export default function SubmitPost() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [challengeType, setChallengeType] = useState<"preset" | "custom">("preset");
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const { data: allChallenges, isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges/active"],
  });

  const { data: distributedPrizes } = useQuery({
    queryKey: ["/api/prizes"],
    select: (data: any[]) => data.filter(prize => prize.isDistributed).map(prize => prize.distributionWeek)
  });

  // Filter out challenges from weeks that have prizes already distributed
  const challenges = allChallenges?.filter(challenge => 
    !distributedPrizes?.includes(challenge.week)
  ) || [];

  const { data: recentPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: socialAccounts, isLoading: accountsLoading } = useQuery<SocialAccount[]>({
    queryKey: ["/api/social-accounts"],
  });


  // Create form schema based on available social accounts
  const formSchema = createFormSchema(socialAccounts);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.fullName || "",
      contentType: "video" as const,
      socialAccountId: undefined,
      postUrl: "",
      photoFile: null,
      challengeType: "preset",
      challengeId: undefined,
      customDescription: "",
      restaurantName: "",
      taggedHungryHub: false,
    },
  });

  const addAccountForm = useForm<z.infer<typeof socialAccountSchema>>({
    resolver: zodResolver(socialAccountSchema),
    defaultValues: {
      platform: undefined,
      username: "",
      displayName: "",
      profileUrl: "",
      createdForCampaign: false,
    },
  });

  const addAccountMutation = useMutation({
    mutationFn: async (data: z.infer<typeof socialAccountSchema>) => {
      const response = await fetch("/api/social-accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          throw new Error(`Duplicate account: This profile URL is already registered to ${errorData.duplicateAccount?.displayName}`);
        }
        throw new Error(errorData.message || "Failed to add account");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-accounts"] });
      setShowAddAccount(false);
      addAccountForm.reset();
      toast({
        title: "Success!",
        description: "Social media account added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add social media account",
        variant: "destructive",
      });
    },
  });


  // Photo upload function
  const uploadPhoto = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('photo', file);

    // Get auth token from localStorage
    const token = localStorage.getItem("auth_token");
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch('/api/upload/review-photo', {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to upload photo');
    }

    const data = await response.json();
    return data.photoUrl;
  };

  const submitPostMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const selectedAccount = socialAccounts?.find(acc => acc.id === data.socialAccountId);
      const challengeName = data.challengeType === "preset" 
        ? challenges?.find(c => c.id === data.challengeId)?.name || "Unknown"
        : "Custom Challenge";

      const postData = {
        userId: user?.id || 1,
        challengeId: data.challengeId || null,
        challengeName,
        platform: selectedAccount?.platform || "instagram",
        socialAccountId: data.socialAccountId,
        postUrl: data.postUrl,
        photoUrl: null,
        contentType: data.contentType,
        customDescription: data.customDescription || null,
      };

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          throw new Error(`Duplicate submission: This link was already posted by ${errorData.duplicatePost?.userName} for "${errorData.duplicatePost?.challengeName}"`);
        }
        throw new Error(errorData.message || "Failed to submit post");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "🎉 Post submitted successfully!",
        description: "Your submission is being reviewed.",
      });
      form.reset();
      setUploadedPhotoUrl(null);
      setIsUploadingPhoto(false);
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to submit post. Please try again.";
      
      // Check if it's a duplicate post error
      if (errorMessage.includes("Duplicate submission") || errorMessage.includes("already been submitted")) {
        toast({
          title: "Post URL has already been added",
          description: errorMessage.replace("Duplicate submission: ", ""),
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    console.log("Form data being submitted:", data);
    console.log("Form errors:", form.formState.errors);
    submitPostMutation.mutate(data);
  };


  if (challengesLoading || postsLoading) {
    return (
      <div className="animate-fade-in">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-300 rounded-xl h-96"></div>
          <div className="bg-gray-300 rounded-xl h-48"></div>
        </div>
      </div>
    );
  }

  // Show message if no challenges available due to distributed prizes
  if (challenges.length === 0 && allChallenges && allChallenges.length > 0) {
    return (
      <div className="animate-fade-in max-w-2xl mx-auto">
        <div className="text-center py-12">
          <h2 className="text-4xl font-bold text-hungryhub-dark mb-4">🏆 All Current Challenges Complete!</h2>
          <div className="bg-green-50 border border-green-200 rounded-xl p-6">
            <p className="text-lg text-green-800 mb-4">
              Congratulations! All challenges for the current weeks have been completed and prizes have been distributed.
            </p>
            <p className="text-green-700">
              Check back soon for new weekly challenges, or feel free to create custom content using the "Create Your Own" option when it becomes available.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hero Background Section */}
      <div className="relative min-h-screen overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img 
            src={backgroundImage} 
            alt="Thailand temples and Singapore skyline" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/80" />
          
          {/* Floating Background Orbs */}
          <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-orange-500/20 rounded-full blur-xl animate-pulse" />
          <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-green-500/20 rounded-full blur-xl animate-pulse" />
          <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-blue-500/20 rounded-full blur-xl animate-pulse" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto">
            {/* Hero Header */}
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                <span className="bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">Submit</span>
                <br />
                <span className="bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">Your Content</span>
              </h1>
              <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed mb-8">
                Share your culinary adventures and compete for amazing prizes
              </p>
              
              {/* Competition Badge */}
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 backdrop-blur-sm border border-orange-400/30 rounded-full px-6 py-3">
                <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-green-400 font-medium">Individual Competition Live</span>
              </div>
            </div>

            {/* Submission Form */}
            <div className="bg-black/25 backdrop-blur-sm rounded-2xl border border-white/30 p-8 shadow-2xl">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                  <span className="text-2xl">📱</span>
                  Content Submission Portal
                </h2>
                <p className="text-white-400">Fill out the form below to submit your content</p>
              </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">👤 {t('yourName')}</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          readOnly 
                          disabled
                          className="bg-white/10 border-white/20 text-gray-300 cursor-not-allowed placeholder-gray-500"
                          placeholder="Your name will be auto-filled" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-hungryhub-beige/20 border border-hungryhub-red/30 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">🎥</span>
                    <span className="font-medium text-white">Video Content Challenge</span>
                  </div>
                  <p className="text-sm text-white/70">
                    This challenge focuses exclusively on video content submissions
                  </p>
                </div>

              </div>

              {/* Social Media Account */}
                <FormField
                  control={form.control}
                  name="socialAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">📱 Social Media Account</FormLabel>
                      <div className="flex gap-2">
                        <FormControl className="flex-1">
                          <Select onValueChange={(value) => field.onChange(parseInt(value))} disabled={accountsLoading}>
                            <SelectTrigger>
                              <SelectValue placeholder={accountsLoading ? "Loading accounts..." : "Select an account"} />
                            </SelectTrigger>
                            <SelectContent>
                              {socialAccounts?.filter(account => account.id != null && account.id !== undefined).map((account) => (
                                <SelectItem key={account.id} value={account.id.toString()}>
                                  <div className="flex items-center gap-2">
                                    <span className="capitalize">{account.platform}</span>
                                    <span>@{account.username}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                      <Dialog open={showAddAccount} onOpenChange={setShowAddAccount}>
                        <DialogTrigger asChild>
                          <Button type="button" variant="outline" size="icon">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                          <DialogHeader>
                            <DialogTitle>Add Social Media Account</DialogTitle>
                          </DialogHeader>
                          <Form {...addAccountForm}>
                            <form onSubmit={addAccountForm.handleSubmit((data) => addAccountMutation.mutate(data))} className="space-y-4">
                              <FormField
                                control={addAccountForm.control}
                                name="platform"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-white">Platform</FormLabel>
                                    <FormControl>
                                      <Select onValueChange={field.onChange}>
                                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                          <SelectValue placeholder="Select platform" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="tiktok">TikTok</SelectItem>
                                          <SelectItem value="instagram">Instagram</SelectItem>
                                          <SelectItem value="facebook">Facebook</SelectItem>
                                          <SelectItem value="youtube">YouTube</SelectItem>
                                          <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              
                              <div className="grid grid-cols-2 gap-4">
                                <FormField
                                  control={addAccountForm.control}
                                  name="username"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-white">Username</FormLabel>
                                      <FormControl>
                                        <Input placeholder="@username" {...field} className="bg-white/10 border-white/20 text-white placeholder-white/50" />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <FormField
                                  control={addAccountForm.control}
                                  name="displayName"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-white">Display Name</FormLabel>
                                      <FormControl>
                                        <Input placeholder="Your Name" {...field} className="bg-white/10 border-white/20 text-white placeholder-white/50" />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>
                              
                              <FormField
                                control={addAccountForm.control}
                                name="profileUrl"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-white">Profile URL</FormLabel>
                                    <FormControl>
                                      <Input placeholder="https://..." {...field} className="bg-white/10 border-white/20 text-white placeholder-white/50" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              
                              
                              <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setShowAddAccount(false)}>
                                  Cancel
                                </Button>
                                <Button type="submit" disabled={addAccountMutation.isPending}>
                                  {addAccountMutation.isPending ? "Adding..." : "Add Account"}
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <p className="text-sm text-white/70">
                      {t('selectSocialAccountText')}
                    </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              {/* Video Content URL */}
                <FormField
                  control={form.control}
                  name="postUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">🔗 Content Link or Platform</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://tiktok.com/@yourpost, www.instagram.com/p/yourpost, or 'Apple App Store'" 
                          {...field}
                          className="bg-white/10 border-white/20 text-white placeholder-white/50"
                        />
                      </FormControl>
                      <p className="text-sm text-white/70">
                        Paste the direct link (https://, www.) or enter platform name (e.g., "Apple App Store", "Google Play", "LinkedIn")
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

{/* Challenge Type Section - Commented Out */}
              {/* <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-700">🎯 Challenge Type</Label>
                <RadioGroup 
                  value={challengeType} 
                  onValueChange={(value) => {
                    setChallengeType(value as "preset" | "custom");
                    form.setValue("challengeType", value as "preset" | "custom");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="preset" id="preset" />
                    <Label htmlFor="preset">🔥 Preset Challenge</Label>
                  </div>
                  {challengeType === "preset" && (
                    <div className="ml-6">
                      <FormField
                        control={form.control}
                        name="challengeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a challenge" />
                                </SelectTrigger>
                                <SelectContent>
                                  {challenges?.filter(challenge => challenge.id != null && challenge.id !== undefined).map((challenge) => (
                                    <SelectItem key={challenge.id} value={challenge.id.toString()}>
                                      {challenge.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Restaurant Name Field for Challenge ID 4 */}
                      {/* {form.watch("challengeId") === 4 && (
                        <div className="mt-4">
                          <FormField
                            control={form.control}
                            name="restaurantName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>🏪 Restaurant Name (Required for The Underdog Challenge)</FormLabel>
                                <FormControl>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select restaurant from the list" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="28Ventotto">28Ventotto</SelectItem>
                                      <SelectItem value="82 Concept">82 Concept</SelectItem>
                                      <SelectItem value="Akimitsu">Akimitsu</SelectItem>
                                      <SelectItem value="Beastie">Beastie</SelectItem>
                                      <SelectItem value="CIBO Bangkok">CIBO Bangkok</SelectItem>
                                      <SelectItem value="EKKA Indian Grill and Bar">EKKA Indian Grill and Bar</SelectItem>
                                      <SelectItem value="Embers">Embers</SelectItem>
                                      <SelectItem value="Makin bar & restaurant">Makin bar & restaurant</SelectItem>
                                      <SelectItem value="Hannari Cafe de Kyoto Thonglor">Hannari Cafe de Kyoto Thonglor</SelectItem>
                                      <SelectItem value="SM168 Restaurant & Bar">SM168 Restaurant & Bar</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <p className="text-xs text-gray-500">
                                  Choose from our underdog partner restaurants. 
                                  <a 
                                    href="https://docs.google.com/spreadsheets/d/1qYfcCwEjHLi4_mAOeNaQaAoXr95yK_1e9GooHYu66zY/edit?gid=251165720#gid=251165720" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-500 hover:underline ml-1"
                                  >
                                    View full list →
                                  </a>
                                </p>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )} */}
                    {/* </div>
                  )}
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="custom" />
                    <Label htmlFor="custom">✨ Create Your Own</Label>
                  </div>
                  {challengeType === "custom" && (
                    <div className="ml-6">
                      <FormField
                        control={form.control}
                        name="customDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe your creative content idea..."
                                rows={3}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </RadioGroup>
              </div> */}

              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                <h4 className="font-semibold text-white mb-3">✅ Confirmation Checklist</h4>
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="taggedHungryHub"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm text-white">I tagged @HungryHub in my post</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 py-4 text-lg font-bold shadow-lg transform hover:scale-105 transition-all duration-300"
                disabled={submitPostMutation.isPending}
              >
                {submitPostMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span>
                    Submitting your awesome content...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    🚀 Submit My Epic Content!
                  </span>
                )}
              </Button>
            </form>
          </Form>
            </div>

            {/* Recent Submissions */}
            <div className="mt-8 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <div className="mb-4">
                <h3 className="text-white text-xl font-semibold">📋 Recent Submissions</h3>
              </div>
              <div className="space-y-4">
            {recentPosts?.slice(0, 3).map((post) => (
              <div 
                key={post.id}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  post.status === 'approved' || post.status === 'validated'
                    ? 'bg-green-500/10 border-green-400/30 text-white' 
                    : post.status === 'rejected'
                    ? 'bg-red-500/10 border-red-400/30 text-white'
                    : 'bg-yellow-500/10 border-yellow-400/30 text-white'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {post.status === 'approved' || post.status === 'validated' ? '✅' : 
                     post.status === 'rejected' ? '❌' : '⏳'}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{post.challengeName}</p>
                    <p className="text-sm text-gray-300">
                      {post.platform === 'tiktok' ? 'TikTok' : 
                       post.platform === 'instagram' ? 'Instagram' :
                       post.platform === 'lemon8' ? 'Lemon8' :
                       post.platform === 'linkedin' ? 'LinkedIn' :
                       post.platform} • Posted on {
                        new Date(post.createdAt).toLocaleDateString()
                      }
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    post.status === 'approved' || post.status === 'validated' ? 'text-green-400' : 
                    post.status === 'rejected' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {post.status === 'approved' || post.status === 'validated' ? 'Approved' : 
                     post.status === 'rejected' ? 'Rejected' : 'Pending'}
                  </p>
                  <p className="text-sm text-gray-300">
                    {post.status === 'approved' || post.status === 'validated' ? `${post.points} points earned` : 
                     post.status === 'rejected' ? 'Not eligible for points' : 'Under review'}
                  </p>
                </div>
              </div>
            ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
