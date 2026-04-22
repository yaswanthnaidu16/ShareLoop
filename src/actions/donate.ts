"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/mongoose";
import { Donation } from "@/models/Donation";
import { User } from "@/models/User";
import { revalidatePath } from "next/cache";

export async function submitDonation(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "Must be logged in to donate" };
    }

    await connectToDatabase();

    const type = formData.get("type") as string;
    const quantity = formData.get("quantity") as string;
    const pickupLocation = formData.get("pickupLocation") as string;
    const pickupTime = new Date(formData.get("pickupTime") as string);
    const category = formData.get("category") as string;
    const foodType = formData.get("foodType") as string;
    const paramPrepTime = formData.get("preparationTime");
    const paramExpiryTime = formData.get("expiryTime");
    const preparationTime = paramPrepTime ? new Date(paramPrepTime as string) : undefined;
    const expiryTime = paramExpiryTime ? new Date(paramExpiryTime as string) : undefined;
    const assignedPartnerId = formData.get("assignedPartnerId") as string;
    const status = formData.get("status") as string || "pending";
    const peopleServed = formData.get("peopleServed") ? parseInt(formData.get("peopleServed") as string) : undefined;

    const donation = await Donation.create({
      userId: session.user.id,
      type,
      quantity,
      pickupLocation,
      pickupTime,
      category,
      foodType,
      preparationTime,
      expiryTime,
      peopleServed,
      status,
      assignedPartnerId: assignedPartnerId || undefined,
    });

    // Reward System (Gamification)
    // 10 coins per 10 items or 10 people served.
    let coinsEarned = 10;
    if (peopleServed) {
      coinsEarned = Math.max(10, Math.floor(peopleServed)); // 1 coin per person served
    }

    await User.findByIdAndUpdate(session.user.id, {
      $inc: { coins: coinsEarned },
    });

    revalidatePath("/dashboard");
    return { success: true, message: `Donation registered! You earned ${coinsEarned} ShareLoop Coins.` };
  } catch (error: any) {
    console.error("Donation Error:", error);
    return { success: false, error: error.message || "Failed to process donation" };
  }
}
