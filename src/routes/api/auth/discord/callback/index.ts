// Discord OAuth Callback - Handles Discord login
import type { RequestHandler } from '@builder.io/qwik-city';
import { createUser } from '~/lib/db';

const DISCORD_CLIENT_ID = '1463583625940434965';
const DISCORD_CLIENT_SECRET = '6K2d3Q3DDoJzjYDw8sAMjxbTbqM9VhSa';
const REDIRECT_URI = 'http://localhost:5173/api/auth/discord/callback';

export const onGet: RequestHandler = async ({ query, redirect }) => {
    const code = query.get('code');
    const error = query.get('error');

    console.log('[Discord OAuth] Starting callback...');

    if (error || !code) {
        throw redirect(302, '/profile?error=' + (error || 'no_code'));
    }

    console.log('[Discord OAuth] Exchanging code for token...');

    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: DISCORD_CLIENT_ID,
            client_secret: DISCORD_CLIENT_SECRET,
            code,
            grant_type: 'authorization_code',
            redirect_uri: REDIRECT_URI,
        }),
    });

    if (!tokenRes.ok) {
        console.error('[Discord OAuth] Token failed:', await tokenRes.text());
        throw redirect(302, '/profile?error=token_failed');
    }

    const tokenData = await tokenRes.json();
    console.log('[Discord OAuth] Got access token');

    // Get user info
    const userRes = await fetch('https://discord.com/api/users/@me', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
        throw redirect(302, '/profile?error=user_failed');
    }

    const discordUser = await userRes.json();
    console.log('[Discord OAuth] Got user:', discordUser.username);

    // Create user in DB
    const userId = `discord_${discordUser.id}`;
    try {
        await createUser(userId, discordUser.username);
    } catch (e) {
        console.log('[Discord OAuth] DB error (ignored):', e);
    }

    const avatar = discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        : '';

    const params = new URLSearchParams({
        auth: 'success',
        id: userId,
        username: discordUser.username,
        provider: 'discord',
    });
    if (avatar) params.set('avatar', avatar);
    if (discordUser.email) params.set('email', discordUser.email);

    console.log('[Discord OAuth] Success! Redirecting...');
    throw redirect(302, `/profile?${params.toString()}`);
};
