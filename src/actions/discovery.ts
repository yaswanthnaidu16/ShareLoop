"use server";

import { connectToDatabase } from "@/lib/mongoose";
import { Organization } from "@/models/Organization";
import { revalidatePath } from "next/cache";

export async function getNearbyOrganizations(lat: number, lng: number, type?: string, need?: string) {
  try {
    await connectToDatabase();

    const query: any = {
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: 50000, // 50km
        },
      },
    };

    if (type && type !== "All") {
      query.type = type;
    }

    if (need && need !== "All") {
      query.needs = need;
    }

    const organizations = await Organization.find(query).lean();

    // Calculate distance for UI (MongoDB $near sorts by distance but doesn't return it in the document)
    const results = organizations.map((org: any) => {
      const orgLng = org.location.coordinates[0];
      const orgLat = org.location.coordinates[1];
      
      // Haversine formula for distance in km
      const R = 6371; // Earth radius in km
      const dLat = (orgLat - lat) * (Math.PI / 180);
      const dLng = (orgLng - lng) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat * (Math.PI / 180)) *
          Math.cos(orgLat * (Math.PI / 180)) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      return {
        ...org,
        _id: org._id.toString(),
        distance: parseFloat(distance.toFixed(2)),
      };
    });

    return { success: true, data: results };
  } catch (error: any) {
    console.error("Error fetching nearby organizations:", error);
    return { success: false, error: error.message || "Failed to fetch organizations" };
  }
}

export async function seedOrganizations(lat: number, lng: number) {
  try {
    await connectToDatabase();

    // Check if we already have data
    const count = await Organization.countDocuments();
    if (count > 5) return { success: true, message: "Data already seeded" };

    const dummyData = [
      {
        name: "Hope Haven Orphanage",
        email: "hope.haven@demo.shareloop.in",
        password: "demo_seed_password",
        govId: "DEMO-GOV-001",
        status: "Approved",
        address: "123 Kindness Lane, Sector 4, Nearby",
        contact: "+91 98765 43210",
        type: "Orphanage",
        capacity: 50,
        needs: ["food", "clothes", "books"],
        location: {
          type: "Point",
          coordinates: [lng + 0.01, lat + 0.01],
        },
      },
      {
        name: "Golden Years Old Age Home",
        email: "golden.years@demo.shareloop.in",
        password: "demo_seed_password",
        govId: "DEMO-GOV-002",
        status: "Approved",
        address: "45 Serenity Road, Green Valley",
        contact: "+91 87654 32109",
        type: "Old Age Home",
        capacity: 30,
        needs: ["food", "medicine"],
        location: {
          type: "Point",
          coordinates: [lng - 0.015, lat + 0.005],
        },
      },
      {
        name: "Green Earth NGO",
        email: "green.earth@demo.shareloop.in",
        password: "demo_seed_password",
        govId: "DEMO-GOV-003",
        status: "Approved",
        address: "12 Eco Park, Sustainability Drive",
        contact: "+91 76543 21098",
        type: "NGO",
        capacity: 100,
        needs: ["clothes", "books"],
        location: {
          type: "Point",
          coordinates: [lng + 0.005, lat - 0.02],
        },
      },
      {
        name: "Sunshine Kids Center",
        email: "sunshine.kids@demo.shareloop.in",
        password: "demo_seed_password",
        govId: "DEMO-GOV-004",
        status: "Approved",
        address: "88 Bright St, Downtown",
        contact: "+91 65432 10987",
        type: "Orphanage",
        capacity: 40,
        needs: ["food", "books"],
        location: {
          type: "Point",
          coordinates: [lng + 0.02, lat + 0.02],
        },
      },
      {
        name: "Compassion Food Bank",
        email: "compassion.food@demo.shareloop.in",
        password: "demo_seed_password",
        govId: "DEMO-GOV-005",
        status: "Approved",
        address: "5 Hunger Relief Way",
        contact: "+91 54321 09876",
        type: "NGO",
        capacity: 500,
        needs: ["food"],
        location: {
          type: "Point",
          coordinates: [lng - 0.025, lat - 0.01],
        },
      },
    ];

    await Organization.insertMany(dummyData);
    revalidatePath("/dashboard/user/discover");
    return { success: true, message: "Dummy organizations seeded successfully" };
  } catch (error: any) {
    console.error("Error seeding organizations:", error);
    return { success: false, error: error.message || "Failed to seed data" };
  }
}
