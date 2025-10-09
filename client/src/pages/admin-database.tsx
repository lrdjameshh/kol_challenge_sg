import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit, Plus, Database, Gift, Users, Trophy, Building2 } from "lucide-react";
import { Prize, User, Department } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const prizeFormSchema = z.object({
  name: z.string().min(1, "Prize name is required"),
  value: z.enum(["Very High", "High", "Medium", "Low", "Very Low"]),
  distributionWeek: z.number().min(1).max(7).nullable(),
  howToWin: z.string().min(1, "How to win description is required"),
});

const departmentFormSchema = z.object({
  name: z.string().min(1, "Department name is required"),
  teamLeadId: z.number().nullable(),
});

type PrizeFormData = z.infer<typeof prizeFormSchema>;
type DepartmentFormData = z.infer<typeof departmentFormSchema>;

interface TeamLeaderboard {
  teamName: string;
  totalPosts: number;
  totalPoints: number;
  totalViews: number;
  memberCount: number;
}

interface DistributionFormData {
  prizeId: number;
  winnerTeamId: string;
  notes: string;
}

interface DepartmentWithLead extends Department {
  teamLeadName?: string;
  teamLeadEmail?: string;
}

export default function AdminDatabase() {
  const [createPrizeDialog, setCreatePrizeDialog] = useState(false);
  const [editPrizeDialog, setEditPrizeDialog] = useState<Prize | null>(null);
  const [deletePrizeDialog, setDeletePrizeDialog] = useState<Prize | null>(null);
  const [distributionDialog, setDistributionDialog] = useState<Prize | null>(null);
  const [selectedWinnerTeam, setSelectedWinnerTeam] = useState<string>("");
  const [distributionNotes, setDistributionNotes] = useState<string>("");
  
  // Department management state
  const [createDepartmentDialog, setCreateDepartmentDialog] = useState(false);
  const [editDepartmentDialog, setEditDepartmentDialog] = useState<DepartmentWithLead | null>(null);
  const [deleteDepartmentDialog, setDeleteDepartmentDialog] = useState<DepartmentWithLead | null>(null);

  const queryClient = useQueryClient();

  const { data: allPrizes, isLoading: prizesLoading } = useQuery<Prize[]>({
    queryKey: ["/api/prizes"],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: teams } = useQuery<TeamLeaderboard[]>({
    queryKey: ["/api/leaderboard/team"],
    staleTime: 60000, // 60 seconds - refetch after 1 minute
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });

  const { data: departments, isLoading: departmentsLoading } = useQuery<DepartmentWithLead[]>({
    queryKey: ["/api/departments"],
  });

  const createPrizeMutation = useMutation({
    mutationFn: async (prizeData: PrizeFormData) => {
      const response = await fetch("/api/prizes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prizeData),
      });
      if (!response.ok) throw new Error("Failed to create prize");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setCreatePrizeDialog(false);
      createForm.reset();
    },
  });

  const updatePrizeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<PrizeFormData> }) => {
      const response = await fetch(`/api/prizes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update prize");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setEditPrizeDialog(null);
      editForm.reset();
    },
  });

  const deletePrizeMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/prizes/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete prize");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setDeletePrizeDialog(null);
    },
  });

  const calculatePointsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/calculate-points", {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to calculate points");
      return response.json();
    },
    onSuccess: (data) => {
      alert(`Points calculation completed! Processed ${data.processedPosts} posts.`);
      // Refresh data after points calculation
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: (error) => {
      alert(`Points calculation failed: ${error.message}`);
    },
  });

  const sendPostsWebhookMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/send-posts-webhook", {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to send posts to webhook");
      return response.json();
    },
    onSuccess: (data) => {
      alert(`Posts sent successfully! ${data.totalPosts} posts sent to n8n webhook.`);
    },
    onError: (error) => {
      alert(`Failed to send posts: ${error.message}`);
    },
  });

  const distributePrizeMutation = useMutation({
    mutationFn: async ({ prizeId, winnerTeamId, notes }: {
      prizeId: number;
      winnerTeamId: string;
      notes?: string;
    }) => {
      const response = await fetch(`/api/prizes/${prizeId}/distribute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winnerTeamId, notes })
      });
      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to distribute prize: ${error}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prizes"] });
      setDistributionDialog(null);
      setSelectedWinnerTeam("");
      setDistributionNotes("");
    },
  });

  // Department mutations
  const createDepartmentMutation = useMutation({
    mutationFn: async (departmentData: DepartmentFormData) => {
      const response = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(departmentData),
      });
      if (!response.ok) throw new Error("Failed to create department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setCreateDepartmentDialog(false);
      departmentCreateForm.reset();
    },
  });

  const updateDepartmentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<DepartmentFormData> }) => {
      const response = await fetch(`/api/departments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setEditDepartmentDialog(null);
      departmentEditForm.reset();
    },
  });

  const deleteDepartmentMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/departments/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setDeleteDepartmentDialog(null);
    },
  });

  // Forms
  const createForm = useForm<PrizeFormData>({
    resolver: zodResolver(prizeFormSchema),
    defaultValues: {
      name: "",
      value: "Medium",
      distributionWeek: null,
      howToWin: "",
    },
  });

  const editForm = useForm<PrizeFormData>({
    resolver: zodResolver(prizeFormSchema),
    defaultValues: {
      name: "",
      value: "Medium", 
      distributionWeek: null,
      howToWin: "",
    },
  });

  const departmentCreateForm = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: "",
      teamLeadId: null,
    },
  });

  const departmentEditForm = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: "",
      teamLeadId: null,
    },
  });

  const handleCreatePrize = (data: PrizeFormData) => {
    createPrizeMutation.mutate(data);
  };

  const handleEditPrize = (data: PrizeFormData) => {
    if (!editPrizeDialog) return;
    updatePrizeMutation.mutate({
      id: editPrizeDialog.id,
      data,
    });
  };

  const handleDeletePrize = () => {
    if (!deletePrizeDialog) return;
    deletePrizeMutation.mutate(deletePrizeDialog.id);
  };

  const handleEditClick = (prize: Prize) => {
    setEditPrizeDialog(prize);
    editForm.reset({
      name: prize.name,
      value: prize.value as any,
      distributionWeek: prize.distributionWeek,
      howToWin: prize.howToWin,
    });
  };

  const handleDistributeClick = (prize: Prize) => {
    setDistributionDialog(prize);
    setSelectedWinnerTeam("");
    setDistributionNotes("");
  };

  const handleDistribute = () => {
    if (!distributionDialog || !selectedWinnerTeam) return;
    
    distributePrizeMutation.mutate({
      prizeId: distributionDialog.id,
      winnerTeamId: selectedWinnerTeam,
      notes: distributionNotes || undefined
    });
  };

  // Department handlers
  const handleCreateDepartment = (data: DepartmentFormData) => {
    createDepartmentMutation.mutate(data);
  };

  const handleEditDepartment = (data: DepartmentFormData) => {
    if (!editDepartmentDialog) return;
    updateDepartmentMutation.mutate({
      id: editDepartmentDialog.id,
      data,
    });
  };

  const handleDeleteDepartment = () => {
    if (!deleteDepartmentDialog) return;
    deleteDepartmentMutation.mutate(deleteDepartmentDialog.id);
  };

  const handleEditDepartmentClick = (department: DepartmentWithLead) => {
    setEditDepartmentDialog(department);
    departmentEditForm.reset({
      name: department.name,
      teamLeadId: department.teamLeadId || null,
    });
  };

  const VALUE_COLORS = {
    "Very High": "bg-purple-100 text-purple-800 border-purple-300",
    "High": "bg-red-100 text-red-800 border-red-300",
    "Medium": "bg-orange-100 text-orange-800 border-orange-300",
    "Low": "bg-green-100 text-green-800 border-green-300",
    "Very Low": "bg-gray-100 text-gray-800 border-gray-300"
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
          <Database className="inline h-10 w-10 mr-3" />
          Database Management
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-4">
          Manage prizes, distributions, and campaign data directly from the database.
        </p>
        <div className="flex justify-center gap-4">
          <Button 
            onClick={() => calculatePointsMutation.mutate()}
            disabled={calculatePointsMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="button-calculate-points"
          >
            <Database className="h-4 w-4 mr-2" />
            {calculatePointsMutation.isPending ? "Calculating..." : "Calculate Points Manually"}
          </Button>
          <Button 
            onClick={() => sendPostsWebhookMutation.mutate()}
            disabled={sendPostsWebhookMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
            data-testid="button-check-posts"
          >
            <Database className="h-4 w-4 mr-2" />
            {sendPostsWebhookMutation.isPending ? "Sending..." : "Check Posts"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="prizes" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="prizes">Prize Management</TabsTrigger>
          <TabsTrigger value="departments">Department Management</TabsTrigger>
          <TabsTrigger value="distribute">Distribute Rewards</TabsTrigger>
          <TabsTrigger value="stats">Database Stats</TabsTrigger>
          <TabsTrigger value="import">Import/Export</TabsTrigger>
        </TabsList>

        {/* Prize Management Tab */}
        <TabsContent value="prizes" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-hungryhub-dark">Prize Database</h2>
            <Dialog open={createPrizeDialog} onOpenChange={setCreatePrizeDialog}>
              <DialogTrigger asChild>
                <Button className="bg-hungryhub-red hover:bg-red-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Prize
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Prize</DialogTitle>
                </DialogHeader>
                <form onSubmit={createForm.handleSubmit(handleCreatePrize)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Prize Name</Label>
                    <Input
                      id="name"
                      {...createForm.register("name")}
                      placeholder="e.g., Week of Sukhumvit coffee"
                    />
                    {createForm.formState.errors.name && (
                      <p className="text-sm text-red-600">{createForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="value">Prize Value</Label>
                    <Select 
                      value={createForm.watch("value")} 
                      onValueChange={(value) => createForm.setValue("value", value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select value tier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Very High">Very High</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Very Low">Very Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="distributionWeek">Distribution Week (optional)</Label>
                    <Select 
                      value={createForm.watch("distributionWeek")?.toString() || "special"} 
                      onValueChange={(value) => createForm.setValue("distributionWeek", value === "special" ? null : parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select week or special" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="special">Special Achievement</SelectItem>
                        <SelectItem value="1">Week 1</SelectItem>
                        <SelectItem value="2">Week 2</SelectItem>
                        <SelectItem value="3">Week 3</SelectItem>
                        <SelectItem value="4">Week 4</SelectItem>
                        <SelectItem value="5">Week 5</SelectItem>
                        <SelectItem value="6">Week 6</SelectItem>
                        <SelectItem value="7">Week 7</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="howToWin">How to Win</Label>
                    <Textarea
                      id="howToWin"
                      {...createForm.register("howToWin")}
                      placeholder="Describe how participants can win this prize..."
                      rows={3}
                    />
                    {createForm.formState.errors.howToWin && (
                      <p className="text-sm text-red-600">{createForm.formState.errors.howToWin.message}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={createPrizeMutation.isPending}
                      className="flex-1"
                    >
                      {createPrizeMutation.isPending ? "Creating..." : "Create Prize"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setCreatePrizeDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Prizes Table */}
          <div className="grid gap-4">
            {allPrizes?.map((prize) => (
              <Card key={prize.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-lg truncate">{prize.name}</h4>
                        <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]} text-xs flex-shrink-0`}>
                          {prize.value}
                        </Badge>
                        {prize.distributionWeek ? (
                          <Badge variant="outline" className="text-xs flex-shrink-0">
                            Week {prize.distributionWeek}
                          </Badge>
                        ) : (
                          <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-xs flex-shrink-0">
                            Special
                          </Badge>
                        )}
                        {prize.isDistributed && (
                          <Badge className="bg-green-100 text-green-800 border-green-300 text-xs flex-shrink-0">
                            Distributed
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{prize.howToWin}</p>
                      {prize.isDistributed && prize.distributedAt && (
                        <p className="text-xs text-green-700">
                          Distributed on {new Date(prize.distributedAt).toLocaleDateString()}
                          {prize.notes && ` - ${prize.notes}`}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditClick(prize)}
                        disabled={prize.isDistributed}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeletePrizeDialog(prize)}
                        disabled={prize.isDistributed}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Department Management Tab */}
        <TabsContent value="departments" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-hungryhub-dark">Department Management</h2>
            <Dialog open={createDepartmentDialog} onOpenChange={setCreateDepartmentDialog}>
              <DialogTrigger asChild>
                <Button className="bg-hungryhub-red hover:bg-red-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Department
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Department</DialogTitle>
                </DialogHeader>
                <form onSubmit={departmentCreateForm.handleSubmit(handleCreateDepartment)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Department Name</Label>
                    <Input
                      id="name"
                      {...departmentCreateForm.register("name")}
                      placeholder="Enter department name..."
                    />
                    {departmentCreateForm.formState.errors.name && (
                      <p className="text-sm text-red-600">{departmentCreateForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="teamLeadId">Team Lead (optional)</Label>
                    <Select 
                      value={departmentCreateForm.watch("teamLeadId")?.toString() || "none"} 
                      onValueChange={(value) => departmentCreateForm.setValue("teamLeadId", value === "none" ? null : parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team lead" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No team lead</SelectItem>
                        {users?.filter(user => user.id != null && user.id !== undefined).map((user) => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            {user.fullName} ({user.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={createDepartmentMutation.isPending}
                      className="flex-1"
                    >
                      {createDepartmentMutation.isPending ? "Creating..." : "Create Department"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setCreateDepartmentDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Departments Table */}
          <div className="grid gap-4">
            {departments?.map((department) => (
              <Card key={department.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Building2 className="h-5 w-5 text-hungryhub-red" />
                        <h4 className="font-semibold text-lg">{department.name}</h4>
                        {department.teamLeadName && (
                          <Badge variant="outline">
                            Lead: {department.teamLeadName}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Members: {department.memberCount} • Posts: {department.totalPosts}</p>
                        <p>Views: {department.totalViews.toLocaleString()} • Earnings: {department.totalEarnings.toLocaleString()} points</p>
                        {department.teamLeadEmail && (
                          <p>Team Lead Email: {department.teamLeadEmail}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditDepartmentClick(department)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteDepartmentDialog(department)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!departments || departments.length === 0) && (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500">No departments found. Create your first department to get started.</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Edit Department Dialog */}
          <Dialog open={!!editDepartmentDialog} onOpenChange={() => setEditDepartmentDialog(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Department</DialogTitle>
              </DialogHeader>
              {editDepartmentDialog && (
                <form onSubmit={departmentEditForm.handleSubmit(handleEditDepartment)} className="space-y-4">
                  <div>
                    <Label htmlFor="edit-name">Department Name</Label>
                    <Input
                      id="edit-name"
                      {...departmentEditForm.register("name")}
                      placeholder="Enter department name..."
                    />
                    {departmentEditForm.formState.errors.name && (
                      <p className="text-sm text-red-600">{departmentEditForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="edit-teamLeadId">Team Lead</Label>
                    <Select 
                      value={departmentEditForm.watch("teamLeadId")?.toString() || "none"} 
                      onValueChange={(value) => departmentEditForm.setValue("teamLeadId", value === "none" ? null : parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team lead" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No team lead</SelectItem>
                        {users?.filter(user => user.id != null && user.id !== undefined).map((user) => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            {user.fullName} ({user.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={updateDepartmentMutation.isPending}
                      className="flex-1"
                    >
                      {updateDepartmentMutation.isPending ? "Updating..." : "Update Department"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setEditDepartmentDialog(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </DialogContent>
          </Dialog>

          {/* Delete Department Dialog */}
          <Dialog open={!!deleteDepartmentDialog} onOpenChange={() => setDeleteDepartmentDialog(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Delete Department</DialogTitle>
              </DialogHeader>
              {deleteDepartmentDialog && (
                <div className="space-y-4">
                  <p>Are you sure you want to delete the department "{deleteDepartmentDialog.name}"?</p>
                  <p className="text-sm text-red-600">This action cannot be undone.</p>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleDeleteDepartment}
                      disabled={deleteDepartmentMutation.isPending}
                      variant="destructive"
                      className="flex-1"
                    >
                      {deleteDepartmentMutation.isPending ? "Deleting..." : "Delete Department"}
                    </Button>
                    <Button variant="outline" onClick={() => setDeleteDepartmentDialog(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* Distribute Rewards Tab */}
        <TabsContent value="distribute" className="space-y-6">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-800 mb-2">Prize Distribution Center</h3>
            <p className="text-sm text-orange-700">
              View team standings and distribute prizes to winners. Teams are ranked by total points accumulated.
            </p>
          </div>

          {/* Team Leaderboard for Prize Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-hungryhub-red" />
                Current Team Standings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teams?.map((team, index) => (
                  <div key={team.teamName} className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                    index === 0 ? 'bg-yellow-50 border-yellow-300' :
                    index === 1 ? 'bg-gray-50 border-gray-300' :
                    index === 2 ? 'bg-orange-50 border-orange-300' :
                    'bg-white border-gray-200'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                        index === 0 ? 'bg-yellow-500' :
                        index === 1 ? 'bg-gray-400' :
                        index === 2 ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg capitalize">{team.teamName}</h4>
                        <p className="text-sm text-gray-600">
                          {team.memberCount} members • {team.totalPosts} posts
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-hungryhub-red">
                        {team.totalPoints.toLocaleString()} pts
                      </div>
                      <div className="text-sm text-gray-600">
                        {team.totalViews.toLocaleString()} views
                      </div>
                    </div>
                  </div>
                ))}
                {(!teams || teams.length === 0) && (
                  <p className="text-center text-gray-500 py-8">
                    No team data available. Posts need to be submitted first.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Available Prizes for Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-hungryhub-red" />
                Available Prizes for Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {allPrizes?.filter(p => !p.isDistributed).map((prize) => (
                  <div key={prize.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-lg">{prize.name}</h4>
                        <Badge className={`${VALUE_COLORS[prize.value as keyof typeof VALUE_COLORS]}`}>
                          {prize.value}
                        </Badge>
                        {prize.distributionWeek ? (
                          <Badge variant="outline">Week {prize.distributionWeek}</Badge>
                        ) : (
                          <Badge className="bg-purple-100 text-purple-800 border-purple-300">Special</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{prize.howToWin}</p>
                    </div>
                    <Button
                      onClick={() => handleDistributeClick(prize)}
                      className="bg-hungryhub-red hover:bg-red-700"
                    >
                      <Gift className="h-4 w-4 mr-2" />
                      Distribute
                    </Button>
                  </div>
                ))}
                {allPrizes?.filter(p => !p.isDistributed).length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    No prizes available for distribution. All prizes have been awarded.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Distribution Dialog */}
          <Dialog open={!!distributionDialog} onOpenChange={() => setDistributionDialog(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Distribute Prize</DialogTitle>
              </DialogHeader>
              {distributionDialog && (
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold">{distributionDialog.name}</h4>
                    <p className="text-sm text-gray-600">{distributionDialog.howToWin}</p>
                  </div>

                  <div>
                    <Label htmlFor="winner-team">Select Winning Team</Label>
                    <Select value={selectedWinnerTeam} onValueChange={setSelectedWinnerTeam}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose the winning team" />
                      </SelectTrigger>
                      <SelectContent>
                        {teams?.map((team) => (
                          <SelectItem key={team.teamName} value={team.teamName}>
                            {team.teamName} ({team.totalPoints.toLocaleString()} pts)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={distributionNotes}
                      onChange={(e) => setDistributionNotes(e.target.value)}
                      placeholder="Add any notes about this prize distribution..."
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={handleDistribute}
                      disabled={!selectedWinnerTeam || distributePrizeMutation.isPending}
                      className="flex-1"
                    >
                      {distributePrizeMutation.isPending ? "Distributing..." : "Confirm Distribution"}
                    </Button>
                    <Button variant="outline" onClick={() => setDistributionDialog(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* Database Stats Tab */}
        <TabsContent value="stats" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Prizes</CardTitle>
                <Gift className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allPrizes?.length || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {allPrizes?.filter(p => p.isDistributed).length || 0} distributed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users?.length || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {teams?.length || 0} teams
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Prizes</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {allPrizes?.filter(p => !p.isDistributed).length || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  awaiting distribution
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Prize Distribution by Week */}
          <Card>
            <CardHeader>
              <CardTitle>Prize Distribution by Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5, 6, 7].map((week) => {
                  const weekPrizes = allPrizes?.filter(p => p.distributionWeek === week) || [];
                  const distributedCount = weekPrizes.filter(p => p.isDistributed).length;
                  return (
                    <div key={week} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Week {week}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">
                          {weekPrizes.length} total prizes
                        </span>
                        <Badge variant={distributedCount === weekPrizes.length && weekPrizes.length > 0 ? "default" : "secondary"}>
                          {distributedCount}/{weekPrizes.length} distributed
                        </Badge>
                      </div>
                    </div>
                  );
                })}
                {(() => {
                  const specialPrizes = allPrizes?.filter(p => p.distributionWeek === null) || [];
                  const distributedSpecial = specialPrizes.filter(p => p.isDistributed).length;
                  return (
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <span className="font-medium">Special Achievements</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">
                          {specialPrizes.length} total prizes
                        </span>
                        <Badge variant={distributedSpecial === specialPrizes.length && specialPrizes.length > 0 ? "default" : "secondary"}>
                          {distributedSpecial}/{specialPrizes.length} distributed
                        </Badge>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Import/Export Tab */}
        <TabsContent value="import" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Database Tools</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Database Management</h4>
                <p className="text-sm text-blue-700 mb-3">
                  You can directly manage prizes in your PostgreSQL database using these table structures:
                </p>
                <div className="bg-white p-3 rounded border text-sm font-mono">
                  <p><strong>Table:</strong> prizes</p>
                  <p>Columns: id, name, value, distributionWeek, howToWin, isDistributed, distributedAt, winnerId, winnerTeamId, notes</p>
                </div>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">Quick SQL Examples</h4>
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-2 rounded border font-mono">
                    INSERT INTO prizes (name, value, distributionWeek, howToWin) VALUES ('New Prize', 'Medium', 1, 'Complete challenge');
                  </div>
                  <div className="bg-white p-2 rounded border font-mono">
                    UPDATE prizes SET isDistributed = true, distributedAt = NOW() WHERE id = 1;
                  </div>
                  <div className="bg-white p-2 rounded border font-mono">
                    SELECT * FROM prizes WHERE distributionWeek = 1 AND isDistributed = false;
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Prize Dialog */}
      <Dialog open={!!editPrizeDialog} onOpenChange={(open) => !open && setEditPrizeDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Prize: {editPrizeDialog?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEditPrize)} className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Prize Name</Label>
              <Input
                id="edit-name"
                {...editForm.register("name")}
                placeholder="e.g., Week of Sukhumvit coffee"
              />
            </div>

            <div>
              <Label htmlFor="edit-value">Prize Value</Label>
              <Select 
                value={editForm.watch("value")} 
                onValueChange={(value) => editForm.setValue("value", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select value tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Very High">Very High</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Very Low">Very Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="edit-distributionWeek">Distribution Week</Label>
              <Select 
                value={editForm.watch("distributionWeek")?.toString() || "special"} 
                onValueChange={(value) => editForm.setValue("distributionWeek", value === "special" ? null : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select week or special" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="special">Special Achievement</SelectItem>
                  <SelectItem value="1">Week 1</SelectItem>
                  <SelectItem value="2">Week 2</SelectItem>
                  <SelectItem value="3">Week 3</SelectItem>
                  <SelectItem value="4">Week 4</SelectItem>
                  <SelectItem value="5">Week 5</SelectItem>
                  <SelectItem value="6">Week 6</SelectItem>
                  <SelectItem value="7">Week 7</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="edit-howToWin">How to Win</Label>
              <Textarea
                id="edit-howToWin"
                {...editForm.register("howToWin")}
                placeholder="Describe how participants can win this prize..."
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={updatePrizeMutation.isPending}
                className="flex-1"
              >
                {updatePrizeMutation.isPending ? "Updating..." : "Update Prize"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditPrizeDialog(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Prize Dialog */}
      <Dialog open={!!deletePrizeDialog} onOpenChange={(open) => !open && setDeletePrizeDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Prize</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Are you sure you want to delete "{deletePrizeDialog?.name}"? This action cannot be undone.</p>
            <div className="flex gap-2">
              <Button 
                onClick={handleDeletePrize}
                disabled={deletePrizeMutation.isPending}
                variant="destructive"
                className="flex-1"
              >
                {deletePrizeMutation.isPending ? "Deleting..." : "Delete Prize"}
              </Button>
              <Button variant="outline" onClick={() => setDeletePrizeDialog(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}