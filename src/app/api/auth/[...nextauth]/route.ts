import NextAuth from "next-auth";
import { authOptions } from "@/lib/authOptions";

const handler = NextAuth(authOptions);

export async function GET(req: any, res: any) {
  console.log("NextAuth GET request to:", req.url);
  return await handler(req, res);
}

export async function POST(req: any, res: any) {
  return await handler(req, res);
}
