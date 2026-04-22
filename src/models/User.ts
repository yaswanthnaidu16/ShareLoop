import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string; // Required for credentials login
  image?: string;
  role: "user" | "admin";
  coins: number;
  phone?: string;
  age?: number;
  address?: string;
  pincode?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    image: { type: String },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    coins: { type: Number, default: 0 },
    phone: { type: String },
    age: { type: Number },
    address: { type: String },
    pincode: { type: String },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
