import { db } from "./db";
import { prizes } from "@shared/schema";

const PRIZE_DATA = [
  {
    name: "Week of Sukhumvit coffee",
    value: "Medium",
    distributionWeek: 1,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Grab Lunch on HH",
    value: "Medium",
    distributionWeek: 1,
    howToWin: "Strongest kick off - Most posts made",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Team Snacks",
    value: "Low",
    distributionWeek: 2,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Cup",
    value: "Low",
    distributionWeek: 2,
    howToWin: "Rising Star Award",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Spa ½ Day",
    value: "Medium",
    distributionWeek: 3,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Lunch on HH",
    value: "High",
    distributionWeek: 3,
    howToWin: "Team with most Challenge & Bonus challenge wins",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Free 129 THB subscription for all team",
    value: "Low",
    distributionWeek: 4,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Work from home + 150THB HH coupon",
    value: "High",
    distributionWeek: 4,
    howToWin: "Mid competition winner: Team that posted the most content, across socials",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "150THB HH coupon",
    value: "Low",
    distributionWeek: 5,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Medal",
    value: "Low",
    distributionWeek: 5,
    howToWin: "Popular vote of most loved content",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Cinema ½ Day",
    value: "Medium",
    distributionWeek: 6,
    howToWin: "Winner of Weekly Challenge",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Wooden Spoon award",
    value: "Very Low",
    distributionWeek: 6,
    howToWin: "Team with lowest participation",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Rooftop celebration",
    value: "Very High",
    distributionWeek: 7,
    howToWin: "Team with the most points",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Cup (Hot Newcomer Award)",
    value: "Low",
    distributionWeek: 7,
    howToWin: "Hot Newcomer Award",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Cup (Top Viral Clip Award)",
    value: "Low",
    distributionWeek: 7,
    howToWin: "Top Viral Clip Award",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "1 extra day Holiday",
    value: "Very High",
    distributionWeek: 7,
    howToWin: "Personal account with the most points",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  },
  {
    name: "Medal (First new account to reach 5,000 Followers)",
    value: "Low",
    distributionWeek: null,
    howToWin: "First new account to reach 5,000 followers",
    isDistributed: false,
    winnerId: null,
    winnerTeamId: null,
    notes: null
  }
];

export async function seedPrizes() {
  try {
    console.log("🌱 Seeding prizes...");
    
    // Insert all prizes
    for (const prizeData of PRIZE_DATA) {
      await db.insert(prizes).values(prizeData);
    }
    
    console.log("✅ Successfully seeded", PRIZE_DATA.length, "prizes");
  } catch (error) {
    console.error("❌ Error seeding prizes:", error);
    throw error;
  }
}

// If running directly
seedPrizes()
  .then(() => {
    console.log("Prize seeding completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Prize seeding failed:", error);
    process.exit(1);
  });