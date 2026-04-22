"use server";

import { connectToDatabase } from "@/lib/mongoose";
import { Organization, IOrganization } from "@/models/Organization";

export async function getActiveOrganizations() {
  try {
    await connectToDatabase();
    // Only fetch approved organizations
    const orgs = await Organization.find({ status: "Approved" }).lean();
    
    // Format the response and add string dummy distance if we don't use real geo
    return {
      success: true,
      data: orgs.map((org: any) => ({
        ...org,
        _id: org._id.toString(),
        // Assign a random distance for UI mock purposes since we rely on manual string addresses in donation form
        distance: parseFloat((Math.random() * 10 + 1).toFixed(1)), 
      }))
    };
  } catch (error: any) {
    console.error("Error fetching organizations:", error);
    return { success: false, error: error.message || "Failed to fetch organizations" };
  }
}
