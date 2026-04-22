import mongoose, { Schema, Document } from "mongoose";

export interface IOrganization extends Document {
  name: string;
  email: string;
  password?: string;
  address: string;
  contact: string; // phone
  type: "Old Age Home" | "Orphanage" | "NGO";
  capacity?: number;
  govId: string;
  documentUrl?: string; // URL to uploaded Govt ID
  status: "Pending" | "Approved" | "Rejected";
  role: "organization";
  needs: string[];
  location: {
    type: string;
    coordinates: number[]; // [longitude, latitude]
  };
  createdAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    address: { type: String, required: true },
    contact: { type: String, required: true },
    type: { type: String, enum: ["Old Age Home", "Orphanage", "NGO"], required: true },
    capacity: { type: Number },
    govId: { type: String, required: true },
    documentUrl: { type: String },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    role: { type: String, default: "organization" },
    needs: { type: [String], default: [] },
    location: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true },
    },
  },
  { timestamps: true }
);

// GeoJSON index for geospatial queries
OrganizationSchema.index({ location: "2dsphere" });

export const Organization =
  mongoose.models.Organization ||
  mongoose.model<IOrganization>("Organization", OrganizationSchema);
