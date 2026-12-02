import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET || "");
export type SessionUser = { id: string; username: string; avatar: string | null };
export async function setSession(user: SessionUser) {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
  cookies().set("nexora_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60*60*24*7 });
}
export async function getSession(): Promise<SessionUser | null> {
  try {
    const token = cookies().get("nexora_session")?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, key());
    if (typeof payload.id !== "string" || typeof payload.username !== "string") return null;
    return { id: payload.id, username: payload.username, avatar: typeof payload.avatar === "string" ? payload.avatar : null };
  } catch { return null; }
}
