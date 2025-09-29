import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Calendar, Camera, MapPin, Send, Star, CheckCircle, MessageCircle, ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import backgroundImage from "@assets/generated_images/Thailand_temples_Singapore_skyline_background_5d7ef77b.png";
import hungryHubLogo from "@assets/HungryHub Logo_1757934215221.jpg";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PostsSection from "@/components/PostsSection";

// Infinite scroll component for restaurant cards
const InfiniteScrollRow = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const cardWidth = 272; // w-64 + gap-4

    const handleScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainer;
      const originalSetWidth = cardWidth * 3; // 3 cards per set
      
      // If scrolled past the first set, reset to beginning of second set
      if (scrollLeft >= originalSetWidth * 2) {
        scrollContainer.scrollLeft = originalSetWidth;
      }
      // If scrolled before the second set, jump to end of second set
      else if (scrollLeft <= 0) {
        scrollContainer.scrollLeft = originalSetWidth;
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    // Initialize position to middle set
    scrollContainer.scrollLeft = cardWidth * 3;

    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={`overflow-x-auto scrollbar-hide ${className}`} ref={scrollRef}>
      <div className="flex gap-4 w-max snap-x snap-mandatory scroll-smooth">
        {children}
      </div>
    </div>
  );
};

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
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="container mx-auto px-4 py-20">
            <div className="max-w-4xl mx-auto text-center">
              {/* Brand Header */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
                  <img
                    src={hungryHubLogo}
                    alt="HungryHub Singapore"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-white">
                    HungryHub Singapore
                  </h3>
                  <p className="text-sm text-gray-400">Presents</p>
                </div>
              </div>

              {/* Main Title */}
              <div className="mb-8">
                <Badge className="mb-4 border-green-500 text-green-400 bg-green-500/10 px-4 py-2">
                  <Trophy className="w-4 h-4 mr-2" />
                  Invite Only Challenge
                </Badge>

                <h1 className="text-5xl md:text-7xl font-bold mb-6">
                  <span className="bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">
                    Thailand
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                    Challenge 2025
                  </span>
                </h1>

                <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                  Singapore's top food influencers compete for the ultimate
                  prize: a{" "}
                  <span className="text-yellow-400 font-semibold">
                    fully paid 3-day trip to Thailand
                  </span>
                </p>
              </div>

              {/* Challenge Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                <div className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mb-3 hover:scale-110 transition-transform duration-300">
                    <Trophy className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                    1
                  </div>
                  <div className="text-sm text-gray-400">Winner</div>
                </div>

                <div className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mb-3 hover:scale-110 transition-transform duration-300">
                    <Calendar className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">
                    3
                  </div>
                  <div className="text-sm text-gray-400">Days in Thailand</div>
                </div>

                <div className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center mb-3 hover:scale-110 transition-transform duration-300">
                    <Camera className="w-6 h-6 text-purple-400" />
                  </div>
                  <div className="text-2xl font-bold text-purple-400">∞</div>
                  <div className="text-sm text-gray-400">Content Creation</div>
                </div>

                <div className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mb-3 hover:scale-110 transition-transform duration-300">
                    <MapPin className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                    🇹🇭
                  </div>
                  <div className="text-sm text-gray-400">Amazing Thailand</div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Button
                  asChild
                  className="bg-green-600 hover:bg-green-700 text-white text-lg px-8 py-4 hover:scale-105 transition-all duration-300"
                >
                  <Link href="/leaderboard">
                    <Calendar className="w-5 h-5 mr-2" />
                    View Leaderboard
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-black text-black hover:bg-white hover:text-black text-lg px-8 py-4 hover:scale-105 transition-all duration-300"
                >
                  <Link href="/terms">
                    <Trophy className="w-5 h-5 mr-2" />
                    Challenge Rules
                  </Link>
                </Button>
              </div>

              {/* Prize Highlight */}
              <div className="max-w-2xl mx-auto mb-12">
                <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-500 border border-orange-400/40 shadow-2xl hover:shadow-3xl transition-all duration-500">
                  <h3 className="text-xl font-bold text-black mb-2">
                    🏆 Grand Prize Worth $1,800 SGD
                  </h3>
                  <p className="text-black/90">
                    Luxury accommodation, Flights included and Cultural
                    experiences for 2 people
                  </p>
                </div>
              </div>

              {/* Competition Status */}
              <div className="flex items-center justify-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-400">
                  Challenge Starts October 6th
                </span>
              </div>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 w-20 h-20 rounded-full bg-green-500/10 animate-pulse pointer-events-none z-0" />
          <div className="absolute bottom-32 right-16 w-16 h-16 rounded-full bg-orange-500/10 animate-pulse pointer-events-none z-0" />
          <div className="absolute top-1/3 right-8 w-12 h-12 rounded-full bg-purple-500/10 animate-pulse pointer-events-none z-0" />
        </div>
      </div>
      {/* Content Sections with Regular Background */}
      <div className="bg-gray-900 min-h-screen">
        {/* Request a Visit Section */}
        <div className="px-4 py-20 pt-[15px] pb-[15px]">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 mb-16">
              <h2 className="text-3xl font-bold text-white mb-4 text-center">
                 Request a Visit
              </h2>
              <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
                Want us to review a specific restaurant? Let us know and we will help you!
              </p>

              {/* 3-Step Process */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {/* Step 1 */}
                <Card className="bg-white/10 border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-4">
                      <Send className="w-6 h-6 text-orange-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Step 1</h3>
                    <h4 className="text-lg font-bold text-white mb-3">Request to Review</h4>
                    <p className="text-gray-300 text-sm">
                      Submit your restaurant suggestion with details
                    </p>
                  </CardContent>
                </Card>

                {/* Step 2 */}
                <Card className="bg-white/10 border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                      <Star className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Step 2</h3>
                    <h4 className="text-lg font-bold text-white mb-3">Get Confirmation</h4>
                    <p className="text-gray-300 text-sm">
                      We review and approve your request within 48h
                    </p>
                  </CardContent>
                </Card>

                {/* Step 3 */}
                <Card className="bg-white/10 border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                      <Trophy className="w-6 h-6 text-green-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Step 3</h3>
                    <h4 className="text-lg font-bold text-white mb-3">Post & Win</h4>
                    <p className="text-gray-300 text-sm">
                      Visit, post content, and enter the competition
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Request Form */}
              <div className="max-w-2xl mx-auto">
                <form className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white text-sm font-medium mb-2">
                        Restaurant Name *
                      </label>
                      <Input 
                        placeholder="Enter restaurant name"
                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <label className="block text-white text-sm font-medium mb-2">
                        Your Contact (Email/Social) *
                      </label>
                      <Input 
                        placeholder="How can we reach you for updates?"
                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-semibold py-3 hover:scale-105 transition-all duration-300"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Submit Restaurant Request
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Discover Restaurants Section */}
        <div className="px-4 py-20">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
              <h2 className="text-3xl font-bold text-white mb-4 text-center">
                🍽️ Discover Restaurants
              </h2>
              <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
                Explore our featured restaurants with exclusive deals and amazing dining experiences across Singapore!
              </p>

              {/* Restaurant Cards - Two Row Horizontal Scroll */}
              <div className="space-y-6">
                {/* First Row */}
                <InfiniteScrollRow>
                  {/* Duplicate cards for infinite scroll effect */}
                  {[...Array(3)].map((_, setIndex) => (
                    <div key={setIndex} className="flex gap-4">
                      {/* ShoSha */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6104/photos/177883/RackMultipart20250611-132-1k1b4aj.jpg"
                            alt="ShoSha Restaurant"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">ShoSha</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Enjoy Indian and Fusion cuisine at exclusive prices with amazing flavors.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/shosha-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Crab Wang Imperial Dining */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6125/photos/178678/RackMultipart20250616-138-gnjcqv.jpeg"
                            alt="Crab Wang Imperial Dining"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Crab Wang Imperial</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Experience exclusive deals on delectable Chinese & Singaporean dishes.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/crab-wang-imperial-dining-at-hotel-boss-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* NOVA */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6057/photos/179137/RackMultipart20250618-130-1l03s23.jpg"
                            alt="NOVA Restaurant"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">NOVA</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Discover fusion cuisine with exclusive deals & discounts you won't find elsewhere.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/nova-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* China Taste */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5899/photos/170192/RackMultipart20250425-130-149ohvw.jpeg"
                            alt="China Taste Restaurant"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">China Taste</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Savor authentic Chinese flavors with exclusive deals and discounts.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/china-taste-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Food Exchange at Novotel */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6310/photos/184729/RackMultipart20250730-132-4n6wvl.jpg"
                            alt="Food Exchange at Novotel Singapore"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Food Exchange Novotel</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            International buffet dining with exclusive Saturday lobster deals.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/food-exchange-at-novotel-singapore-on-stevens" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Nozomi at Millenia Walk */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5594/photos/189942/RackMultipart20250910-132-oqzbjt.png"
                            alt="Nozomi at Millenia Walk"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Nozomi Millenia</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Premium Japanese cuisine with exclusive buffet and omakase sets.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/nozomi-at-millenia-walk-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </InfiniteScrollRow>

                {/* Second Row */}
                <InfiniteScrollRow>
                  {/* Duplicate cards for infinite scroll effect */}
                  {[...Array(3)].map((_, setIndex) => (
                    <div key={setIndex} className="flex gap-4">
                      {/* La Brasserie */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6137/photos/179051/RackMultipart20250618-131-17xx6v.jpg"
                            alt="La Brasserie at Fullerton Bay"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">La Brasserie</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Experience French dining with exclusive weekend brunch and chef tastings.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/la-brasserie-at-the-fullerton-bay-hotel-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Shrimp Prawn Seafood */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5211/photos/189369/RackMultipart20250904-136-1byxp5f.png"
                            alt="Shrimp Prawn Seafood"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Shrimp Prawn Seafood</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Premium Thai seafood with exclusive deals and free lobster offers.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/shrimp-prawn-seafood-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Morita UNIGORO */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5915/photos/190818/RackMultipart20250918-191-1yxff39.png"
                            alt="Morita UNIGORO"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Morita UNIGORO</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Singapore's first Uni hot pot restaurant with exclusive Japanese fine dining.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/morita-unigoro-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Neon Pigeon */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/6022/photos/175651/RackMultipart20250527-136-14gbydy.jpg"
                            alt="Neon Pigeon"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Neon Pigeon</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Modern Japanese cuisine with vibrant ambiance and exclusive deals.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/neon-pigeon-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Mama Diam */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5735/photos/166300/RackMultipart20250326-130-j41vhd.png"
                            alt="Mama Diam"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Mama Diam 妈妈店</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Hidden speakeasy with authentic Singaporean-Chinese cuisine and secret door.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/mama-diam-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Fook Kin */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5376/photos/155799/RackMultipart20250102-190-vio8v4.jpeg"
                            alt="Fook Kin Restaurant"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Fook Kin 福劲</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Experience premium Cantonese roasted meats with signature char siew.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/fook-kin-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Korat Thai Cafe */}
                      <Card className="bg-white/10 border-white/20 overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg snap-center flex-none w-60 md:w-64">
                        <div className="aspect-[4/3] overflow-hidden">
                          <img 
                            src="https://images.hungryhub.com/uploads/restaurants/5650/photos/162546/RackMultipart20250228-131-f7mn2p.jpeg"
                            alt="Korat Thai Cafe"
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-sm md:text-base font-bold text-white mb-1">Korat Thai Cafe</h3>
                          <p className="text-gray-300 text-xs mb-3 line-clamp-2">
                            Experience authentic Thai Isaan cuisine with exclusive deals and traditional flavors.
                          </p>
                          <Button 
                            asChild
                            size="sm"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                          >
                            <a 
                              href="https://web.hungryhub.com/restaurants/korat-thai-cafe-singapore" 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Visit Restaurant
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </InfiniteScrollRow>
              </div>
            </div>
          </div>
        </div>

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
                    Yes. Reposts are allowed as long as they are published
                    after 6th October 2025 with the correct hashtag and tag, and
                    the restaurant/menu featured is still relevant and available
                    on HungryHub.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q3" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q3: Do I have to book through HungryHub?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No. You can visit a HungryHub partner restaurant
                    independently and post. That content will still count.
                    Content idea : I missed out on saving 35% off but you won't
                    anymore!
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q4" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q4: How can I join the challenge?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    <p className="mb-2">
                      To join, you'll need to submit your posts through the
                      Submit page on the website.
                    </p>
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
                    As many as you like, but only your Top 3 posts (by views)
                    will be considered for the leaderboard.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q6" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q6: What's used for tie-breaks?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    If two participants have the same total views, the one with
                    the higher total engagements (likes + comments + shares +
                    saves) across their Top 3 posts will be ranked higher.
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
                    Yes, posts from both platforms are valid. We will count your
                    Top 3 posts across both platforms combined.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q9" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q9: Can private accounts participate?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No. Your account must be public during the competition
                    period for your entries to be captured.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q10" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q10: When will winners be announced?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    By 16 November 2025, on HungryHub SG's social media channels
                    and via direct contact.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q11" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q11: I'm currently in paid collaboration with HungryHub can
                    i still particiapte?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    Yes, any post published between October 6 and October 31
                    will taken in consideration as long as the post has been
                    submited on this site.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="q12" className="border-gray-600">
                  <AccordionTrigger className="text-white hover:text-gray-300 text-left text-sm">
                    Q12: Is there a fee to join?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-300 text-sm">
                    No, participation is completely free, but you need to be registered and add each post in "Submit Post" page
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>

        {/* Challenge Timeline Section */}
        <div className="px-4 pb-20">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  Challenge Timeline
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-600/30">
                  <span className="text-gray-300">Challenge Launch:</span>
                  <span className="text-white font-semibold">
                    October 6, 2025
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-gray-600/30">
                  <span className="text-gray-300">Submission Deadline:</span>
                  <span className="text-white font-semibold">
                    October 31, 2025
                  </span>
                </div>

                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-300">Winner Announcement:</span>
                  <span className="text-green-400 font-semibold">
                    November 16, 2025
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Instagram Posts Section */}
        <div className="py-20 bg-[#111926]">
          <PostsSection />
        </div>
      </div>
    </div>
  );
}
