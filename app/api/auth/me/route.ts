import { NextResponse } from "next/server";
import { getSession } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  return NextResponse.json(
    session ?? { user: null, remainingMs: 0 },
    { headers: { "Cache-Control": "no-store" } },
  );
}
