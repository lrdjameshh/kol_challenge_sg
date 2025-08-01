import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { User, LogOut, Mail, Users, ExternalLink } from "lucide-react";
import { Link } from "wouter";

export default function ProfilePopup() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    window.location.href = "/login";
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photo || undefined} alt={user.fullName} />
            <AvatarFallback>
              {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="hidden md:inline">{user.nickname}</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Details
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user.photo || undefined} alt={user.fullName} />
              <AvatarFallback className="text-lg">
                {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{user.fullName}</h3>
              <p className="text-sm text-gray-600">@{user.nickname}</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">
                    {user.department ? (
                      <Badge variant="outline">{user.department}</Badge>
                    ) : (
                      <span className="text-gray-400">No team yet</span>
                    )}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {user.department && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Team Information</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  You're competing as part of <strong>{user.department}</strong> in the 
                  "Hungry Hub, Beyond the buffet" competition (August 1 - September 15).
                </p>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-2 pt-2">
            <Link href="/profile">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center gap-2 flex-1"
                onClick={() => setIsOpen(false)}
              >
                <ExternalLink className="h-4 w-4" />
                View Profile
              </Button>
            </Link>
            <Button 
              onClick={handleLogout}
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2 flex-1"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}