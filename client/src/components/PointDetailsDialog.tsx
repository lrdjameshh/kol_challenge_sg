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

interface SocialAccount {
  id: number;
  platform: string;
  username: string;
  createdForCampaign: boolean;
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

  const { data: socialAccount } = useQuery<SocialAccount>({
    queryKey: ["/api/social-accounts", post.socialAccountId],
    enabled: !!post.socialAccountId,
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

  // Content type base points - NEW TRANCHE SYSTEM
  const CONTENT_TYPE_POINTS = {
    video: 100,
    photo: 50,
    blog: 500,
    post: 50,
    review: 50
  } as const;

  // View-based points tranches
  const VIEW_POINT_TRANCHES = [
    { min: 10, max: 9999, points: 200 },
    { min: 10000, max: 49999, points: 300 },
    { min: 50000, max: 99999, points: 480 },
    { min: 100000, max: 199999, points: 800 },
    { min: 200000, max: 399999, points: 1400 },
    { min: 400000, max: 699999, points: 2700 },
    { min: 700000, max: 1000000, points: 5400 }
  ];

  // Engagement-based points tranches
  const ENGAGEMENT_POINT_TRANCHES = [
    { min: 10, max: 99, points: 200 },
    { min: 100, max: 499, points: 300 },
    { min: 500, max: 999, points: 480 },
    { min: 1000, max: 1999, points: 750 },
    { min: 2000, max: 3999, points: 1200 },
    { min: 4000, max: 6999, points: 1900 },
    { min: 7000, max: Infinity, points: 4000 }
  ];

  // Calculate view points using tranche system
  const calculateViewPoints = (views: number) => {
    if (views < 10) return 0;
    for (const tranche of VIEW_POINT_TRANCHES) {
      if (views >= tranche.min && views <= tranche.max) {
        return tranche.points;
      }
    }
    return VIEW_POINT_TRANCHES[VIEW_POINT_TRANCHES.length - 1].points;
  };

  // Calculate engagement points using tranche system
  const calculateEngagementPoints = (engagements: number) => {
    if (engagements < 10) return 0;
    for (const tranche of ENGAGEMENT_POINT_TRANCHES) {
      if (engagements >= tranche.min && (tranche.max === Infinity || engagements <= tranche.max)) {
        return tranche.points;
      }
    }
    return ENGAGEMENT_POINT_TRANCHES[ENGAGEMENT_POINT_TRANCHES.length - 1].points;
  };

  // Calculate points based on NEW TRANCHE SYSTEM
  const basePoints = CONTENT_TYPE_POINTS[post.contentType as keyof typeof CONTENT_TYPE_POINTS] || 50;
  const viewPoints = calculateViewPoints(post.views);
  const engagements = post.engagements || 0;
  const engagementPoints = calculateEngagementPoints(engagements);
  const hasNewAccountBonus = socialAccount?.createdForCampaign === true;
  const newAccountMultiplier = hasNewAccountBonus ? 1.5 : 1;
  
  // Calculate what the subtotal would be before campaign bonus
  const subtotalBeforeBonus = basePoints + viewPoints + engagementPoints;
  // Apply multiplier only to view and engagement points, not base points
  const tierPoints = viewPoints + engagementPoints;
  const multipliedTierPoints = hasNewAccountBonus ? Math.floor(tierPoints * newAccountMultiplier) : tierPoints;
  const campaignBonusPoints = hasNewAccountBonus ? multipliedTierPoints - tierPoints : 0;
  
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
              <span>Views ({post.views.toLocaleString()}) - {post.views < 10 ? 'Below 10 minimum' : `Tier ${VIEW_POINT_TRANCHES.findIndex(t => post.views >= t.min && post.views <= t.max) + 1}`}:</span>
              <span className="font-medium">{viewPoints} points</span>
            </div>
            <div className="flex justify-between">
              <span>Engagements ({engagements.toLocaleString()}) - {engagements < 10 ? 'Below 10 minimum' : `Tier ${ENGAGEMENT_POINT_TRANCHES.findIndex(t => engagements >= t.min && (t.max === Infinity || engagements <= t.max)) + 1}`}:</span>
              <span className="font-medium">{engagementPoints} points</span>
            </div>
            
            <hr className="my-2" />
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-medium">{subtotalBeforeBonus} points</span>
            </div>
            
            {hasNewAccountBonus && (
              <div className="flex justify-between text-green-600">
                <span>Campaign Account Bonus (×1.5):</span>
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
              <span>{hasNewAccountBonus ? basePoints + multipliedTierPoints : post.points} points</span>
            </div>
          </div>
          
          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
            <strong>New Formula:</strong> Base {basePoints} + ((View {viewPoints} + Engagement {engagementPoints}){hasNewAccountBonus ? ' × 1.5' : ''})
          </div>
          
          {/* Debug info */}
          <div className="text-xs text-gray-400 mt-2 p-2 bg-gray-50 rounded">
            Debug: post.engagements={post.engagements}, calculated engagements={engagements}, socialAccountId={post.socialAccountId}, isCampaignAccount={socialAccount?.createdForCampaign}, hasBonus={hasNewAccountBonus}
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