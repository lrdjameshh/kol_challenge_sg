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
import { Challenge, Post, SocialAccount, Department, extractAudioSchema } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Plus, CheckCircle, Upload, Search, Clock, Download, Music, AlertCircle } from "lucide-react";

// Create dynamic form schema that considers social account platform
const createFormSchema = (socialAccounts: SocialAccount[] | undefined) => z.object({
  name: z.string().min(1, "Name is required"),
  department: z.string().min(1, "Department is required"),
  contentType: z.enum(["video", "photo", "blog", "post", "review"], {
    required_error: "Please select a content type",
  }),
  socialAccountId: z.number().optional(),
  postUrl: z.string().optional(),
  photoFile: z.any().optional(),
  tiktokUrl: z.string().optional(),
  challengeType: z.enum(["preset", "custom"]),
  challengeId: z.number().optional(),
  customDescription: z.string().optional(),
  restaurantName: z.string().optional(),
  taggedHungryHub: z.boolean().refine((val) => val === true, "You must tag @HungryHub"),
}).refine((data) => {
  // For review content type, social account is not required (will be auto-assigned)
  if (data.contentType !== "review" && !data.socialAccountId) {
    return false;
  }
  
  // URL/link required for all content types except review
  if (data.contentType !== "review" && (!data.postUrl || data.postUrl.trim() === "")) {
    return false;
  }
  // URL validation is handled separately below
  return true;
}, {
  message: "Please select a social media account",
  path: ["socialAccountId"],
}).refine((data) => {
  // URL validation for non-review content
  if (data.contentType !== "review" && data.postUrl) {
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
  // Photo file required for review content type
  if (data.contentType === "review" && !data.photoFile) {
    return false;
  }
  return true;
}, {
  message: "Please upload a photo for review posts",
  path: ["photoFile"],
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
  teamId: z.number(),
  teamName: z.string(),
  createdForCampaign: z.boolean(),
});

export default function SubmitPost() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [challengeType, setChallengeType] = useState<"preset" | "custom">("preset");
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showSubmissionGuide, setShowSubmissionGuide] = useState(() => {
    // Always show for Guillaume's account (for testing)
    if (user?.email === 'guillaume@hungryhub.com') {
      return true;
    }
    // Show guide on first visit - check localStorage
    return !localStorage.getItem('hungryhub-submission-guide-seen');
  });
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [audioExtractionData, setAudioExtractionData] = useState<{
    audioUrl: string;
    format: string;
    extractionId: number;
  } | null>(null);
  const [isExtractingAudio, setIsExtractingAudio] = useState(false);
  const totalSteps = 4;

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
    queryKey: ["/api/social-accounts/team", user?.department],
    enabled: !!user?.department,
  });

  // Fetch departments from database
  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  // Create form schema based on available social accounts
  const formSchema = createFormSchema(socialAccounts);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.fullName || "",
      department: user?.department || "",
      contentType: undefined,
      socialAccountId: undefined,
      postUrl: "",
      photoFile: null,
      tiktokUrl: "",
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
      teamId: 1, // Default team ID, will be updated
      teamName: user?.department || "",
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
          throw new Error(`Duplicate account: This profile URL is already registered to ${errorData.duplicateAccount?.displayName} (${errorData.duplicateAccount?.teamName} team)`);
        }
        throw new Error(errorData.message || "Failed to add account");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-accounts/team", user?.department] });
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

  // Audio extraction function
  const extractAudioMutation = useMutation({
    mutationFn: async (tiktokUrl: string) => {
      const token = localStorage.getItem("auth_token");
      const response = await fetch("/api/extract-audio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ url: tiktokUrl, format: 'wav' }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to extract audio");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setAudioExtractionData(data);
      toast({
        title: "🎵 Audio Extracted Successfully!",
        description: "Your TikTok audio has been processed and is ready for download.",
      });
    },
    onError: (error: any) => {
      console.error("Audio extraction error:", error);
      toast({
        title: "Audio Extraction Failed",
        description: error.message || "Failed to extract audio from TikTok URL. Please check the URL and try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsExtractingAudio(false);
    },
  });

  const handleExtractAudio = () => {
    const tiktokUrl = form.getValues("tiktokUrl");
    if (!tiktokUrl || !tiktokUrl.trim()) {
      toast({
        title: "TikTok URL Required",
        description: "Please enter a valid TikTok URL first.",
        variant: "destructive",
      });
      return;
    }

    // Validate TikTok URL
    try {
      extractAudioSchema.parse({ url: tiktokUrl });
    } catch (error) {
      toast({
        title: "Invalid TikTok URL",
        description: "Please enter a valid TikTok URL (tiktok.com domain).",
        variant: "destructive",
      });
      return;
    }

    setIsExtractingAudio(true);
    extractAudioMutation.mutate(tiktokUrl);
  };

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

      let photoUrl = null;
      
      // Upload photo for review content type
      if (data.contentType === "review" && data.photoFile) {
        setIsUploadingPhoto(true);
        try {
          photoUrl = await uploadPhoto(data.photoFile);
          setUploadedPhotoUrl(photoUrl);
        } catch (error) {
          setIsUploadingPhoto(false);
          throw new Error("Failed to upload photo: " + (error as Error).message);
        }
        setIsUploadingPhoto(false);
      }

      const postData = {
        userId: user?.id || 1,
        challengeId: data.challengeId || null,
        challengeName,
        platform: data.contentType === "review" ? "other" : selectedAccount?.platform || "instagram",
        socialAccountId: data.contentType === "review" ? null : data.socialAccountId, // Will be auto-assigned on server
        postUrl: data.contentType === "review" ? null : data.postUrl,
        photoUrl,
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
          throw new Error(`Duplicate submission: This link was already posted by ${errorData.duplicatePost?.userName} (${errorData.duplicatePost?.department}) for "${errorData.duplicatePost?.challengeName}"`);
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
      setAudioExtractionData(null);
      setIsExtractingAudio(false);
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

  const handleGuideClose = () => {
    // Don't save to localStorage for Guillaume's account (for testing)
    if (user?.email !== 'guillaume@hungryhub.com') {
      localStorage.setItem('hungryhub-submission-guide-seen', 'true');
    }
    setShowSubmissionGuide(false);
    setCurrentStep(1);
  };

  const handleNextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleGuideClose();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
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
      {/* Submission Guide Dialog */}
      <Dialog open={showSubmissionGuide} onOpenChange={handleGuideClose}>
        <DialogContent className="sm:max-w-[700px] p-0" aria-describedby="submission-guide-description">
          <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 rounded-lg">
            <DialogHeader className="p-6 pb-4 border-b border-orange-100">
              <DialogTitle className="text-2xl font-bold text-center text-orange-900 flex items-center justify-center gap-2">
                {currentStep === 1 && <Search className="h-6 w-6 text-orange-600" />}
                {currentStep === 2 && <Upload className="h-6 w-6 text-green-600" />}
                {currentStep === 3 && <CheckCircle className="h-6 w-6 text-blue-600" />}
                {currentStep === 4 && <Clock className="h-6 w-6 text-purple-600" />}
                {t(`step${currentStep}Title`)}
              </DialogTitle>
              <div id="submission-guide-description" className="text-center mt-3">
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {t('stepXOfY').replace('{current}', currentStep.toString()).replace('{total}', totalSteps.toString())}
                </span>
              </div>
            </DialogHeader>
            
            <div className="px-6 py-6">
              {/* Current Step Content */}
              <div className="min-h-[300px] flex flex-col">
                <div className="flex-1">
                  <div className="text-center mb-6">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                      currentStep === 1 ? 'bg-orange-100' :
                      currentStep === 2 ? 'bg-green-100' :
                      currentStep === 3 ? 'bg-blue-100' : 'bg-purple-100'
                    }`}>
                      {currentStep === 1 && <Search className="h-8 w-8 text-orange-600" />}
                      {currentStep === 2 && <Upload className="h-8 w-8 text-green-600" />}
                      {currentStep === 3 && <CheckCircle className="h-8 w-8 text-blue-600" />}
                      {currentStep === 4 && <Clock className="h-8 w-8 text-purple-600" />}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {t(`step${currentStep}Title`)}
                    </h3>
                    <p className="text-gray-600 text-base leading-relaxed mb-4">
                      {t(`step${currentStep}Desc`)}
                    </p>
                  </div>
                  
                  {/* Detailed explanation */}
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <span className="text-lg">💡</span>
                      {t('language') === 'en' ? 'Pro Tips' : 'เคล็ดลับโปร'}
                    </h4>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {t(`step${currentStep}DetailedDesc`)}
                    </p>
                  </div>
                </div>
                
                {/* Progress dots */}
                <div className="flex justify-center gap-2 mt-6 mb-4">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        step === currentStep 
                          ? 'bg-orange-600' 
                          : step < currentStep 
                            ? 'bg-green-500' 
                            : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
                
                {/* Navigation buttons */}
                <div className="flex justify-between items-center">
                  <Button 
                    onClick={handlePrevStep}
                    variant="outline"
                    disabled={currentStep === 1}
                    className={`px-6 ${currentStep === 1 ? 'invisible' : ''}`}
                  >
                    {t('back')}
                  </Button>
                  
                  <Button 
                    onClick={handleNextStep}
                    className={`px-6 ${
                      currentStep === totalSteps 
                        ? 'bg-green-600 hover:bg-green-700' 
                        : 'bg-orange-600 hover:bg-orange-700'
                    } text-white rounded-full font-semibold`}
                  >
                    {currentStep === totalSteps ? t('gotIt') : t('next')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-hungryhub-dark mb-2 animate-bounce">🚀 {t('submitYourContent')}</h2>
        <p className="text-lg text-gray-600">{t('shareYourExperience')}</p>
        <div className="mt-4 p-6 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl border-2 border-yellow-300 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl animate-pulse">🔥</span>
            <h3 className="text-xl font-bold text-orange-800">{t('teamCompetitionMode')}</h3>
          </div>
          <p className="text-orange-700 font-medium">
            Every post you submit earns points for your team in the "Beyond the Buffet" competition!
          </p>
        </div>
      </div>

      <Card className="shadow-xl border-2 border-hungryhub-red">
        <CardHeader className="bg-gradient-to-r from-hungryhub-red to-red-600 text-white rounded-t-lg">
          <CardTitle className="text-xl flex items-center gap-3">
            <span className="text-2xl">📱</span>
{t('contentSubmissionPortal')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>👤 {t('yourName')}</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          readOnly 
                          disabled
                          className="bg-gray-50 cursor-not-allowed"
                          placeholder="Your name will be auto-filled" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>📝 Type of Content</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select content type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="video">🎥 Video</SelectItem>
                          <SelectItem value="photo">📸 Photo</SelectItem>
                          <SelectItem value="blog">✍️ Blog</SelectItem>
                          <SelectItem value="post">📱 Post (X, LinkedIn, Facebook...)</SelectItem>
                          <SelectItem value="review">⭐ Review (App Store/Google Play)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>🏢 Team</FormLabel>
                      <FormControl>
                        <Input 
                          value={field.value} 
                          readOnly 
                          disabled
                          className="bg-gray-50 cursor-not-allowed"
                          placeholder="Your team will be auto-filled" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

{/* Social Media Account - hidden for Review content type */}
              {form.watch("contentType") !== "review" ? (
                <FormField
                  control={form.control}
                  name="socialAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>📱 Social Media Account</FormLabel>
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
                                    {account.createdForCampaign && (
                                      <span className="text-xs bg-hungryhub-red text-white px-1 rounded">1.5x</span>
                                    )}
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
                                    <FormLabel>Platform</FormLabel>
                                    <FormControl>
                                      <Select onValueChange={field.onChange}>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Select platform" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="tiktok">TikTok</SelectItem>
                                          <SelectItem value="instagram">Instagram</SelectItem>
                                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                                          <SelectItem value="facebook">Facebook</SelectItem>
                                          <SelectItem value="x">X (Twitter)</SelectItem>
                                          <SelectItem value="lemon8">Lemon8</SelectItem>
                                          <SelectItem value="pantip">Pantip</SelectItem>
                                          <SelectItem value="youtube">YouTube</SelectItem>
                                          <SelectItem value="threads">Threads</SelectItem>
                                          <SelectItem value="discord">Discord</SelectItem>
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
                                      <FormLabel>Username</FormLabel>
                                      <FormControl>
                                        <Input placeholder="@username" {...field} />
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
                                      <FormLabel>Display Name</FormLabel>
                                      <FormControl>
                                        <Input placeholder="Your Name" {...field} />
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
                                    <FormLabel>Profile URL</FormLabel>
                                    <FormControl>
                                      <Input placeholder="https://..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              
                              <FormField
                                control={addAccountForm.control}
                                name="createdForCampaign"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>
                                        Account created for this campaign
                                      </FormLabel>
                                      <p className="text-sm text-muted-foreground">
                                        Check this if you created this social media account specifically for HungryHub campaign. 
                                        <strong className="text-hungryhub-red"> This gives you 1.5x bonus points!</strong>
                                      </p>
                                    </div>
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
                    <p className="text-sm text-gray-500">
                      {t('selectSocialAccountText')}
                    </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">🏪</span>
                    <span className="font-medium text-blue-900">App Store / Google Play Review</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Reviews will be automatically tracked under our review platform account
                  </p>
                </div>
              )}

              {/* Conditional rendering for post URL vs photo upload */}
              {form.watch("contentType") === "review" ? (
                <FormField
                  control={form.control}
                  name="photoFile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>📸 Upload Review Screenshot</FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 5 * 1024 * 1024) { // 5MB limit
                                    toast({
                                      title: "File too large",
                                      description: "Please choose a file smaller than 5MB",
                                      variant: "destructive",
                                    });
                                    return;
                                  }
                                  field.onChange(file);
                                  // Show image preview immediately
                                  const reader = new FileReader();
                                  reader.onload = (e) => {
                                    const preview = document.getElementById('photo-preview');
                                    if (preview && e.target?.result) {
                                      preview.style.display = 'block';
                                      (preview as HTMLImageElement).src = e.target.result as string;
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="hidden"
                              id="photo-upload"
                            />
                            <label
                              htmlFor="photo-upload"
                              className="cursor-pointer flex flex-col items-center justify-center text-center"
                            >
                              <Upload className="h-12 w-12 text-gray-400 mb-4" />
                              <p className="text-lg font-semibold text-gray-700 mb-2">
                                Click to upload review screenshot
                              </p>
                              <p className="text-sm text-gray-500">
                                PNG, JPG up to 5MB
                              </p>
                            </label>
                          </div>
                          
                          {field.value && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                                <div className="flex items-center gap-3">
                                  <CheckCircle className="h-5 w-5 text-green-600" />
                                  <span className="text-sm font-medium text-green-800">
                                    {field.value.name}
                                  </span>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    field.onChange(null);
                                    const preview = document.getElementById('photo-preview');
                                    if (preview) {
                                      preview.style.display = 'none';
                                    }
                                  }}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  Remove
                                </Button>
                              </div>
                              <img 
                                id="photo-preview" 
                                className="w-full max-w-md rounded-lg border-2 border-gray-200" 
                                style={{ display: 'none' }}
                                alt="Photo preview"
                              />
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <p className="text-sm text-gray-500">
                        Upload a screenshot of your app store/Google Play review for HungryHub
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="postUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>🔗 Content Link or Platform</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://tiktok.com/@yourpost, www.instagram.com/p/yourpost, or 'Apple App Store'" 
                          {...field} 
                        />
                      </FormControl>
                      <p className="text-sm text-gray-500">
                        Paste the direct link (https://, www.) or enter platform name (e.g., "Apple App Store", "Google Play", "LinkedIn")
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* TikTok Audio Extraction - Show only for video content from TikTok */}
              {form.watch("contentType") === "video" && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Music className="h-5 w-5 text-pink-600" />
                      <h4 className="font-semibold text-pink-900">🎵 TikTok Audio Extraction</h4>
                    </div>
                    <p className="text-sm text-pink-700 mb-4">
                      Extract audio from your TikTok video for transcription and analysis. This feature helps with content optimization and accessibility.
                    </p>
                    
                    <FormField
                      control={form.control}
                      name="tiktokUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>🔗 TikTok Video URL</FormLabel>
                          <div className="flex gap-2">
                            <FormControl className="flex-1">
                              <Input 
                                placeholder="https://www.tiktok.com/@username/video/..." 
                                {...field} 
                              />
                            </FormControl>
                            <Button
                              type="button"
                              onClick={handleExtractAudio}
                              disabled={isExtractingAudio || !field.value}
                              className="bg-pink-600 hover:bg-pink-700 text-white"
                            >
                              {isExtractingAudio ? (
                                <>
                                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                                  Extracting...
                                </>
                              ) : (
                                <>
                                  <Music className="h-4 w-4 mr-2" />
                                  Extract Audio
                                </>
                              )}
                            </Button>
                          </div>
                          <p className="text-sm text-gray-500">
                            Enter a valid TikTok URL to extract the audio as a WAV file for transcription
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {/* Audio Extraction Results */}
                    {audioExtractionData && (
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <h5 className="font-semibold text-green-900">Audio Extracted Successfully!</h5>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-green-700">
                            <p className="font-medium">Format: {audioExtractionData.format.toUpperCase()}</p>
                            <p>Ready for download and transcription</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(audioExtractionData.audioUrl, '_blank')}
                              className="text-green-600 border-green-600 hover:bg-green-50"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download Audio
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              Proceed to Transcribe
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Extraction Error */}
                    {extractAudioMutation.isError && (
                      <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 text-red-600" />
                          <h5 className="font-semibold text-red-900">Audio Extraction Failed</h5>
                        </div>
                        <p className="text-sm text-red-700 mt-2">
                          {extractAudioMutation.error?.message || "Failed to extract audio. Please check the URL and try again."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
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
                      {form.watch("challengeId") === 4 && (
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
                      )}
                    </div>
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
              </div>

              <div className="bg-hungryhub-beige rounded-lg p-4">
                <h4 className="font-semibold text-hungryhub-dark mb-3">✅ Confirmation Checklist</h4>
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
                          <FormLabel className="text-sm">I tagged @HungryHub in my post</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-hungryhub-red to-red-600 text-white hover:from-red-600 hover:to-red-700 py-4 text-lg font-bold shadow-lg transform hover:scale-105 transition-all duration-300"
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
        </CardContent>
      </Card>

      {/* Recent Submissions */}
      <Card className="shadow-lg mt-8">
        <CardHeader>
          <CardTitle>📋 Recent Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentPosts?.slice(0, 3).map((post) => (
              <div 
                key={post.id}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  post.status === 'approved' || post.status === 'validated'
                    ? 'bg-green-50 border-green-200' 
                    : post.status === 'rejected'
                    ? 'bg-red-50 border-red-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {post.status === 'approved' || post.status === 'validated' ? '✅' : 
                     post.status === 'rejected' ? '❌' : '⏳'}
                  </span>
                  <div>
                    <p className="font-semibold">{post.challengeName}</p>
                    <p className="text-sm text-gray-600">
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
                    post.status === 'approved' || post.status === 'validated' ? 'text-green-600' : 
                    post.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {post.status === 'approved' || post.status === 'validated' ? 'Approved' : 
                     post.status === 'rejected' ? 'Rejected' : 'Pending'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {post.status === 'approved' || post.status === 'validated' ? `${post.points} points earned` : 
                     post.status === 'rejected' ? 'Not eligible for points' : 'Under review'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      </div>
    </>
  );
}
