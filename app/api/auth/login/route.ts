import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import { SESSION_MAX_AGE } from "@/lib/session-policy";
import {
  checkRateLimit,
  sanitizeString,
  signSessionToken,
} from "@/lib/security";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "잘못된 요청입니다." },
      { status: 400 },
    );
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: "잘못된 요청입니다." },
      { status: 400 },
    );
  }

  const requestBody = body as Record<string, unknown>;
  const username =
    sanitizeString(requestBody.username ?? requestBody.id, 20) ?? "";
  const password =
    typeof requestBody.password === "string" ? requestBody.password : "";

  if (!username || !password) {
    return NextResponse.json(
      { success: false, message: "아이디와 비밀번호를 입력해 주세요." },
      { status: 400 },
    );
  }
  if (
    !checkRateLimit(`login:user:${username.toLowerCase()}`, 10, 60_000) ||
    !checkRateLimit("login:global", 300, 60_000)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "로그인 시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 429 },
    );
  }

  try {
    let userId: string;
    let role: "user" | "admin";

    if (process.env.ADMIN_ID && username === process.env.ADMIN_ID) {
      if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
        return NextResponse.json(
          { success: false, message: "아이디 또는 비밀번호가 일치하지 않습니다." },
          { status: 401 },
        );
      }
      userId = "admin";
      role = "admin";
    } else {
      await connectToDatabase();
      const user = await User.findOne({ username });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return NextResponse.json(
          { success: false, message: "아이디 또는 비밀번호가 일치하지 않습니다." },
          { status: 401 },
        );
      }
      userId = String(user._id);
      role = "user";
    }

    const token = await signSessionToken({ userId, username, role });
    const res = NextResponse.json({
      success: true,
      message: "로그인 성공",
    });
    res.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  } catch (error) {
    console.error("로그인 처리 실패:", error);
    return NextResponse.json(
      { success: false, message: "로그인 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
