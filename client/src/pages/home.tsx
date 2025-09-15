import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Calendar, Camera, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import backgroundImage from "@assets/generated_images/Thailand_temples_Singapore_skyline_background_5d7ef77b.png";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Home() {
  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        {/* Background Image with Dark Overlay */}
        <div className="absolute inset-0">
          {/* Background Image */}
          <img
            src={backgroundImage}
            alt="Thailand temples and Singapore skyline"
            className="w-full h-full object-cover"
          />
          {/* Dark Filter Overlay */}
          <div className="absolute inset-0 bg-black/70"></div>

          {/* Floating Orbs */}
          <div className="absolute top-20 left-20 w-32 h-32 bg-green-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-32 w-24 h-24 bg-orange-500/30 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-32 left-40 w-40 h-40 bg-yellow-500/15 rounded-full blur-3xl animate-pulse delay-2000"></div>
          <div className="absolute bottom-20 right-20 w-28 h-28 bg-red-500/20 rounded-full blur-2xl animate-pulse delay-500"></div>
          <div className="absolute top-1/2 left-1/2 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>
        {/* Hero Content */}
        <div className="relative z-10 w-full">
        {/* Header Section */}
        <div className="text-center pt-16 pb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <div>
              <h2 className="text-white text-xl font-semibold">
                HungryHub Singapore
              </h2>
              <p className="text-gray-400 text-sm">Presents</p>
            </div>
          </div>

          <Badge className="bg-green-600/20 text-green-400 border-green-500/30 px-4 py-2 text-sm">
            🎯 Invite Only Challenge
          </Badge>
        </div>

        {/* Main Title */}
        <div className="text-center px-4 mb-12">
          <h1 className="text-6xl md:text-8xl font-bold mb-4">
            <span className="text-orange-400">Thailand</span>
            <br />
            <span className="text-green-400">Challenge 2024</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Singapore's top food influencers compete for the ultimate prize: a{" "}
            <span className="text-yellow-400 font-semibold">
              fully paid 5-day trip to Thailand
            </span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 px-4 mb-12 max-w-6xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-green-400" />
            </div>
            <div className="text-4xl font-bold text-white mb-2">1</div>
            <div className="text-gray-400 text-sm">Winner</div>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-orange-400" />
            </div>
            <div className="text-4xl font-bold text-white mb-2">5</div>
            <div className="text-gray-400 text-sm">Days in Thailand</div>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="h-8 w-8 text-red-400" />
            </div>
            <div className="text-4xl font-bold text-white mb-2">∞</div>
            <div className="text-gray-400 text-sm">Content Creation</div>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-8 w-8 text-blue-400" />
            </div>
            <div className="text-4xl font-bold text-white mb-2">■</div>
            <div className="text-gray-400 text-sm">Amazing Thailand</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4 mb-16">
          <Button
            asChild
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg font-semibold"
          >
            <Link href="/leaderboard">🏆 View Leaderboard</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-gray-600 text-gray-300 hover:bg-gray-800 px-8 py-4 text-lg"
          >
            <Link href="/terms">📋 Challenge Rules</Link>
          </Button>
        </div>

        {/* Grand Prize Section */}
        <div className="px-4 pb-20">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-orange-500 to-yellow-500 rounded-3xl p-8 text-center text-black">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Trophy className="h-6 w-6" />
                <h3 className="text-2xl font-bold">
                  Grand Prize Worth $1,000 SGD
                </h3>
              </div>
              <p className="text-lg font-medium">
                Luxury accommodation with Flights included for 2 People
              </p>
            </div>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="px-4 pb-20">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Trophy className="h-6 w-6 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Premium Experience
                </h3>
                <p className="text-gray-400">
                  5-star luxury hotel in Bangkok @ The Banyan Tree Hotel
                </p>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-6 w-6 text-orange-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  All-Inclusive Package
                </h3>
                <p className="text-gray-400">
                  Flights, hotels & exclusive culinary experiences included
                </p>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Worth $1,000
                </h3>
                <p className="text-gray-400">
                  Complete luxury package by HungryHub Singapore
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Participant Stats */}
        <div className="px-4 pb-16">
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl p-8 border border-gray-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {Array.isArray(users) ? users.length : 15}
                </div>
                <div className="text-gray-400 text-sm">Active Participants</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-400 mb-2">∞</div>
                <div className="text-gray-400 text-sm">
                  Individual Competition
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-400 mb-2">
                  24/7
                </div>
                <div className="text-gray-400 text-sm">Ongoing Posts</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-red-400 mb-2">31</div>
                <div className="text-gray-400 text-sm">Days Remaining</div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Content Sections with Regular Background */}
      <div className="bg-gray-900 min-h-screen">
        {/* FAQ Section */}
        <div className="px-4 pb-20">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">
                ❓ Frequently Asked Questions (FAQ)
              </h2>
              
              <Accordion type="multiple" className="w-full">
                <AccordionItem value="q2" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q2: Can I repost old content?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    Yes. Reposts are allowed as long as they are published during October 2025 with the correct hashtag and tag, and the restaurant/menu featured is still relevant and available on HungryHub.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q3" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q3: Do I have to book through HungryHub?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No. You can visit a HungryHub partner restaurant independently and post. That content will still count.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q4" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q4: How can I join the challenge?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    <p className="mb-2">To join, you'll need to submit your posts through the Submit page on the website.</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Add your social media handle(s).</li>
                      <li>Paste the link to your TikTok or Instagram Reel.</li>
                      <li>Click Submit Post.</li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q5" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q5: How many posts can I submit?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    As many as you like, but only your Top 3 posts (by views) will be considered for the leaderboard.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q6" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q6: What's used for tie-breaks?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    If two participants have the same total views, the one with the higher total engagements (likes + comments + shares + saves) across their Top 3 posts will be ranked higher.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q7" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q7: Do Stories count?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No. Only TikTok videos or Instagram Reels are eligible.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q8" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q8: What if I have both TikTok and Instagram posts?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    Yes — posts from both platforms are valid. We will count your Top 3 posts across both platforms combined.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q9" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q9: Can private accounts participate?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No. Your account must be public during the competition period for your entries to be captured.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q10" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q10: When will winners be announced?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    By 6 November 2025, on HungryHub SG's social media channels and via direct contact.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q11" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q11: Is there a fee to join?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No — participation is free.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
