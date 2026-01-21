// Security Middleware - Rate limiting, input sanitization, CORS
import type { RequestHandler } from '@builder.io/qwik-city';

// Simple in-memory rate limiter (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT = {
    windowMs: 60000, // 1 minute
    maxRequests: 100, // 100 requests per minute
};

export function getRateLimitKey(ip: string, path: string): string {
    return `${ip}:${path}`;
}

export function checkRateLimit(ip: string, path: string): boolean {
    const key = getRateLimitKey(ip, path);
    const now = Date.now();
    const record = rateLimitMap.get(key);

    if (!record || now > record.resetTime) {
        rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT.windowMs });
        return true;
    }

    if (record.count >= RATE_LIMIT.maxRequests) {
        return false;
    }

    record.count++;
    return true;
}

// Sanitize HTML to prevent XSS
export function sanitizeHtml(input: string): string {
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

// Validate and sanitize user input
export function sanitizeUserInput(input: string, maxLength = 1000): string {
    if (typeof input !== 'string') return '';
    return input.trim().slice(0, maxLength);
}

// Validate manga/chapter IDs
export function isValidId(id: string): boolean {
    // Only allow alphanumeric, hyphens, and underscores
    return /^[a-zA-Z0-9_-]+$/.test(id);
}

// CORS headers for API routes
export const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Security middleware for API routes
export const onRequest: RequestHandler = async ({ request, headers, next, send, url }) => {
    // Handle preflight requests
    if (request.method === 'OPTIONS') {
        send(new Response(null, { status: 204, headers: corsHeaders }));
        return;
    }

    // Get client IP (for rate limiting)
    const ip = headers.get('x-forwarded-for')?.split(',')[0] ||
        headers.get('cf-connecting-ip') ||
        'unknown';

    // Rate limiting for API routes
    if (url.pathname.startsWith('/api/')) {
        if (!checkRateLimit(ip, url.pathname)) {
            send(new Response(JSON.stringify({ error: 'Too many requests' }), {
                status: 429,
                headers: { 'Content-Type': 'application/json', ...corsHeaders },
            }));
            return;
        }
    }

    // Add security headers
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('X-XSS-Protection', '1; mode=block');

    await next();
};
