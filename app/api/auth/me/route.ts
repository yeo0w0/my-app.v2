import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
