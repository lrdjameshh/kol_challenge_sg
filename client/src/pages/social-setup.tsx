import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import { Plus, Instagram, Music, CheckCircle } from "lucide-react";
import type { SocialAccount } from "@shared/schema";

const socialAccountSchema = z.object({
  platform: z.enum(["tiktok", "instagram", "linkedin", "facebook", "x", "lemon8", "pantip", "youtube", "threads", "discord", "other"]),
  username: z.string().min(1, "Username is required"),
  displayName: z.string().min(1, "Display name is required"),
  profileUrl: z.string().url("Please enter a valid profile URL"),
  createdForCampaign: z.boolean(),
});

export default function SocialSetup() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const queryClient = useQueryClient();

  const { data: socialAccounts, refetch } = useQuery<SocialAccount[]>({
    queryKey: ["/api/social-accounts"],
  });

  const form = useForm<z.infer<typeof socialAccountSchema>>({
    resolver: zodResolver(socialAccountSchema),
    defaultValues: {
      platform: undefined,
      username: "",
      displayName: "",
      profileUrl: "",
      createdForCampaign: true,
    },
  });

  const addAccountMutation = useMutation({
    mutationFn: async (data: z.infer<typeof socialAccountSchema>) => {
      const response = await apiRequest("POST", "/api/social-accounts", data);
      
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
      refetch();
      form.reset();
      toast({
        title: "Success!",
        description: "Social media account added successfully",
      });
      
      // Move to next step if this was the first account
      if (currentStep === 0) {
        setCurrentStep(1);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add social media account",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof socialAccountSchema>) => {
    addAccountMutation.mutate(data);
  };

  const handleSkip = () => {
    window.location.href = "/";
  };

  const handleContinue = () => {
    window.location.href = "/";
  };

  const platforms = [
    { value: "tiktok", label: "TikTok", icon: Music },
    { value: "instagram", label: "Instagram", icon: Instagram },
    { value: "facebook", label: "Facebook" },
    { value: "youtube", label: "YouTube" },
    { value: "other", label: "Other" },
  ];

  const hasAccounts = socialAccounts && socialAccounts.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-hungryhub-beige to-orange-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-hungryhub-dark">
            📱 Add Your Social Media
          </CardTitle>
          <CardDescription className="text-lg">
            Connect your TikTok and Instagram accounts to participate in the Thailand Challenge
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress indicator */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= 0 ? 'bg-hungryhub-red text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                1
              </div>
              <div className={`w-12 h-1 ${currentStep >= 1 ? 'bg-hungryhub-red' : 'bg-gray-200'}`} />
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= 1 ? 'bg-hungryhub-red text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Step 1: Add social accounts */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold text-hungryhub-dark mb-2">
                  Step 1: Add Your Social Media Accounts
                </h3>
                <p className="text-gray-600">
                  Add your TikTok and Instagram accounts to get started
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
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
                              {platforms.map((platform) => (
                                <SelectItem key={platform.value} value={platform.value}>
                                  {platform.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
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
                      control={form.control}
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
                    control={form.control}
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
                  
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={addAccountMutation.isPending}
                      className="flex-1 bg-hungryhub-red hover:bg-hungryhub-dark"
                    >
                      {addAccountMutation.isPending ? "Adding..." : "Add Account"}
                    </Button>
                  </div>
                </form>
              </Form>

              {/* Show added accounts */}
              {hasAccounts && (
                <div className="space-y-3">
                  <h4 className="font-medium text-hungryhub-dark">Added Accounts:</h4>
                  {socialAccounts.map((account) => (
                    <div key={account.id} className="flex items-center justify-between p-3 bg-hungryhub-beige rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="capitalize font-medium">{account.platform}</span>
                        <span className="text-gray-600">@{account.username}</span>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={handleSkip} className="flex-1">
                  Skip for now
                </Button>
                {hasAccounts && (
                  <Button 
                    onClick={() => setCurrentStep(1)} 
                    className="flex-1 bg-hungryhub-red hover:bg-hungryhub-dark"
                  >
                    Continue
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Completion */}
          {currentStep === 1 && (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-hungryhub-dark mb-2">
                  You're All Set!
                </h3>
                <p className="text-gray-600">
                  Your social media accounts have been added. You can now start submitting content for the Thailand Challenge.
                </p>
              </div>

              <div className="bg-hungryhub-beige p-4 rounded-lg">
                <h4 className="font-medium text-hungryhub-dark mb-2">Next Steps:</h4>
                <ul className="text-sm text-gray-700 space-y-1 text-left">
                  <li>• Check out the current challenges</li>
                  <li>• Submit your first post</li>
                  <li>• Track your progress on the leaderboard</li>
                </ul>
              </div>

              <Button 
                onClick={handleContinue}
                className="w-full bg-hungryhub-red hover:bg-hungryhub-dark"
              >
                Continue to App
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}