import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Challenge, Post } from "@shared/schema";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  department: z.string().min(1, "Department is required"),
  postUrl: z.string().url("Please enter a valid URL"),
  challengeType: z.enum(["preset", "custom"]),
  challengeId: z.number().optional(),
  customDescription: z.string().optional(),
  taggedHungryHub: z.boolean().refine((val) => val === true, "You must tag @HungryHub"),
  usedHashtag: z.boolean().refine((val) => val === true, "You must use #HungryHubStaffUGC"),
  isAuthentic: z.boolean().refine((val) => val === true, "Content must be authentic"),
});

export default function SubmitPost() {
  const { toast } = useToast();
  const [challengeType, setChallengeType] = useState<"preset" | "custom">("preset");

  const { data: challenges, isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges/active"],
  });

  const { data: recentPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      department: "",
      postUrl: "",
      challengeType: "preset",
      challengeId: undefined,
      customDescription: "",
      taggedHungryHub: false,
      usedHashtag: false,
      isAuthentic: false,
    },
  });

  const submitPostMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const platform = data.postUrl.includes("tiktok") ? "tiktok" : "instagram";
      const challengeName = data.challengeType === "preset" 
        ? challenges?.find(c => c.id === data.challengeId)?.name || "Unknown"
        : "Custom Challenge";

      const postData = {
        userId: 1, // In a real app, this would come from auth
        challengeId: data.challengeId,
        challengeName,
        platform,
        postUrl: data.postUrl,
        customDescription: data.customDescription,
      };

      return apiRequest("POST", "/api/posts", postData);
    },
    onSuccess: () => {
      toast({
        title: "🎉 Post submitted successfully!",
        description: "Your submission is being reviewed.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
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

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-hungryhub-dark mb-2">📝 Submit Your Post</h2>
        <p className="text-gray-600">Share your HungryHub experience and earn rewards!</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Post Submission Form</CardTitle>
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
                      <FormLabel>👤 Your Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>🏢 Department</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="marketing">Marketing</SelectItem>
                            <SelectItem value="tech">Tech</SelectItem>
                            <SelectItem value="sales">Sales</SelectItem>
                            <SelectItem value="operations">Operations</SelectItem>
                            <SelectItem value="customer-success">Customer Success</SelectItem>
                            <SelectItem value="hr">Human Resources</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="postUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>🔗 Social Media Link</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="https://tiktok.com/@yourpost or https://instagram.com/p/yourpost" 
                        {...field} 
                      />
                    </FormControl>
                    <p className="text-sm text-gray-500">Paste the direct link to your TikTok or Instagram post</p>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                                  {challenges?.map((challenge) => (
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
                  <FormField
                    control={form.control}
                    name="usedHashtag"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm">I used the hashtag #HungryHubStaffUGC</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isAuthentic"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm">My content is authentic and represents my genuine experience</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-hungryhub-red text-white hover:bg-red-700"
                disabled={submitPostMutation.isPending}
              >
                {submitPostMutation.isPending ? "Submitting..." : "🚀 Submit My Post"}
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
                  post.status === 'approved' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {post.status === 'approved' ? '✅' : '⏳'}
                  </span>
                  <div>
                    <p className="font-semibold">{post.challengeName}</p>
                    <p className="text-sm text-gray-600">
                      {post.platform === 'tiktok' ? 'TikTok' : 'Instagram'} • {
                        new Date(post.createdAt).toLocaleDateString()
                      }
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    post.status === 'approved' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {post.status === 'approved' ? 'Approved' : 'Pending'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {post.status === 'approved' ? `฿${post.earnings} credited` : 'Under review'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
