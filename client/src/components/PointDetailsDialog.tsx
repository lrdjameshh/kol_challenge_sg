import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Post {
  id: number;
  contentType: string;
  views: number;
  engagements?: number;
  points: number;
  socialAccountId?: number;
}

interface PointsSystem {
  id: number;
  contentType: string;
  basePoints: number;
  viewMultiplier: number;
  engagementMultiplier: number;
  newAccountMultiplier: number;
  bonusCondition?: string;
  bonusPoints: number;
}

interface PointDetailsDialogProps {
  post: Post;
}

export function PointDetailsDialog({ post }: PointDetailsDialogProps) {
  const { data: pointsSystem } = useQuery<PointsSystem[]>({
    queryKey: ["/api/points-system"],
  });

  const pointConfig = pointsSystem?.find(ps => ps.contentType === post.contentType);
  
  if (!pointConfig) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
            📊 See Point Details
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Point Breakdown</DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            Loading point system configuration...
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Calculate points based on the actual system
  const basePoints = pointConfig.basePoints;
  const viewPoints = Math.floor(post.views * pointConfig.viewMultiplier);
  const engagements = post.engagements || 0;
  const engagementPoints = Math.floor(engagements * pointConfig.engagementMultiplier);
  const hasNewAccountBonus = post.socialAccountId !== null && post.socialAccountId !== undefined;
  const newAccountMultiplier = hasNewAccountBonus ? pointConfig.newAccountMultiplier / 100 : 1;
  
  // Calculate what the subtotal would be before campaign bonus
  const subtotalBeforeBonus = basePoints + viewPoints + engagementPoints;
  const campaignBonusPoints = hasNewAccountBonus ? Math.floor(subtotalBeforeBonus * newAccountMultiplier) - subtotalBeforeBonus : 0;
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
          📊 See Point Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Point Breakdown</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
            <span className="font-semibold text-blue-800">Content Type:</span>
            <span className="capitalize bg-blue-100 px-2 py-1 rounded text-blue-800">
              {post.contentType} Post
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Base Points:</span>
              <span className="font-medium">{basePoints} points</span>
            </div>
            <div className="flex justify-between">
              <span>Views ({post.views.toLocaleString()}) × {pointConfig.viewMultiplier}:</span>
              <span className="font-medium">{viewPoints} points</span>
            </div>
            <div className="flex justify-between">
              <span>Engagements ({engagements.toLocaleString()}) × {pointConfig.engagementMultiplier}:</span>
              <span className="font-medium">{engagementPoints} points</span>
            </div>
            
            <hr className="my-2" />
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-medium">{subtotalBeforeBonus} points</span>
            </div>
            
            {hasNewAccountBonus && (
              <div className="flex justify-between text-green-600">
                <span>Campaign Account Bonus (×{pointConfig.newAccountMultiplier/100}):</span>
                <span className="font-medium">+{campaignBonusPoints} points</span>
              </div>
            )}
            
            {!hasNewAccountBonus && campaignBonusPoints === 0 && subtotalBeforeBonus !== post.points && (
              <div className="flex justify-between text-orange-600">
                <span>Missing Campaign Bonus:</span>
                <span className="font-medium">+{post.points - subtotalBeforeBonus} points</span>
              </div>
            )}
            
            <hr className="my-2" />
            <div className="flex justify-between text-lg font-bold text-hungryhub-red">
              <span>Total Points:</span>
              <span>{post.points} points</span>
            </div>
          </div>
          
          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
            <strong>Calculation:</strong> (Base {basePoints} + Views {post.views} × {pointConfig.viewMultiplier} + Engagements {engagements} × {pointConfig.engagementMultiplier}){hasNewAccountBonus ? ` × ${pointConfig.newAccountMultiplier/100}` : ''}
          </div>
          
          {/* Debug info */}
          <div className="text-xs text-gray-400 mt-2 p-2 bg-gray-50 rounded">
            Debug: post.engagements={post.engagements}, calculated engagements={engagements}, socialAccountId={post.socialAccountId}, hasBonus={hasNewAccountBonus}
          </div>
          
          {pointConfig.bonusCondition && (
            <div className="text-xs text-green-600 bg-green-50 p-2 rounded">
              <strong>Bonus Available:</strong> {pointConfig.bonusCondition} (+{pointConfig.bonusPoints} points)
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}