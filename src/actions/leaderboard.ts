"use server";

import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/models/User";
import { Donation } from "@/models/Donation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export interface LeaderboardEntry {
  userId: string;
  name: string;
  coins: number;
  rank: number;
  isCurrentUser: boolean;
  image?: string;
}

export interface LeaderboardResponse {
  success: boolean;
  leaderboard: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
  error?: string;
}

export async function getLeaderboard(
  timeFilter: "all-time" | "weekly" | "monthly" = "all-time",
  searchQuery: string = "",
  limit: number = 50
): Promise<LeaderboardResponse> {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    const currUserId = session?.user?.id;

    let usersData: any[] = [];

    if (timeFilter === "all-time") {
      // Direct query from User model for all-time
      const query: any = { role: "user" };
      if (searchQuery) {
        query.name = { $regex: searchQuery, $options: "i" };
      }

      const users = await User.find(query)
        .select("name coins image _id")
        .sort({ coins: -1, createdAt: 1 })
        .limit(limit)
        .lean();

      usersData = users.map((u: any) => ({
        userId: u._id.toString(),
        name: u.name,
        coins: u.coins || 0,
        image: u.image,
      }));
    } else {
      // Aggregation for Weekly / Monthly based on Donations
      const now = new Date();
      const dateLimit = new Date();
      
      if (timeFilter === "weekly") {
        dateLimit.setDate(now.getDate() - 7);
      } else if (timeFilter === "monthly") {
        dateLimit.setMonth(now.getMonth() - 1);
      }

      const donationAggregation = await Donation.aggregate([
        { $match: { createdAt: { $gte: dateLimit } } },
        {
          $group: {
            _id: "$userId",
            periodCoins: {
              $sum: {
                $cond: {
                  if: { $gte: ["$peopleServed", 10] },
                  then: "$peopleServed",
                  else: 10
                }
              }
            }
          }
        },
        { $sort: { periodCoins: -1 } }
      ]);

      // If there's a search string, we filter those manually or lookup first
      const userIds = donationAggregation.map(d => d._id);
      
      const query: any = { _id: { $in: userIds }, role: "user" };
      if (searchQuery) {
        query.name = { $regex: searchQuery, $options: "i" };
      }

      const matchedUsers = await User.find(query)
        .select("name image _id")
        .lean();

      // Merge aggregated coins with user data
      matchedUsers.forEach((u: any) => {
        const dScore = donationAggregation.find(d => d._id.toString() === u._id.toString());
        if (dScore) {
          usersData.push({
            userId: u._id.toString(),
            name: u.name,
            coins: dScore.periodCoins,
            image: u.image,
          });
        }
      });

      // Sort again because matchedUsers array order isn't guaranteed
      usersData.sort((a, b) => b.coins - a.coins);
      usersData = usersData.slice(0, limit);
    }

    // Assign Ranks dynamically
    let currentRank = 1;
    let prevCoins = -1;
    let rankOffset = 0;

    const leaderboard: LeaderboardEntry[] = usersData.map((u, index) => {
      if (u.coins !== prevCoins) {
        currentRank = currentRank + rankOffset;
        rankOffset = 1;
        prevCoins = u.coins;
      } else {
        rankOffset++;
      }

      return {
        ...u,
        rank: currentRank,
        isCurrentUser: currUserId === u.userId
      };
    });

    // Handle Current User Info if not in the main list
    let currentUserData: LeaderboardEntry | null = null;
    if (currUserId) {
      currentUserData = leaderboard.find(entry => entry.userId === currUserId) || null;

      if (!currentUserData && !searchQuery) {
        // Find their overarching rank if they weren't in the limit
        const uInfo = await User.findById(currUserId).select("name coins image").lean();
        if (uInfo && (uInfo as any).role === "user") {
          let userCoins = 0;
          if (timeFilter === "all-time") {
            userCoins = (uInfo as any).coins || 0;
            // Calculate rank by counting how many users have strictly more coins
            const higherRankCount = await User.countDocuments({ role: "user", coins: { $gt: userCoins } });
            currentUserData = {
              userId: (uInfo as any)._id.toString(),
              name: (uInfo as any).name,
              coins: userCoins,
              rank: higherRankCount + 1,
              isCurrentUser: true,
              image: (uInfo as any).image,
            };
          } else {
            // Unlikely to calculate exact out-of-bounds rank for aggregation dynamically easily, just output zero coins
            currentUserData = {
              userId: (uInfo as any)._id.toString(),
              name: (uInfo as any).name,
              coins: 0,
              rank: 0, // 0 implies Unranked
              isCurrentUser: true,
              image: (uInfo as any).image,
            };
          }
        }
      }
    }

    return { success: true, leaderboard, currentUser: currentUserData };
  } catch (error: any) {
    console.error("Leaderboard Error:", error);
    return { success: false, error: error.message || "Failed to fetch leaderboard", leaderboard: [], currentUser: null };
  }
}
