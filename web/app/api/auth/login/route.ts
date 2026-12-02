import { NextResponse } from "next/server";
export async function GET() {
  const client = process.env.DISCORD_CLIENT_ID;
  const redirect = process.env.DISCORD_REDIRECT_URI;
  if (!client || !redirect) return NextResponse.json({ error: "Discord OAuth belum dikonfigurasi." }, { status: 500 });
  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", client); url.searchParams.set("redirect_uri", redirect);
  url.searchParams.set("response_type", "code"); url.searchParams.set("scope", "identify");
  return NextResponse.redirect(url);
}
