import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import { checkRateLimit, sanitizeString } from "@/lib/security";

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
  const username = sanitizeString(requestBody.username, 20);
  const password =
    typeof requestBody.password === "string" ? requestBody.password : "";

  if (
    !username ||
    username.length < 2 ||
    !/^[a-zA-Z0-9가-힣_]+$/.test(username)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "아이디는 2~20자의 한글/영문/숫자/_만 가능합니다.",
      },
      { status: 400 },
    );
  }
  if (password.length < 6 || password.length > 64) {
    return NextResponse.json(
      {
        success: false,
        message: "비밀번호는 6자 이상 64자 이하로 설정해 주세요.",
      },
      { status: 400 },
    );
  }
  if (process.env.ADMIN_ID && username === process.env.ADMIN_ID) {
    return NextResponse.json(
      { success: false, message: "사용할 수 없는 아이디입니다." },
      { status: 409 },
    );
  }
  if (
    !checkRateLimit(`register:user:${username.toLowerCase()}`, 5, 60_000) ||
    !checkRateLimit("register:global", 30, 60_000)
  ) {
    return NextResponse.json(
      { success: false, message: "잠시 후 다시 시도해 주세요." },
      { status: 429 },
    );
  }

  try {
    await connectToDatabase();
    const exists = await User.findOne({ username });
    if (exists) {
      return NextResponse.json(
        { success: false, message: "이미 사용 중인 아이디입니다." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ username, passwordHash, role: "user" });

    return NextResponse.json(
      { success: true, message: "회원가입이 완료되었습니다." },
      { status: 201 },
    );
  } catch (error) {
    console.error("회원가입 처리 실패:", error);
    return NextResponse.json(
      { success: false, message: "회원가입 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
