// MAL/AniList Sync Library
// Handles authentication and data sync with tracking services

export type TrackingService = 'mal' | 'anilist';

export interface TrackingEntry {
    id: string;
    title: string;
    status: 'reading' | 'completed' | 'on_hold' | 'dropped' | 'plan_to_read';
    score?: number;
    progress?: number;
}

// MAL API helpers
export const mal = {
    // OAuth URL for MAL
    getAuthUrl: (clientId: string, redirectUri: string) => {
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: clientId,
            redirect_uri: redirectUri,
            code_challenge: generateCodeChallenge(),
            code_challenge_method: 'plain',
        });
        return `https://myanimelist.net/v1/oauth2/authorize?${params}`;
    },

    // Update reading status on MAL
    updateStatus: async (accessToken: string, mangaId: string, status: string, progress?: number) => {
        const body = new URLSearchParams();
        body.append('status', status);
        if (progress !== undefined) {
            body.append('num_chapters_read', progress.toString());
        }

        const response = await fetch(`https://api.myanimelist.net/v2/manga/${mangaId}/my_list_status`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });

        return response.ok;
    },

    // Search manga on MAL
    search: async (accessToken: string, query: string) => {
        const response = await fetch(
            `https://api.myanimelist.net/v2/manga?q=${encodeURIComponent(query)}&limit=10`,
            {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            }
        );
        if (!response.ok) return [];
        const data = await response.json();
        return data.data || [];
    },
};

// AniList API helpers (GraphQL)
export const anilist = {
    // OAuth URL for AniList
    getAuthUrl: (clientId: string, redirectUri: string) => {
        const params = new URLSearchParams({
            client_id: clientId,
            redirect_uri: redirectUri,
            response_type: 'code',
        });
        return `https://anilist.co/api/v2/oauth/authorize?${params}`;
    },

    // GraphQL query helper
    query: async (accessToken: string, query: string, variables?: Record<string, any>) => {
        const response = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query, variables }),
        });
        if (!response.ok) return null;
        return response.json();
    },

    // Update reading status on AniList
    updateStatus: async (accessToken: string, mediaId: number, status: string, progress?: number) => {
        const mutation = `
            mutation ($mediaId: Int, $status: MediaListStatus, $progress: Int) {
                SaveMediaListEntry (mediaId: $mediaId, status: $status, progress: $progress) {
                    id
                    status
                    progress
                }
            }
        `;

        const statusMap: Record<string, string> = {
            reading: 'CURRENT',
            completed: 'COMPLETED',
            on_hold: 'PAUSED',
            dropped: 'DROPPED',
            plan_to_read: 'PLANNING',
        };

        const result = await anilist.query(accessToken, mutation, {
            mediaId,
            status: statusMap[status] || 'CURRENT',
            progress,
        });

        return !!result?.data?.SaveMediaListEntry;
    },

    // Search manga on AniList
    search: async (accessToken: string, query: string) => {
        const searchQuery = `
            query ($search: String) {
                Page(page: 1, perPage: 10) {
                    media(search: $search, type: MANGA) {
                        id
                        title { romaji english native }
                        coverImage { large }
                    }
                }
            }
        `;

        const result = await anilist.query(accessToken, searchQuery, { search: query });
        return result?.data?.Page?.media || [];
    },
};

// Simple code verifier for PKCE
function generateCodeChallenge(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let result = '';
    for (let i = 0; i < 128; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Status mapping between services
export const statusMap = {
    toMal: (status: string) => {
        const map: Record<string, string> = {
            reading: 'reading',
            completed: 'completed',
            on_hold: 'on_hold',
            dropped: 'dropped',
            plan: 'plan_to_read',
        };
        return map[status] || 'reading';
    },

    toAnilist: (status: string) => {
        const map: Record<string, string> = {
            reading: 'CURRENT',
            completed: 'COMPLETED',
            on_hold: 'PAUSED',
            dropped: 'DROPPED',
            plan: 'PLANNING',
        };
        return map[status] || 'CURRENT';
    },
};
