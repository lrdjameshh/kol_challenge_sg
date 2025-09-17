import { useState } from "react";
import { useFieldArray } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { registerWithSocialSchema, type RegisterWithSocial } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Camera, Upload, Plus, Instagram, Music, Trash2 } from "lucide-react";
import type { UploadResult } from "@uppy/core";

interface RegisterResponse {
  user: {
    id: number;
    email: string;
    fullName: string;
    nickname: string;
    photo: string | null;
  };
  token: string;
}

export default function Register() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");


  const form = useForm<RegisterWithSocial>({
    resolver: zodResolver(registerWithSocialSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      fullName: "",
      nickname: "",
      photo: "",
      socialAccounts: [{
        platform: "tiktok" as const,
        username: "",
        displayName: "",
        profileUrl: "",
        createdForCampaign: false,
      }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "socialAccounts",
  });

  const handleImageUpload = async () => {
    try {
      const response = await fetch("/api/objects/upload", { method: "POST" });
      const data = await response.json();
      return { method: "PUT" as const, url: data.uploadURL };
    } catch (error) {
      console.error("Error getting upload URL:", error);
      throw error;
    }
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const imageUrl = uploadedFile.uploadURL || "";
      setUploadedImageUrl(imageUrl);
      form.setValue("photo", imageUrl);
      toast({
        title: t("Success!"),
        description: "Profile image uploaded successfully",
      });
    }
  };

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterWithSocial): Promise<RegisterResponse> => {
      // Remove confirmPassword before sending to API
      const { confirmPassword, ...registrationData } = data;
      const response = await apiRequest("POST", "/api/auth/register", registrationData);
      return await response.json();
    },
    onSuccess: (data) => {
      // Store authentication token
      localStorage.setItem('auth-token', data.token);
      
      toast({
        title: "Registration successful!",
        description: `Welcome to HungryHub, ${data.user.fullName}! You're all set to start participating in challenges.`,
      });

      // Redirect to home page
      window.location.href = "/";
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    },
  });


  const onSubmit = (data: RegisterWithSocial) => {
    setIsLoading(true);
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-hungryhub-beige to-orange-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-hungryhub-dark">
             {t('Join the Challenge')}
          </CardTitle>
          <CardDescription>
            {t('createAccount')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('email')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="your.email@example.com" 
                        {...field}
                        disabled={isLoading}
                        data-testid="input-email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('password')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Minimum 6 characters" 
                        {...field}
                        disabled={isLoading}
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Re-enter your password" 
                        {...field}
                        disabled={isLoading}
                        data-testid="input-confirm-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fullName')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="John Doe" 
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('nickname')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="John" 
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <FormField
                control={form.control}
                name="photo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profilePhoto')} ({t('optional')})</FormLabel>
                    <div className="space-y-2">
                      {uploadedImageUrl && (
                        <div className="flex items-center space-x-2 p-2 bg-green-50 rounded-md">
                          <Camera className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-700">{t('imageUploaded')}</span>
                        </div>
                      )}
                      <ObjectUploader
                        maxNumberOfFiles={1}
                        maxFileSize={5 * 1024 * 1024} // 5MB
                        onGetUploadParameters={handleImageUpload}
                        onComplete={handleUploadComplete}
                        buttonClassName="w-full"
                      >
                        <div className="flex items-center justify-center space-x-2">
                          <Upload className="h-4 w-4" />
                          <span>{t('uploadProfileImage')}</span>
                        </div>
                      </ObjectUploader>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Social Media Accounts Section */}
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-hungryhub-dark">
                      Social Media Accounts
                    </h3>
                    <p className="text-sm text-gray-600">
                      Add your social media accounts
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({
                      platform: "tiktok" as const,
                      username: "",
                      displayName: "",
                      profileUrl: "",
                      createdForCampaign: false,
                    })}
                    disabled={isLoading}
                    data-testid="button-add-social-account"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
                
                {fields.map((field, index) => (
                  <div key={field.id} className="space-y-3 p-3 border rounded-lg bg-white">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        Account {index + 1}
                      </span>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                          disabled={isLoading}
                          data-testid={`button-remove-social-account-${index}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                    
                    <FormField
                      control={form.control}
                      name={`socialAccounts.${index}.platform`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Platform</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select platform" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="tiktok">
                                <div className="flex items-center">
                                  <Music className="h-4 w-4 mr-2" />
                                  TikTok
                                </div>
                              </SelectItem>
                              <SelectItem value="instagram">
                                <div className="flex items-center">
                                  <Instagram className="h-4 w-4 mr-2" />
                                  Instagram
                                </div>
                              </SelectItem>
                              <SelectItem value="youtube">YouTube</SelectItem>
                              <SelectItem value="facebook">Facebook</SelectItem>
                              <SelectItem value="x">X (Twitter)</SelectItem>
                              <SelectItem value="linkedin">LinkedIn</SelectItem>
                              <SelectItem value="threads">Threads</SelectItem>
                              <SelectItem value="lemon8">Lemon8</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name={`socialAccounts.${index}.username`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input 
                              type="text" 
                              placeholder="@your_username" 
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name={`socialAccounts.${index}.displayName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Display Name</FormLabel>
                          <FormControl>
                            <Input 
                              type="text" 
                              placeholder="Your Display Name" 
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name={`socialAccounts.${index}.profileUrl`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profile URL</FormLabel>
                          <FormControl>
                            <Input 
                              type="url" 
                              placeholder="https://..." 
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </div>

              <Button 
                type="submit" 
                className="w-full bg-hungryhub-red hover:bg-red-600"
                disabled={isLoading}
                data-testid="button-create-account"
              >
{isLoading ? t('creatingAccount') : t('createAccount')}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
{t('alreadyHaveAccount')}{" "}
              <Link href="/login" className="text-hungryhub-red hover:underline font-medium">
                {t('signInHere')}
              </Link>
            </p>
          </div>

          <div className="mt-4 p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-800">
              <strong>Note:</strong> By creating an account, you accept our Terms & Conditions and privacy policy. If you do not agree with these terms, please do not create an account.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}