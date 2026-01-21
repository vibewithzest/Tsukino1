// Authentication System - Session-based auth with Discord/Google OAuth
import { createClient } from '@libsql/client';

// Generate a unique user ID (for anonymous users)
export function generateUserId(): string {
    return 'user_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

// Get or create user ID from cookies/localStorage
export function getUserId(): string {
    if (typeof window === 'undefined') return '';

    let userId = localStorage.getItem('tsukino_user_id');
    if (!userId) {
        userId = generateUserId();
        localStorage.setItem('tsukino_user_id', userId);
    }
    return userId;
}

// Auth state interface
export interface AuthUser {
    id: string;
    username: string;
    email?: string;
    avatar?: string;
    provider?: 'discord' | 'google' | 'anonymous';
    isLoggedIn: boolean;
}

// Get current auth state
export function getAuthState(): AuthUser {
    if (typeof window === 'undefined') {
        return { id: '', username: 'Reader', isLoggedIn: false };
    }

    const userId = getUserId();
    const username = localStorage.getItem('tsukino_username') || 'Reader';
    const email = localStorage.getItem('tsukino_email') || undefined;
    const avatar = localStorage.getItem('tsukino_avatar') || undefined;
    const provider = (localStorage.getItem('tsukino_provider') as AuthUser['provider']) || 'anonymous';

    return {
        id: userId,
        username,
        email,
        avatar,
        provider,
        isLoggedIn: provider !== 'anonymous',
    };
}

// Save auth state after login
export function saveAuthState(user: Partial<AuthUser>): void {
    if (typeof window === 'undefined') return;

    if (user.id) localStorage.setItem('tsukino_user_id', user.id);
    if (user.username) localStorage.setItem('tsukino_username', user.username);
    if (user.email) localStorage.setItem('tsukino_email', user.email);
    if (user.avatar) localStorage.setItem('tsukino_avatar', user.avatar);
    if (user.provider) localStorage.setItem('tsukino_provider', user.provider);
}

// Logout
export function logout(): void {
    if (typeof window === 'undefined') return;

    // Keep the user ID but clear login state
    localStorage.removeItem('tsukino_email');
    localStorage.removeItem('tsukino_avatar');
    localStorage.setItem('tsukino_provider', 'anonymous');
    localStorage.setItem('tsukino_username', 'Reader');
}

// Discord OAuth URL generator
export function getDiscordAuthUrl(redirectUri: string): string {
    const clientId = import.meta.env.PUBLIC_DISCORD_CLIENT_ID;
    if (!clientId) return '#';

    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'identify email',
    });

    return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

// Google OAuth URL generator  
export function getGoogleAuthUrl(redirectUri: string): string {
    const clientId = import.meta.env.PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return '#';

    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}
