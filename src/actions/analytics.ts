"use server";

import { connectToDatabase } from "@/lib/mongoose";
import { Donation } from "@/models/Donation";
import { User } from "@/models/User";
import { Organization } from "@/models/Organization";
import { HelpAlert } from "@/models/HelpAlert";

export interface AnalyticsSummary {
  totalDonations: number;
  totalPeopleServed: number;
  activeNGOs: number;
  totalAlerts: number;
  totalCoins: number;
  completedDonations: number;
}

export interface CategoryItem {
  name: string;
  value: number;
  color: string;
}

export interface StatusItem {
  name: string;
  value: number;
  color: string;
}

export interface ActivityPoint {
  date: string;
  food: number;
  clothes: number;
  books: number;
  total: number;
}

export interface RecentDonation {
  _id: string;
  type: string;
  quantity: string;
  status: string;
  createdAt: string;
  peopleServed: number;
}

export interface AnalyticsData {
  summary: AnalyticsSummary;
  categoryBreakdown: CategoryItem[];
  statusBreakdown: StatusItem[];
  activityOverTime: ActivityPoint[];
  recentDonations: RecentDonation[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#E53935",
  Clothes: "#1DA1D2",
  Books: "#FFC107",
};

const STATUS_COLORS: Record<string, string> = {
  Completed: "#4CAF50",
  Confirmed: "#1DA1D2",
  Matched: "#FFC107",
  Pending: "#E83E6F",
  Assigned: "#9C27B0",
};

function getTypeLabel(type: string): string {
  switch (type) {
    case "food_prebook":
    case "food_sos":
      return "Food";
    case "clothes":
      return "Clothes";
    case "books":
      return "Books";
    default:
      return "Other";
  }
}

/**
 * Fetch aggregated analytics data for the Impact Dashboard.
 * @param userId - If provided, filter donations by this user
 * @param role - "user" or "organization" — determines how filtering works
 * @param dateRange - "7d" | "30d" | "all"
 */
export async function getAnalyticsDashboard(
  userId?: string,
  role?: string,
  dateRange: string = "30d"
): Promise<{ success: boolean; data?: AnalyticsData; error?: string }> {
  try {
    await connectToDatabase();

    // Build date filter
    let dateFilter: any = {};
    const now = new Date();
    if (dateRange === "7d") {
      dateFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (dateRange === "30d") {
      dateFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
    }

    // Build user/role filter
    let userFilter: any = {};
    if (userId && role === "user") {
      userFilter = { userId };
    } else if (userId && role === "organization") {
      userFilter = { assignedPartnerId: userId };
    }

    const filter = { ...dateFilter, ...userFilter };

    // ── Fetch all the data in parallel ──
    const [
      donations,
      totalUsers,
      activeNGOs,
      totalAlerts,
      userCoins,
    ] = await Promise.all([
      Donation.find(filter).sort({ createdAt: -1 }).lean(),
      User.countDocuments(),
      Organization.countDocuments({ status: "Approved" }),
      HelpAlert.countDocuments({ status: "open" }),
      userId && role === "user"
        ? User.findById(userId).select("coins").lean()
        : Promise.resolve(null),
    ]);

    // ── Summary stats ──
    const totalDonations = donations.length;
    const totalPeopleServed = donations.reduce(
      (sum: number, d: any) => sum + (d.peopleServed || 0),
      0
    );
    const completedDonations = donations.filter(
      (d: any) => d.status === "completed"
    ).length;

    const summary: AnalyticsSummary = {
      totalDonations,
      totalPeopleServed,
      activeNGOs,
      totalAlerts,
      totalCoins: (userCoins as any)?.coins || 0,
      completedDonations,
    };

    // ── Category breakdown ──
    const categoryCounts: Record<string, number> = { Food: 0, Clothes: 0, Books: 0 };
    donations.forEach((d: any) => {
      const label = getTypeLabel(d.type);
      categoryCounts[label] = (categoryCounts[label] || 0) + 1;
    });

    const categoryBreakdown: CategoryItem[] = Object.entries(categoryCounts).map(
      ([name, value]) => ({
        name,
        value,
        color: CATEGORY_COLORS[name] || "#888",
      })
    );

    // ── Status breakdown ──
    const statusCounts: Record<string, number> = {};
    donations.forEach((d: any) => {
      const s = d.status.charAt(0).toUpperCase() + d.status.slice(1);
      statusCounts[s] = (statusCounts[s] || 0) + 1;
    });

    const statusBreakdown: StatusItem[] = Object.entries(statusCounts).map(
      ([name, value]) => ({
        name,
        value,
        color: STATUS_COLORS[name] || "#888",
      })
    );

    // ── Activity over time (group by day) ──
    const activityMap: Record<string, { food: number; clothes: number; books: number; total: number }> = {};

    // Pre-fill days so we get a continuous line
    const rangeDays = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split("T")[0];
      activityMap[key] = { food: 0, clothes: 0, books: 0, total: 0 };
    }

    donations.forEach((d: any) => {
      const dayKey = new Date(d.createdAt).toISOString().split("T")[0];
      if (!activityMap[dayKey]) {
        activityMap[dayKey] = { food: 0, clothes: 0, books: 0, total: 0 };
      }
      const label = getTypeLabel(d.type).toLowerCase();
      if (label === "food") activityMap[dayKey].food++;
      else if (label === "clothes") activityMap[dayKey].clothes++;
      else if (label === "books") activityMap[dayKey].books++;
      activityMap[dayKey].total++;
    });

    const activityOverTime: ActivityPoint[] = Object.entries(activityMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, counts]) => ({
        date: new Date(date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        ...counts,
      }));

    // ── Recent donations ──
    const recentDonations: RecentDonation[] = donations.slice(0, 5).map((d: any) => ({
      _id: d._id.toString(),
      type: getTypeLabel(d.type),
      quantity: d.quantity,
      status: d.status,
      createdAt: new Date(d.createdAt).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      peopleServed: d.peopleServed || 0,
    }));

    return {
      success: true,
      data: {
        summary,
        categoryBreakdown,
        statusBreakdown,
        activityOverTime,
        recentDonations,
      },
    };
  } catch (error: any) {
    console.error("[Analytics] Error:", error);
    return { success: false, error: error.message || "Failed to load analytics" };
  }
}

