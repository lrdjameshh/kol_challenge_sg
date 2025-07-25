import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LeaderboardTable from "@/components/leaderboard-table";
import { User, Department } from "@shared/schema";

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState<"individual" | "team">("individual");
  const [period, setPeriod] = useState("week");

  const { data: individualLeaderboard, isLoading: individualLoading } = useQuery<User[]>({
    queryKey: ["/api/leaderboard/individual"],
  });

  const { data: teamLeaderboard, isLoading: teamLoading } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  if (individualLoading || teamLoading) {
    return (
      <div className="animate-fade-in">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-300 rounded-lg h-12"></div>
          <div className="bg-gray-300 rounded-xl h-96"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-4xl font-bold text-hungryhub-dark mb-2 animate-pulse">🏆 Beyond the Buffet Leaderboard</h2>
        <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-purple-800 font-medium">
            <strong>TEAM COMPETITION ONLY:</strong> August 1 - September 15 | No individual participation. 11 people competing across 5 teams for amazing rewards.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <Button
              variant={activeTab === "individual" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("individual")}
              className={activeTab === "individual" ? "bg-white text-hungryhub-red shadow-sm" : ""}
            >
              👤 Individual
            </Button>
            <Button
              variant={activeTab === "team" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("team")}
              className={activeTab === "team" ? "bg-white text-hungryhub-red shadow-sm" : ""}
            >
              👥 Teams
            </Button>
          </div>
        </div>
      </div>

      {activeTab === "individual" && individualLeaderboard && (
        <LeaderboardTable 
          data={individualLeaderboard} 
          type="individual" 
          title="Individual Contributors"
        />
      )}

      {activeTab === "team" && teamLeaderboard && (
        <LeaderboardTable 
          data={teamLeaderboard} 
          type="team" 
          title="Team Rankings"
        />
      )}
    </div>
  );
}
