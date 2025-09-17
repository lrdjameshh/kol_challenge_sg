import React from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Leaderboard from "@/pages/leaderboard";
import SubmitPost from "@/pages/submit-post";
import Prizes from "@/pages/prizes";
import AdminDatabase from "@/pages/admin-database";
import AdminGuard from "@/components/admin-guard";
import Login from "@/pages/login";
import Register from "@/pages/register";
import VideoPosts from "@/pages/video-posts";
import Profile from "@/pages/profile";
import Terms from "@/pages/terms";
import SocialSetup from "@/pages/social-setup";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PostsSection from "@/components/PostsSection";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  React.useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-hungryhub-red"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Auth routes - no protection needed */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/terms" component={Terms} />
      
      {/* Social setup - protected route */}
      <Route path="/social-setup">
        {() => (
          <ProtectedRoute>
            <SocialSetup />
          </ProtectedRoute>
        )}
      </Route>
      {/* Public routes - accessible without login */}
      <Route path="/">
        {() => (
          <div className="min-h-screen bg-hungryhub-beige flex flex-col">
            <Header />
            <main className="flex-1 w-full">
              <Home />
            </main>
            <Footer />
          </div>
        )}
      </Route>
      <Route path="/leaderboard">
        {() => (
          <div className="min-h-screen bg-hungryhub-beige flex flex-col">
            <Header />
            <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 bg-[#111926]">
              <Leaderboard />
            </main>
            <Footer />
          </div>
        )}
      </Route>
      {/* Protected routes - require login */}
      <Route path="/submit">
        {() => (
          <ProtectedRoute>
            <div className="min-h-screen bg-hungryhub-beige flex flex-col">
              <Header />
              <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
                <SubmitPost />
              </main>
              <Footer />
            </div>
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/submit-post">
        {() => (
          <ProtectedRoute>
            <div className="min-h-screen bg-hungryhub-beige flex flex-col">
              <Header />
              <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
                <SubmitPost />
              </main>
              <Footer />
            </div>
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/videos">
        {() => (
          <div className="min-h-screen bg-hungryhub-beige flex flex-col">
            <Header />
            <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
              <VideoPosts />
            </main>
            <Footer />
          </div>
        )}
      </Route>
      <Route path="/posts">
        {() => (
          <div className="min-h-screen bg-hungryhub-beige flex flex-col">
            <Header />
            <main className="flex-1 w-full">
              <PostsSection />
            </main>
            <Footer />
          </div>
        )}
      </Route>
      <Route path="/admin">
        {() => (
          <ProtectedRoute>
            <div className="min-h-screen bg-hungryhub-beige flex flex-col">
              <Header />
              <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
                <AdminGuard>
                  <AdminDatabase />
                </AdminGuard>
              </main>
              <Footer />
            </div>
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/profile">
        {() => (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
