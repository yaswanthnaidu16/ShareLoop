import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "./mongoose";
import { User } from "../models/User";
import { Organization } from "../models/Organization";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" }, // "user" or "organization"
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password || !credentials?.role) {
          throw new Error("Email, password, and role are required");
        }

        await connectToDatabase();
        
        let foundUser: any = null;
        const selectedRole = credentials.role;

        if (selectedRole === "user") {
          // 1. Search only in Users (Donors)
          foundUser = await User.findOne({ email: credentials.email });
          if (!foundUser) {
            throw new Error("No user account found with this email");
          }
        } else if (selectedRole === "organization") {
          // 2. Search only in Organizations
          foundUser = await Organization.findOne({ email: credentials.email });
          if (!foundUser) {
            throw new Error("No organization account found with this email");
          }
          
          /* 
          if (foundUser.status !== "Approved") {
            throw new Error("Your organization account is pending approval.");
          }
          */
        } else {
          throw new Error("Invalid role selected");
        }

        // Common password check
        const isPasswordValid = await bcrypt.compare(credentials.password, foundUser.password!);
        if (!isPasswordValid) throw new Error("Invalid password");

        return {
          id: foundUser._id.toString(),
          name: foundUser.name || foundUser.orgName, // orgName if organization
          email: foundUser.email,
          role: selectedRole,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
