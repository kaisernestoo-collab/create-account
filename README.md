# Nexora UCP Registration

Starter project: Next.js website for Vercel + Discord verification bot for a persistent host (Pterodactyl/VPS) + MySQL.

## Flow
1. Player signs in with Discord OAuth2.
2. Player enters a UCP username.
3. Website creates a short-lived verification request in MySQL.
4. The bot polls MySQL and sends the code by Discord DM.
5. Player enters the code; the website creates the UCP account.

## Important integration note
This starter uses the example table `ucp_accounts` (username + Discord ID). It does **not** yet write into an existing SA-MP gamemode account table because that table's exact name and columns are unknown. Send your gamemode SQL/table structure and existing bot source so the registration adapter can be connected without damaging existing systems.

## 1. MySQL
Run `database/schema.sql` in phpMyAdmin. Use the same database for the web app and bot.

## 2. Discord application
In Discord Developer Portal:
- Create/select your application and add a Bot.
- Enable the bot's ability to send DMs (users may still need to allow DMs).
- OAuth2 redirect URL must be: `https://YOUR-VERCEL-DOMAIN/api/auth/callback`
- Add scopes `identify`.
- Copy the Client ID, Client Secret, and Bot Token.
- Invite the bot to your server with permission to send messages. No administrator permission is required.

## 3. Website (Vercel)
Deploy the `web` folder as the Vercel project root.
Set these Environment Variables in Vercel:

- `APP_URL` = `https://YOUR-VERCEL-DOMAIN`
- `DISCORD_CLIENT_ID`
- `DISCORD_CLIENT_SECRET`
- `DISCORD_REDIRECT_URI` = `https://YOUR-VERCEL-DOMAIN/api/auth/callback`
- `SESSION_SECRET` = long random secret (32+ characters)
- `DB_HOST`
- `DB_PORT` = `3306`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

Then redeploy.

## 4. Bot (Pterodactyl/VPS)
Upload the `bot` folder to a Node.js server. Set environment variables:
- `BOT_TOKEN`
- `DB_HOST`
- `DB_PORT` = `3306`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

Install and start:
```bash
npm install
npm start
```

The bot must be online continuously to deliver codes. Keep the bot's token and database credentials private.

## 5. Test
- Open the Vercel website and sign in with Discord.
- Enter a UCP username.
- Check the Discord account's DM from the bot.
- Enter the code before it expires (5 minutes).

## Production checklist
- Use HTTPS.
- Restrict MySQL remote access to your Vercel/bot infrastructure where possible.
- Use a strong `SESSION_SECRET`.
- Do not expose secrets in frontend code or GitHub.
- Existing UCP integration is pending the real gamemode schema. Do not assume `ucp_accounts` is your live server's account table.
