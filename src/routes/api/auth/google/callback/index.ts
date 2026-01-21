// Google OAuth Callback - Handles Google login
import type { RequestHandler } from '@builder.io/qwik-city';
import { createUser } from '~/lib/db';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || import.meta.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || import.meta.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:5173/api/auth/google/callback';

export const onGet: RequestHandler = async ({ query, redirect }) => {
    const code = query.get('code');
    const error = query.get('error');

    console.log('[Google OAuth] Starting callback...');

    // Handle user cancellation or missing code
    if (error || !code) {
        throw redirect(302, '/profile?error=' + (error || 'no_code'));
    }

    // Exchange code for token
    console.log('[Google OAuth] Exchanging code for token...');

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
            code,
            grant_type: 'authorization_code',
            redirect_uri: REDIRECT_URI,
        }),
    });

    if (!tokenRes.ok) {
        console.error('[Google OAuth] Token failed:', await tokenRes.text());
        throw redirect(302, '/profile?error=token_failed');
    }

    const tokenData = await tokenRes.json();
    console.log('[Google OAuth] Got access token');

    // Get user info
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
        console.error('[Google OAuth] User info failed');
        throw redirect(302, '/profile?error=user_failed');
    }

    const googleUser = await userRes.json();
    console.log('[Google OAuth] Got user:', googleUser.email);

    // Create user in DB (ignore errors)
    const userId = `google_${googleUser.id}`;
    try {
        await createUser(userId, googleUser.name || googleUser.email);
    } catch (e) {
        console.log('[Google OAuth] DB error (ignored):', e);
    }

    // Build success URL
    const params = new URLSearchParams({
        auth: 'success',
        id: userId,
        username: googleUser.name || googleUser.email || 'Reader',
        provider: 'google',
    });
    if (googleUser.picture) params.set('avatar', googleUser.picture);
    if (googleUser.email) params.set('email', googleUser.email);

    console.log('[Google OAuth] Success! Redirecting...');

    // Redirect to profile with auth data
    throw redirect(302, `/profile?${params.toString()}`);
};
