import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProfilePopup from "@/components/profile-popup";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import hungryhubLogo from "@/assets/hungryhub-logo.png";

// Navigation will be generated dynamically with translations

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  // Check if user is admin
  const isAdmin = user?.email === "guillaume@hungryhub.com";
  
  const baseNavigation = [
    { name: `🏠 ${t('home')}`, href: "/" },
    { name: `🏆 ${t('leaderboard')}`, href: "/leaderboard" },
    { name: `📝 ${t('submit')}`, href: "/submit" },
    { name: `📚 ${t('resources')}`, href: "/resources" },
    { name: `🎯 ${t('challenges')}`, href: "/challenges" },
  ];

  const adminNavigation = [
    { name: `⚙️ ${t('admin')}`, href: "/admin" },
  ];
  
  const navigation = isAdmin ? [...baseNavigation, ...adminNavigation] : baseNavigation;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0">
              <img 
                src={hungryhubLogo} 
                alt="HungryHub" 
                className="h-8 w-auto"
              />
            </Link>
          </div>
          
          <nav className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "nav-link",
                    location === item.href && "active"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </nav>

          <div className="flex items-center gap-4">
            <LanguageToggle />
            <div className="hidden md:block">
              <ProfilePopup />
            </div>
            
            <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-hungryhub-primary hover:text-hungryhub-black"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "mobile-nav-link",
                  location === item.href && "active"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-gray-200 mt-4 space-y-3">
              <div className="flex justify-center">
                <LanguageToggle />
              </div>
              <ProfilePopup />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
