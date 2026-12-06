import { NextResponse } from "next/server";
import { getSession, isSessionRequest } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSessionRequest(request)) {
    return new NextResponse(null, { status: 403 });
  }

  const session = await getSession(true);
  if (!session) return new NextResponse(null, { status: 401 });

  return NextResponse.json({ remainingMs: session.remainingMs });
}
