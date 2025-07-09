import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Challenge } from "@shared/schema";

interface ChallengeCardProps {
  challenge: Challenge;
  onJoin?: () => void;
}

export default function ChallengeCard({ challenge, onJoin }: ChallengeCardProps) {
  const endDate = new Date(challenge.endDate);
  const daysLeft = Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  
  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-hungryhub-dark">
            🔥 {challenge.name}
          </CardTitle>
          <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">
            Ends in {daysLeft} days
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-600 mb-4">{challenge.description}</p>
            <div className="space-y-2">
              {challenge.requirements.map((req, index) => (
                <div key={index} className="flex items-center text-sm text-gray-600">
                  <span className="w-2 h-2 bg-hungryhub-red rounded-full mr-2"></span>
                  {req}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-hungryhub-beige rounded-xl p-4">
            <h5 className="font-semibold mb-3 text-hungryhub-dark">💰 Rewards</h5>
            <div className="space-y-2">
              {Object.entries(challenge.rewards).map(([type, amount]) => (
                <div key={type} className="flex justify-between">
                  <span className="text-sm">{type}</span>
                  <span className="font-semibold text-hungryhub-red">฿{amount}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">🎯 Bonus: 10K+ views</span>
                  <span className="font-bold text-green-600">Free dinner</span>
                </div>
              </div>
            </div>
            {onJoin && (
              <Button 
                onClick={onJoin}
                className="w-full bg-hungryhub-red text-white hover:bg-red-700 mt-4"
              >
                Join This Challenge
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