/**
 * Seed demo donation data for development / demo purposes.
 */
export async function seedDemoDonations(userId: string) {
  try {
    await connectToDatabase();

    const existing = await Donation.countDocuments({ userId });
    if (existing >= 10) return { success: true, message: "Demo data already exists" };

    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;

    const demoItems = [
      { type: "food_prebook", quantity: "50 meals", peopleServed: 50, status: "completed", daysAgo: 1 },
      { type: "food_sos", quantity: "30 meals", peopleServed: 30, status: "completed", daysAgo: 2 },
      { type: "clothes", quantity: "25 jackets", peopleServed: 25, status: "completed", daysAgo: 3 },
      { type: "books", quantity: "40 textbooks", peopleServed: 40, status: "completed", daysAgo: 4 },
      { type: "food_prebook", quantity: "20 meals", peopleServed: 20, status: "confirmed", daysAgo: 5 },
      { type: "clothes", quantity: "15 blankets", peopleServed: 15, status: "matched", daysAgo: 7 },
      { type: "books", quantity: "30 notebooks", peopleServed: 30, status: "completed", daysAgo: 8 },
      { type: "food_sos", quantity: "60 meals", peopleServed: 60, status: "completed", daysAgo: 10 },
      { type: "clothes", quantity: "10 sweaters", peopleServed: 10, status: "pending", daysAgo: 12 },
      { type: "food_prebook", quantity: "45 meals", peopleServed: 45, status: "completed", daysAgo: 14 },
      { type: "books", quantity: "20 novels", peopleServed: 20, status: "completed", daysAgo: 16 },
      { type: "food_sos", quantity: "25 meals", peopleServed: 25, status: "assigned", daysAgo: 18 },
      { type: "clothes", quantity: "35 t-shirts", peopleServed: 35, status: "completed", daysAgo: 20 },
      { type: "books", quantity: "15 dictionaries", peopleServed: 15, status: "completed", daysAgo: 22 },
      { type: "food_prebook", quantity: "70 meals", peopleServed: 70, status: "completed", daysAgo: 25 },
    ];

    const toInsert = demoItems.map((item) => ({
      userId,
      type: item.type,
      quantity: item.quantity,
      peopleServed: item.peopleServed,
      status: item.status,
      pickupLocation: "ShareLoop Demo Location",
      pickupTime: new Date(now - item.daysAgo * DAY + 2 * 60 * 60 * 1000),
      createdAt: new Date(now - item.daysAgo * DAY),
    }));

    await Donation.insertMany(toInsert);
    return { success: true, message: "Demo donations seeded!" };
  } catch (error: any) {
    console.error("[Analytics] Seed error:", error);
    return { success: false, error: error.message };
  }
}
