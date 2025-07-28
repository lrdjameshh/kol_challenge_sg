import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock } from "lucide-react";

interface AdminGuardProps {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const { user } = useAuth();

  // Check if user is the admin
  const isAdmin = user?.email === "guillaume@hungryhub.com";

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-red-800">Access Restricted</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-red-700 mb-4">
              This admin panel is restricted to authorized administrators only.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-red-600">
              <Shield className="h-4 w-4" />
              <span>Contact your system administrator for access</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}