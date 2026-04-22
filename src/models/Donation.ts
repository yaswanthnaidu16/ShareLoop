import mongoose, { Schema, Document } from "mongoose";

export interface IDonation extends Document {
  userId: mongoose.Types.ObjectId;
  type: "food_prebook" | "food_sos" | "clothes" | "books";
  category?: string;       // e.g. "Winter clothes", "School textbooks"
  foodType?: "veg" | "non-veg";
  quantity: string;
  peopleServed?: number;   // For food
  preparationTime?: Date;
  expiryTime?: Date;
  pickupLocation: string;
  pickupTime: Date;
  status: "pending" | "matched" | "confirmed" | "assigned" | "completed";
  assignedPartnerId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const DonationSchema = new Schema<IDonation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["food_prebook", "food_sos", "clothes", "books"], required: true },
    category: { type: String },
    foodType: { type: String, enum: ["veg", "non-veg"] },
    quantity: { type: String, required: true },
    peopleServed: { type: Number },
    preparationTime: { type: Date },
    expiryTime: { type: Date },
    pickupLocation: { type: String, required: true },
    pickupTime: { type: Date, required: true },
    status: { type: String, enum: ["pending", "matched", "confirmed", "assigned", "completed"], default: "pending" },
    assignedPartnerId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const Donation = mongoose.models.Donation || mongoose.model<IDonation>("Donation", DonationSchema);
