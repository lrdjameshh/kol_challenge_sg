import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Trophy, Target, Users, TrendingUp } from "lucide-react";
import heroImage from "@/assets/hero-food-spread.svg";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Delicious food spread" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <Badge className="mb-6 text-sm px-4 py-2 bg-orange-500/20 text-orange-300 border-orange-500/30">
            7-Week Internal Marketing Campaign
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Hungry Hubs
            <span className="block text-3xl md:text-4xl text-orange-400 mt-2">
              Beyond the Buffet
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Join our internal campaign to showcase culinary creativity, build team spirit, and celebrate the vibrant food culture that brings us together.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="text-lg px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white">
              <Link href="/challenges">View Current Challenges</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-4 bg-white/10 border-white/30 text-white hover:bg-white/20">
              <Link href="/leaderboard">Check Leaderboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Campaign Overview */}
      <section className="py-20 px-6 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-hungryhub-dark mb-4">Campaign Overview</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              A 7-week journey celebrating food culture, creativity, and team collaboration through engaging social media challenges.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-orange-300">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-200 transition-all duration-300">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-2xl">7 Weeks</CardTitle>
                <CardDescription>Campaign Duration</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">Weekly challenges with bonus activities</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-red-300">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-red-200 transition-all duration-300">
                  <Users className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle className="text-2xl">5 Teams</CardTitle>
                <CardDescription>Departmental Competition</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">Cross-department collaboration and friendly rivalry</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-yellow-300">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-200 transition-all duration-300">
                  <Target className="h-6 w-6 text-yellow-600" />
                </div>
                <CardTitle className="text-2xl">2 Challenges</CardTitle>
                <CardDescription>Weekly Activities</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">Primary and bonus challenges each week</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-green-300">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-all duration-300">
                  <Trophy className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Points</CardTitle>
                <CardDescription>Reward System</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">Earn points for participation and engagement</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Current Week Highlight */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-orange-100 text-orange-700 border-orange-300">
            Week 1 • Current Challenge
          </Badge>
          
          <h2 className="text-4xl font-bold text-hungryhub-dark mb-6">This Week's Challenge</h2>
          
          <Card className="shadow-xl border-2 border-orange-200">
            <CardHeader>
              <CardTitle className="text-2xl text-orange-600">My Favorite Bite</CardTitle>
              <CardDescription className="text-lg">
                Share a photo or short video of your favorite restaurant meal, highlighting what makes it special to you.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap justify-center gap-2">
                <Badge className="bg-black text-white">TikTok</Badge>
                <Badge className="bg-yellow-100 text-yellow-800">Lemon8</Badge>
                <Badge className="bg-pink-100 text-pink-800">Instagram</Badge>
              </div>
              
              <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="outline">#HungryHubs</Badge>
                <Badge variant="outline">#MyFavoriteBite</Badge>
                <Badge variant="outline">#BeyondTheBuffet</Badge>
              </div>
              
              <Button asChild size="lg" className="mt-6 bg-orange-500 hover:bg-orange-600">
                <Link href="/challenges">View All Challenges</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-16 px-6 bg-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <TrendingUp className="h-8 w-8 text-orange-500 mr-2" />
                <span className="text-3xl font-bold text-hungryhub-dark">245</span>
              </div>
              <p className="text-gray-600">Total Submissions This Week</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Users className="h-8 w-8 text-red-500 mr-2" />
                <span className="text-3xl font-bold text-hungryhub-dark">50</span>
              </div>
              <p className="text-gray-600">Active Participants</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Trophy className="h-8 w-8 text-yellow-500 mr-2" />
                <span className="text-3xl font-bold text-hungryhub-dark">1,850</span>
              </div>
              <p className="text-gray-600">Highest Team Score</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}