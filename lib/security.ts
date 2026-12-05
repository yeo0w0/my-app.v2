import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

function getSecretKey(): Uint8Array {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET environment variable must be configured.");
  }
  return new TextEncoder().encode(jwtSecret);
}

export interface SessionPayload {
  userId: string;
  username: string;
  role: "user" | "admin";
}

export async function signSessionToken(
  payload: SessionPayload,
): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(getSecretKey());
}

export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return null;

  const secretKey = getSecretKey();
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return {
      userId: String(payload.userId),
      username: String(payload.username),
      role: payload.role === "admin" ? "admin" : "user",
    };
  } catch {
    return null;
  }
}

// 간단한 메모리 기반 Rate Limiter (브루트포스 및 댓글 도배 방지)
const rateMap = new Map<string, { count: number; resetAt: number }>();
const maxRateLimitEntries = 10_000;

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);

  if (entry && now <= entry.resetAt) {
    if (entry.count >= limit) return false;
    entry.count += 1;
    return true;
  }

  if (rateMap.size >= maxRateLimitEntries) {
    for (const [entryKey, value] of rateMap) {
      if (now > value.resetAt) rateMap.delete(entryKey);
    }
    if (rateMap.size >= maxRateLimitEntries) return false;
  }

  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  return false;
}

// NoSQL Injection 및 위험 HTML 문자 방어
export function sanitizeString(input: unknown, maxLen: number): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed.replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"));
}
