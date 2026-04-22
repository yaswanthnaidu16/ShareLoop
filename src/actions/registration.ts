"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/models/User";
import { Organization } from "@/models/Organization";

export async function registerUser(formData: any) {
  try {
    await connectToDatabase();

    const { name, email, password, phone, age, address, pincode } = formData;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      age: parseInt(age),
      address,
      pincode,
      role: "user",
    });

    return { success: true };
  } catch (error: any) {
    console.error("User Registration Error:", error);
    return { success: false, error: error.message || "Registration failed" };
  }
}

export async function registerOrganization(formData: any) {
  try {
    await connectToDatabase();

    const {
      name,
      email,
      password,
      address,
      contact,
      type,
      capacity,
      govId,
      documentUrl,
      lat,
      lng,
    } = formData;

    const existingOrg = await Organization.findOne({ email });
    if (existingOrg) {
      return { success: false, error: "Email already registered for an organization" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Organization.create({
      name,
      email,
      password: hashedPassword,
      address,
      contact,
      type,
      capacity: parseInt(capacity),
      govId,
      documentUrl,
      status: "Approved", // Set to "Approved" for now (In production, this should be "Pending" until admin verified)
      role: "organization",
      location: {
        type: "Point",
        coordinates: [lng, lat],
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Org Registration Error:", error);
    return { success: false, error: error.message || "Organization registration failed" };
  }
}
