import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Post {
  id: number;
  challengeName: string;
  platform: string;
  views: number;
  engagements: number;
  points: number;
}

interface PostEngagementEditorProps {
  post: Post;
}

export function PostEngagementEditor({ post }: PostEngagementEditorProps) {
  const [open, setOpen] = useState(false);
  const [views, setViews] = useState(post.views);
  const [engagements, setEngagements] = useState(post.engagements);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updatePostMutation = useMutation({
    mutationFn: async (data: { views: number; engagements: number }) => {
      return await apiRequest(`/api/posts/${post.id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard/team"] });
      setOpen(false);
      toast({
        title: "Post Updated",
        description: "Views and engagements updated successfully. Points will recalculate automatically.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update post data.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePostMutation.mutate({ views, engagements });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-6 px-2">
          <Edit className="h-3 w-3 mr-1" />
          Edit Data
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Post Engagement Data</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Views</label>
            <Input
              type="number"
              value={views}
              onChange={(e) => setViews(Number(e.target.value))}
              min="0"
              placeholder="Enter view count"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Engagements</label>
            <Input
              type="number"
              value={engagements}
              onChange={(e) => setEngagements(Number(e.target.value))}
              min="0"
              placeholder="Enter engagement count (likes + comments + shares)"
            />
          </div>
          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
            <strong>Note:</strong> Engagements = Likes + Comments + Shares + Any other interactions on the post
          </div>
          <div className="flex gap-2">
            <Button 
              type="submit" 
              disabled={updatePostMutation.isPending}
              className="flex-1"
            >
              {updatePostMutation.isPending ? "Updating..." : "Update"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}