import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { connectToDatabase } from "@/lib/db";
import { SESSION_IDLE_MS, SESSION_MAX_AGE } from "@/lib/session-policy";
import AuthSession from "@/models/AuthSession";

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

export async function signSessionToken(user: SessionPayload): Promise<string> {
  const now = Date.now();
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE;
  const sessionId = randomUUID();
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(sessionId)
    .setIssuedAt(Math.floor(now / 1000))
    .setExpirationTime(expiresAt)
    .sign(getSecretKey());

  await connectToDatabase();
  await AuthSession.create({
    _id: sessionId,
    idleExpiresAt: new Date(Math.min(now + SESSION_IDLE_MS, expiresAt * 1000)),
    expiresAt: new Date(expiresAt * 1000),
  });
  return token;
}

async function readSessionToken() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;

  const key = getSecretKey();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      requiredClaims: ["exp", "jti"],
    });
    if (
      typeof payload.jti !== "string" ||
      typeof payload.userId !== "string" ||
      typeof payload.username !== "string" ||
      (payload.role !== "admin" && payload.role !== "user")
    ) return null;

    const user: SessionPayload = {
      userId: payload.userId,
      username: payload.username,
      role: payload.role,
    };
    return { id: payload.jti, user };
  } catch {
    return null;
  }
}

export async function getSession(recordActivity = false) {
  const token = await readSessionToken();
  if (!token) return null;

  await connectToDatabase();
  const activeSession = {
    _id: token.id,
    $expr: { $gt: ["$idleExpiresAt", "$$NOW"] },
  };
  // Only explicit activity extends a live session. Reads and polling never do.
  const session = recordActivity
    ? await AuthSession.findOneAndUpdate(
        activeSession,
        [{
          $set: {
            idleExpiresAt: {
              $min: ["$expiresAt", { $add: ["$$NOW", SESSION_IDLE_MS] }],
            },
          },
        }],
        { returnDocument: "after", updatePipeline: true },
      ).lean()
    : await AuthSession.findOne(activeSession).lean();
  if (!session) return null;

  const remainingMs = Math.min(
    session.idleExpiresAt.getTime(),
    session.expiresAt.getTime(),
  ) - Date.now();
  return remainingMs > 0 ? { user: token.user, remainingMs } : null;
}

export async function getCurrentUser(): Promise<SessionPayload | null> {
  return (await getSession())?.user ?? null;
}

export async function revokeSession() {
  const token = await readSessionToken();
  if (!token) return;

  await connectToDatabase();
  await AuthSession.deleteOne({ _id: token.id });
}

export function isSessionRequest(request: Request) {
  const site = request.headers.get("Sec-Fetch-Site");
  return request.headers.get("X-Session-Request") === "1" &&
    (site === null || site === "same-origin");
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
