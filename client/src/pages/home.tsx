import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Calendar, Trophy, Target, Users, TrendingUp, Clock, FileText, HelpCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import heroImage from "@assets/HungryHub image Hero_1753672549976.jpg";

export default function Home() {
  const { t } = useLanguage();
  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  const { data: teams } = useQuery({
    queryKey: ["/api/leaderboard/team"],
  });

  const { data: challenges } = useQuery({
    queryKey: ["/api/challenges"],
  });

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
            {t('campaignBadge')}
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            {t('heroTitle')}
            <span className="block text-3xl md:text-4xl text-orange-400 mt-2">
              {t('heroSubtitle')}
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            {t('heroDescription')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="text-lg px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white">
              <Link href="/challenges">{t('viewCurrentChallenges')}</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-4 bg-white/10 border-white/30 text-white hover:bg-white/20">
              <Link href="/leaderboard">{t('checkLeaderboard')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Campaign Overview */}
      <section className="py-20 px-6 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-hungryhub-dark mb-4">{t('campaignOverview')}</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('campaignOverviewDesc')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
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
                <CardDescription>{t('departmentalCompetition')}</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">{t('crossDepartmentCollaboration')}</p>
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


          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-4xl font-bold text-hungryhub-dark mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get answers to common questions about the campaign rules, submissions, and scoring
            </p>
          </div>

          <Card className="shadow-lg border-2 border-blue-200">
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    Can I post content for a challenge after it has finished?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    Yes! You can submit content for past challenges under "Other Challenges" when submitting a post. 
                    However, these submissions won't count toward the current week's challenge prizes but will still 
                    contribute to your team's overall points throughout the campaign.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    What social media platforms are allowed for submissions?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    All challenges accept submissions from <strong>TikTok and Instagram</strong> only. Make sure your 
                    content is posted on one of these authorized platforms and include the direct post URL when submitting.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    How are points calculated for my posts?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    Points are calculated based on multiple factors: views, engagement (likes, comments, shares), 
                    content type multipliers, platform bonuses, and new account bonuses. Video content typically 
                    earns higher points than photos. Check the leaderboard for detailed point breakdowns.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-4">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    When do new challenges get revealed each week?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    New challenges are revealed every <strong>Tuesday at midnight Bangkok time</strong> and run from 
                    Wednesday to Wednesday. This gives you time to plan your content before the challenge week officially starts.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-5">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    Can I submit multiple posts for the same challenge?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    Yes! You can submit multiple posts for each challenge. Each submission earns points based on its 
                    individual performance, so more quality content means more opportunities to score points for your team.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-6">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    What if my post gets rejected? Can I resubmit?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    If your post is rejected, you'll receive feedback on why it didn't meet the challenge requirements. 
                    You can absolutely create and submit new content that addresses the feedback. There's no limit on 
                    resubmissions as long as they meet the guidelines.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-7">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    How do team competitions work? Are there individual prizes?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    The campaign focuses on <strong>team-based competition only</strong>. All prizes are awarded to 
                    winning teams, not individuals. Your posts contribute points to your department's team total, 
                    fostering collaboration and collective success rather than individual competition.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-8">
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-blue-600">
                    Do I need to use my personal social media accounts?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-700 leading-relaxed">
                    You can use personal accounts or create new dedicated accounts for the campaign. New accounts 
                    receive bonus point multipliers to help level the playing field. Make sure to link your social 
                    accounts in your profile for proper attribution.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Campaign Timeline & Participation Details */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Campaign Timeline */}
            <Card className="shadow-lg border-2 border-orange-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-orange-600" />
                  </div>
                  <CardTitle className="text-xl text-hungryhub-dark">Campaign Timeline</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Duration</span>
                  <span className="text-hungryhub-dark font-semibold">7 Weeks</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Start Date</span>
                  <span className="text-hungryhub-dark font-semibold">August 1, 2025</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Challenge Schedule</span>
                  <span className="text-hungryhub-dark font-semibold">Wednesday to Wednesday</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Challenge Release</span>
                  <span className="text-hungryhub-dark font-semibold">Wednesdays at Midnight</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">End Date</span>
                  <span className="text-hungryhub-dark font-semibold">September 15, 2025</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-600 font-medium">Challenges per Week</span>
                  <span className="text-hungryhub-dark font-semibold">2</span>
                </div>
              </CardContent>
            </Card>

            {/* Participation Details */}
            <Card className="shadow-lg border-2 border-green-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-green-600" />
                  </div>
                  <CardTitle className="text-xl text-hungryhub-dark">Participation Details</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">{t('numberOfTeams')}</span>
                  <span className="text-hungryhub-dark font-semibold">6 Teams</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Expected Participants</span>
                  <span className="text-hungryhub-dark font-semibold">
                    {users?.length || 50}+ Employees
                  </span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Platforms</span>
                  <span className="text-hungryhub-dark font-semibold">5+ Social Media</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-600 font-medium">Submission Format</span>
                  <span className="text-hungryhub-dark font-semibold">Photo, Videos, Blog</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats Banner */}
          <div className="mt-8 bg-gradient-to-r from-hungryhub-red to-orange-500 rounded-xl p-6 text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{challenges?.length || 14}</div>
                <div className="text-sm opacity-90">Total Challenges</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{teams?.length || 5}</div>
                <div className="text-sm opacity-90">Competing Teams</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{users?.length || 11}</div>
                <div className="text-sm opacity-90">Active Participants</div>
              </div>
              <div>
                <div className="text-2xl font-bold">45</div>
                <div className="text-sm opacity-90">Days Remaining</div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}