import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/session";
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/?error=oauth", req.url));
  try {
    const body = new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID!, client_secret: process.env.DISCORD_CLIENT_SECRET!, grant_type: "authorization_code", code, redirect_uri: process.env.DISCORD_REDIRECT_URI! });
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", { method: "POST", headers: {"Content-Type":"application/x-www-form-urlencoded"}, body });
    if (!tokenRes.ok) throw new Error("OAuth token exchange failed");
    const token = await tokenRes.json() as { access_token: string };
    const userRes = await fetch("https://discord.com/api/users/@me", { headers: { Authorization: `Bearer ${token.access_token}` } });
    if (!userRes.ok) throw new Error("Discord profile request failed");
    const u = await userRes.json() as { id: string; username: string; avatar: string | null };
    await setSession({ id: u.id, username: u.username, avatar: u.avatar });
    return NextResponse.redirect(new URL("/", req.url));
  } catch { return NextResponse.redirect(new URL("/?error=oauth", req.url)); }
}
