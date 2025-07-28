import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Trophy, Gift, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Prize, User, Department } from "@shared/schema";

const VALUE_COLORS = {
  "Very High": "bg-purple-100 text-purple-800 border-purple-300",
  "High": "bg-red-100 text-red-800 border-red-300",
  "Medium": "bg-orange-100 text-orange-800 border-orange-300",
  "Low": "bg-green-100 text-green-800 border-green-300",
  "Very Low": "bg-gray-100 text-gray-800 border-gray-300"
};

const VALUE_ICONS = {
  "Very High": "🏆",
  "High": "🥇",
  "Medium": "🥈",
  "Low": "🥉",
  "Very Low": "🎖️"
};

export default function Prizes() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [distributionDialog, setDistributionDialog] = useState<Prize | null>(null);
  const [selectedWinner, setSelectedWinner] = useState<{ type: 'user' | 'team', id: number } | null>(null);
  const [distributionNotes, setDistributionNotes] = useState("");

  const queryClient = useQueryClient();

  const { data: allPrizes, isLoading: prizesLoading } = useQuery<Prize[]>({
    queryKey: ["/api/prizes"],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: teams } = useQuery<Department[]>({
    queryKey: ["/api/leaderboard/team"],
  });

  const distributePrizeMutation = useMutation({
    mutationFn: async ({ prizeId, winnerId, winnerTeamId, notes }: {
      prizeId: number;
      winnerId?: number;
      winnerTeamId?: number;
      notes?: string;
    }) => {
      const response = await fetch(`/api/prizes/${prizeId}/distribute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winnerId, winnerTeamId, notes })
      });
      if (!response.ok) throw new Error('Failed to distribute prize');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setDistributionDialog(null);
      setSelectedWinner(null);
      setDistributionNotes("");
    }
  });

  const weeklyPrizes = allPrizes?.filter(p => p.distributionWeek === selectedWeek) || [];
  const specialPrizes = allPrizes?.filter(p => p.distributionWeek === null) || [];

  const handleDistribute = () => {
    if (!distributionDialog || !selectedWinner) return;

    distributePrizeMutation.mutate({
      prizeId: distributionDialog.id,
      winnerId: selectedWinner.type === 'user' ? selectedWinner.id : undefined,
      winnerTeamId: selectedWinner.type === 'team' ? selectedWinner.id : undefined,
      notes: distributionNotes || undefined
    });
  };

  if (prizesLoading) {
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
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-hungryhub-dark mb-4">
          🏆 Prize Calendar & Distribution
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Manage weekly prize distributions and track achievements throughout the "Beyond the Buffet" campaign.
        </p>
      </div>

      <Tabs defaultValue="calendar" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="calendar">Prize Calendar</TabsTrigger>
          <TabsTrigger value="admin">Admin Manager</TabsTrigger>
        </TabsList>

        {/* Prize Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          {/* Week Selector */}
          <div className="flex items-center justify-center gap-4">
            <span className="text-sm font-medium">Select Week:</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((week) => (
                <Button
                  key={week}
                  variant={selectedWeek === week ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedWeek(week)}
                  className={selectedWeek === week ? "bg-hungryhub-red" : ""}
                >
                  Week {week}
                </Button>
              ))}
            </div>
          </div>

          {/* Weekly Prizes Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklyPrizes.map((prize) => (
              <Card key={prize.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight mb-2">{prize.name}</CardTitle>
                      <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs`}>
                        {VALUE_ICONS[prize.value as keyof typeof VALUE_ICONS]} {prize.value}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {prize.isDistributed ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">How to Win:</p>
                      <p className="text-sm text-gray-600">{prize.howToWin}</p>
                    </div>
                    
                    {prize.isDistributed && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-xs text-green-800 font-medium">
                          ✅ Distributed on {new Date(prize.distributedAt!).toLocaleDateString()}
                        </p>
                        {prize.notes && (
                          <p className="text-xs text-green-700 mt-1">{prize.notes}</p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Special Prizes */}
          {specialPrizes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-hungryhub-dark mb-4">Special Achievements</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {specialPrizes.map((prize) => (
                  <Card key={prize.id} className="hover:shadow-lg transition-shadow border-purple-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg leading-tight mb-2">{prize.name}</CardTitle>
                          <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-xs">
                            ⭐ Special
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          {prize.isDistributed ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <Clock className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">How to Win:</p>
                          <p className="text-sm text-gray-600">{prize.howToWin}</p>
                        </div>
                        
                        {prize.isDistributed && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-xs text-green-800 font-medium">
                              ✅ Distributed on {new Date(prize.distributedAt!).toLocaleDateString()}
                            </p>
                            {prize.notes && (
                              <p className="text-xs text-green-700 mt-1">{prize.notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Admin Manager Tab */}
        <TabsContent value="admin" className="space-y-6">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-800 mb-2">Admin Prize Distribution</h3>
            <p className="text-sm text-orange-700">
              Use this section to manually distribute prizes to winners. Select a prize and assign it to a user or team.
            </p>
          </div>

          {/* Undistributed Prizes */}
          <div>
            <h2 className="text-xl font-bold text-hungryhub-dark mb-4">Pending Distributions</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPrizes?.filter(p => !p.isDistributed).map((prize) => (
                <Card key={prize.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base leading-tight mb-2">{prize.name}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs`}>
                            {VALUE_ICONS[prize.value as keyof typeof VALUE_ICONS]} {prize.value}
                          </Badge>
                          {prize.distributionWeek && (
                            <Badge variant="outline" className="text-xs">
                              Week {prize.distributionWeek}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-3">{prize.howToWin}</p>
                    <Dialog open={distributionDialog?.id === prize.id} onOpenChange={(open) => !open && setDistributionDialog(null)}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={() => setDistributionDialog(prize)}
                        >
                          <Gift className="h-4 w-4 mr-2" />
                          Distribute Prize
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Distribute: {prize.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium mb-2 block">Select Winner Type</label>
                            <Select 
                              value={selectedWinner?.type} 
                              onValueChange={(type) => setSelectedWinner(type === 'user' || type === 'team' ? { type, id: 0 } : null)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Choose user or team" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">Individual User</SelectItem>
                                <SelectItem value="team">Team</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {selectedWinner?.type === 'user' && (
                            <div>
                              <label className="text-sm font-medium mb-2 block">Select User</label>
                              <Select 
                                value={selectedWinner.id.toString()} 
                                onValueChange={(id) => setSelectedWinner({ type: 'user', id: parseInt(id) })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose user" />
                                </SelectTrigger>
                                <SelectContent>
                                  {users?.map((user) => (
                                    <SelectItem key={user.id} value={user.id.toString()}>
                                      {user.fullName} ({user.department})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {selectedWinner?.type === 'team' && (
                            <div>
                              <label className="text-sm font-medium mb-2 block">Select Team</label>
                              <Select 
                                value={selectedWinner.id.toString()} 
                                onValueChange={(id) => setSelectedWinner({ type: 'team', id: parseInt(id) })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose team" />
                                </SelectTrigger>
                                <SelectContent>
                                  {teams?.map((team) => (
                                    <SelectItem key={team.id} value={team.id.toString()}>
                                      {team.name} ({team.memberCount} members)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div>
                            <label className="text-sm font-medium mb-2 block">Notes (optional)</label>
                            <Textarea
                              value={distributionNotes}
                              onChange={(e) => setDistributionNotes(e.target.value)}
                              placeholder="Add any notes about this prize distribution..."
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button 
                              onClick={handleDistribute}
                              disabled={!selectedWinner || selectedWinner.id === 0 || distributePrizeMutation.isPending}
                              className="flex-1"
                            >
                              {distributePrizeMutation.isPending ? "Distributing..." : "Confirm Distribution"}
                            </Button>
                            <Button variant="outline" onClick={() => setDistributionDialog(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Distributed Prizes Summary */}
          <div className="mt-8">
            <h2 className="text-xl font-bold text-hungryhub-dark mb-4">Distributed Prizes</h2>
            <div className="grid gap-4">
              {allPrizes?.filter(p => p.isDistributed).map((prize) => (
                <Card key={prize.id} className="bg-green-50 border-green-200">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{prize.name}</h4>
                        <p className="text-sm text-gray-600">{prize.howToWin}</p>
                        {prize.notes && (
                          <p className="text-sm text-green-700 mt-1">{prize.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800 border-green-300">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Distributed
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(prize.distributedAt!).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}