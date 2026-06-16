import jwt from "jsonwebtoken";
import { cookies, headers } from "next/headers";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-123456";
const ACCESS_TOKEN_EXPIRY = "1h"; // Short-lived
const REFRESH_TOKEN_EXPIRY = "7d"; // Long-lived

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function signAccessToken(payload: JWTPayload): string {
  return jwt.sign(
    { userId: payload.userId, email: payload.email, role: payload.role },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
}

export function signRefreshToken(payload: JWTPayload): string {
  return jwt.sign(
    { userId: payload.userId, email: payload.email, role: payload.role },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

// Cookie Helpers
export async function setAuthCookies(payload: JWTPayload) {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const cookieStore = await cookies();

  // Access Token (HttpOnly, Secure, SameSite=Strict, 1 hour)
  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60, // 1 hour in seconds
    path: "/",
  });

  // Refresh Token (HttpOnly, Secure, SameSite=Strict, 7 days)
  cookieStore.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    path: "/",
  });
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
}

export async function getAuthenticatedUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) {
    // If access token is expired/missing, check for refresh token
    const refresh = cookieStore.get("refreshToken")?.value;
    if (!refresh) return null;
    
    const payload = verifyToken(refresh);
    if (!payload) return null;
    
    // Auto-refresh access token by setting new cookies
    await setAuthCookies(payload);
    return payload;
  }
  
  return verifyToken(token);
}

// CSRF Protection Utility (Checks Origin/Referer against Host on state-changing operations)
export async function verifyCSRF(): Promise<boolean> {
  const headersList = await headers();
  const origin = headersList.get("origin");
  const host = headersList.get("host");

  if (!origin) {
    const referer = headersList.get("referer");
    if (!referer) return true; // Accept direct API client calls (Postman, curl)
    
    try {
      const refererUrl = new URL(referer);
      return refererUrl.host === host;
    } catch {
      return false;
    }
  }

  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}

// Simple In-Memory Rate Limiter (Default: 5 requests per 15 minutes for auth routes)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  ip: string,
  limit: number = 5,
  windowMs: number = 15 * 60 * 1000
): { remaining: number; success: boolean; reset: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    const resetTime = now + windowMs;
    rateLimitMap.set(ip, { count: 1, resetTime });
    return { remaining: limit - 1, success: true, reset: resetTime };
  }

  if (record.count >= limit) {
    return { remaining: 0, success: false, reset: record.resetTime };
  }

  record.count += 1;
  return { remaining: limit - record.count, success: true, reset: record.resetTime };
}
