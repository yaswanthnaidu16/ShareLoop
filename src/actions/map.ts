"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/mongoose";
import { HelpAlert } from "@/models/HelpAlert";
import { User } from "@/models/User";
import { revalidatePath } from "next/cache";

export async function submitAlert(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "Must be logged in to broadcast alerts" };
    }

    await connectToDatabase();

    const lat = parseFloat(formData.get("lat") as string);
    const lng = parseFloat(formData.get("lng") as string);
    const description = formData.get("description") as string;

    await HelpAlert.create({
      userId: session.user.id,
      lat,
      lng,
      description,
      status: "open",
    });

    // Reward users 5 coins for reporting an alert
    await User.findByIdAndUpdate(session.user.id, {
      $inc: { coins: 5 },
    });

    revalidatePath("/dashboard/map");
    return { success: true, message: "Alert posted! You earned 5 ShareLoop Coins." };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to post alert" };
  }
}

export async function getAlerts() {
  await connectToDatabase();
  const alerts = await HelpAlert.find({ status: "open" }).populate("userId", "name").sort({ createdAt: -1 });
  return JSON.parse(JSON.stringify(alerts));
}
