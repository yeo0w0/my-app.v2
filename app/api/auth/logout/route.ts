import { NextResponse } from "next/server";
import { isSessionRequest, revokeSession } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSessionRequest(request)) {
    return new NextResponse(null, { status: 403 });
  }

  await revokeSession();
  const res = NextResponse.json({ success: true });
  res.cookies.delete("auth_token");
  return res;
}
