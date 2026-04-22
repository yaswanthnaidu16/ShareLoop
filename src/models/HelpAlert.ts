import mongoose, { Schema, Document } from "mongoose";

export interface IHelpAlert extends Document {
  userId: mongoose.Types.ObjectId;
  lat: number;
  lng: number;
  description: string;
  status: "open" | "resolved";
  createdAt: Date;
}

const HelpAlertSchema = new Schema<IHelpAlert>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
  },
  { timestamps: true }
);

export const HelpAlert = mongoose.models.HelpAlert || mongoose.model<IHelpAlert>("HelpAlert", HelpAlertSchema);
