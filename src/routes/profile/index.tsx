// Profile Page - User data from Turso database with auth
import { component$, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { Link, routeLoader$ } from '@builder.io/qwik-city';
import { IconUser, IconClock, IconBookmark, IconTrash, IconEdit } from '~/components/Icons';
import { getAuthState, saveAuthState, logout } from '~/lib/auth';

// Types for history and bookmarks from Turso
interface HistoryItem {
    manga_id: string;
    manga_title: string;
    manga_cover: string;
    chapter_id: string;
    chapter_title: string;
    progress: number;
    last_read: number;
}

interface BookmarkItem {
    manga_id: string;
    manga_title: string;
    manga_cover: string;
    added_at: number;
}

export default component$(() => {
    const userId = useSignal('');
    const username = useSignal('Reader');
    const avatar = useSignal<string | null>(null);
    const isLoggedIn = useSignal(false);
    const history = useSignal<HistoryItem[]>([]);
    const bookmarks = useSignal<BookmarkItem[]>([]);
    const activeTab = useSignal<'history' | 'bookmarks' | 'settings' | 'account'>('history');
    const isEditing = useSignal(false);
    const editName = useSignal('');
    const isLoading = useSignal(true);

    // Load user data and handle OAuth callback
    useVisibleTask$(async () => {
        // Check for OAuth callback params
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('auth') === 'success') {
            // Save auth data from OAuth callback
            const authData = {
                id: urlParams.get('id') || '',
                username: urlParams.get('username') || 'Reader',
                avatar: urlParams.get('avatar') || undefined,
                email: urlParams.get('email') || undefined,
                provider: urlParams.get('provider') as 'discord' | 'google' | 'anonymous' || 'anonymous',
            };
            saveAuthState(authData);
            // Clean URL
            window.history.replaceState({}, '', '/profile');
        }

        const auth = getAuthState();
        userId.value = auth.id;
        username.value = auth.username;
        avatar.value = auth.avatar || null;
        isLoggedIn.value = auth.isLoggedIn;

        if (auth.id) {
            try {
                // Fetch history from API
                const historyRes = await fetch(`/api/user/${auth.id}/history`);
                if (historyRes.ok) {
                    history.value = await historyRes.json();
                }

                // Fetch bookmarks from API
                const bookmarksRes = await fetch(`/api/user/${auth.id}/bookmarks`);
                if (bookmarksRes.ok) {
                    bookmarks.value = await bookmarksRes.json();
                }
            } catch (error) {
                console.error('Failed to load user data:', error);
            }
        }
        isLoading.value = false;
    });

    const saveUsername = $(async () => {
        if (editName.value.trim() && userId.value) {
            try {
                await fetch(`/api/user/${userId.value}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: editName.value.trim() }),
                });
                saveAuthState({ username: editName.value.trim() });
                username.value = editName.value.trim();
            } catch (error) {
                console.error('Failed to update username:', error);
            }
        }
        isEditing.value = false;
    });

    const handleClearHistory = $(async () => {
        if (confirm('Clear all reading history?') && userId.value) {
            try {
                await fetch(`/api/user/${userId.value}/history`, { method: 'DELETE' });
                history.value = [];
            } catch (error) {
                console.error('Failed to clear history:', error);
            }
        }
    });

    const handleRemoveBookmark = $(async (mangaId: string) => {
        if (userId.value) {
            try {
                await fetch(`/api/user/${userId.value}/bookmarks/${mangaId}`, { method: 'DELETE' });
                bookmarks.value = bookmarks.value.filter(b => b.manga_id !== mangaId);
            } catch (error) {
                console.error('Failed to remove bookmark:', error);
            }
        }
    });

    const handleLogout = $(() => {
        logout();
        isLoggedIn.value = false;
        username.value = 'Reader';
        avatar.value = null;
    });

    const timeAgo = (timestamp: number) => {
        const seconds = Math.floor((Date.now() / 1000) - timestamp);
        if (seconds < 60) return 'just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    if (isLoading.value) {
        return (
            <div class="container-page py-8 text-center">
                <div class="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto"></div>
                <p class="text-text-muted mt-4">Loading profile...</p>
            </div>
        );
    }

    return (
        <div class="container-page py-6">
            {/* Profile Header */}
            <div class="flex items-center gap-4 mb-8">
                <div class="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                    {avatar.value ? (
                        <img src={avatar.value} alt={username.value} class="w-full h-full object-cover" />
                    ) : (
                        <IconUser class="w-10 h-10 text-accent" />
                    )}
                </div>
                <div class="flex-1">
                    {isEditing.value ? (
                        <div class="flex items-center gap-2 flex-wrap">
                            <input
                                type="text"
                                class="px-3 py-2 bg-bg-elevated border border-border rounded-lg text-text"
                                value={editName.value}
                                onInput$={(e) => editName.value = (e.target as HTMLInputElement).value}
                                onKeyDown$={(e) => e.key === 'Enter' && saveUsername()}
                            />
                            <button class="btn-primary px-4 py-2" onClick$={saveUsername}>Save</button>
                            <button class="btn-ghost px-4 py-2" onClick$={() => isEditing.value = false}>Cancel</button>
                        </div>
                    ) : (
                        <div class="flex items-center gap-2">
                            <h1 class="text-2xl font-bold text-text">{username.value}</h1>
                            <button
                                class="p-1 text-text-muted hover:text-accent"
                                onClick$={() => { editName.value = username.value; isEditing.value = true; }}
                            >
                                <IconEdit class="w-4 h-4" />
                            </button>
                            {isLoggedIn.value && (
                                <span class="ml-2 px-2 py-0.5 text-xs bg-accent/20 text-accent rounded-full">
                                    Logged In
                                </span>
                            )}
                        </div>
                    )}
                    <p class="text-text-muted text-sm">
                        {history.value.length} manga read • {bookmarks.value.length} bookmarks
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div class="flex gap-1 mb-6 border-b border-border overflow-x-auto">
                {(['history', 'bookmarks', 'settings', 'account'] as const).map(tab => (
                    <button
                        key={tab}
                        class={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab.value === tab
                            ? 'border-accent text-accent'
                            : 'border-transparent text-text-muted hover:text-text'
                            }`}
                        onClick$={() => activeTab.value = tab}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* History Tab */}
            {activeTab.value === 'history' && (
                <div class="space-y-4">
                    <div class="flex items-center justify-between">
                        <h2 class="text-lg font-semibold text-text flex items-center gap-2">
                            <IconClock class="w-5 h-5 text-accent" />
                            Reading History
                        </h2>
                        {history.value.length > 0 && (
                            <button class="text-sm text-red-400 hover:text-red-300" onClick$={handleClearHistory}>
                                Clear All
                            </button>
                        )}
                    </div>

                    {history.value.length === 0 ? (
                        <p class="text-center py-8 text-text-muted">No reading history yet. Start reading some manga!</p>
                    ) : (
                        <div class="grid gap-3">
                            {history.value.map(item => (
                                <Link
                                    key={item.manga_id}
                                    href={`/manga/${item.manga_id}/read/${item.chapter_id}`}
                                    class="flex gap-4 p-4 card card-hover"
                                >
                                    {item.manga_cover ? (
                                        <img
                                            src={`/api/proxy?url=${encodeURIComponent(item.manga_cover)}`}
                                            alt={item.manga_title}
                                            class="w-16 h-24 object-cover rounded-lg"
                                        />
                                    ) : (
                                        <div class="w-16 h-24 bg-bg-elevated rounded-lg flex items-center justify-center">
                                            <span class="text-xs text-text-muted">No Cover</span>
                                        </div>
                                    )}
                                    <div class="flex-1 min-w-0">
                                        <h3 class="font-medium text-text truncate">{item.manga_title}</h3>
                                        <p class="text-sm text-text-muted">{item.chapter_title}</p>
                                        <div class="flex items-center gap-4 mt-2 text-xs text-text-muted">
                                            <span>{timeAgo(item.last_read)}</span>
                                            <span>{item.progress}% complete</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Bookmarks Tab */}
            {activeTab.value === 'bookmarks' && (
                <div class="space-y-4">
                    <h2 class="text-lg font-semibold text-text flex items-center gap-2">
                        <IconBookmark class="w-5 h-5 text-accent" />
                        Bookmarks
                    </h2>

                    {bookmarks.value.length === 0 ? (
                        <p class="text-center py-8 text-text-muted">No bookmarks yet. Click the bookmark icon on any manga to save it!</p>
                    ) : (
                        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {bookmarks.value.map(item => (
                                <div key={item.manga_id} class="relative group">
                                    <Link href={`/manga/${item.manga_id}`} class="block">
                                        {item.manga_cover ? (
                                            <img
                                                src={`/api/proxy?url=${encodeURIComponent(item.manga_cover)}`}
                                                alt={item.manga_title}
                                                class="w-full aspect-[2/3] object-cover rounded-lg"
                                            />
                                        ) : (
                                            <div class="w-full aspect-[2/3] bg-bg-elevated rounded-lg flex items-center justify-center">
                                                <span class="text-xs text-text-muted">No Cover</span>
                                            </div>
                                        )}
                                        <h3 class="mt-2 text-sm font-medium text-text line-clamp-2">
                                            {item.manga_title}
                                        </h3>
                                    </Link>
                                    <button
                                        class="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick$={() => handleRemoveBookmark(item.manga_id)}
                                    >
                                        <IconTrash class="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Settings Tab */}
            {activeTab.value === 'settings' && (
                <div class="space-y-6">
                    <h2 class="text-lg font-semibold text-text">Settings</h2>

                    <div class="space-y-4">
                        <div class="p-4 bg-bg-elevated rounded-lg">
                            <h3 class="font-medium text-text mb-2">Theme</h3>
                            <p class="text-sm text-text-muted">
                                Use the theme switcher in the header to change themes.
                            </p>
                        </div>

                        <div class="p-4 bg-bg-elevated rounded-lg">
                            <h3 class="font-medium text-text mb-2">Reading Preferences</h3>
                            <p class="text-sm text-text-muted">
                                Reading settings are available in the chapter reader.
                            </p>
                        </div>

                        <div class="p-4 bg-bg-elevated rounded-lg">
                            <h3 class="font-medium text-text mb-2">Data Sync</h3>
                            <p class="text-sm text-text-muted">
                                Your reading history and bookmarks are synced to the cloud.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Account Tab */}
            {activeTab.value === 'account' && (
                <div class="space-y-6">
                    <h2 class="text-lg font-semibold text-text">Account</h2>

                    {isLoggedIn.value ? (
                        <div class="space-y-4">
                            <div class="p-4 bg-bg-elevated rounded-lg">
                                <p class="text-text">You are logged in as <strong>{username.value}</strong></p>
                            </div>
                            <button
                                class="px-6 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors"
                                onClick$={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div class="space-y-4">
                            <p class="text-text-muted">
                                Login to sync your reading progress and bookmarks across devices.
                            </p>

                            {/* Login Options */}
                            <div class="grid gap-3">
                                <a
                                    href="https://discord.com/api/oauth2/authorize?client_id=1463583625940434965&redirect_uri=http%3A%2F%2Flocalhost%3A5173%2Fapi%2Fauth%2Fdiscord%2Fcallback&response_type=code&scope=identify%20email"
                                    class="flex items-center justify-center gap-3 px-6 py-3 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-lg transition-colors"
                                >
                                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                                    </svg>
                                    Continue with Discord
                                </a>

                                <a
                                    href="https://accounts.google.com/o/oauth2/v2/auth?client_id=252036064590-gh9mqe7g03orv1aaun6akasq362pakd5.apps.googleusercontent.com&redirect_uri=http%3A%2F%2Flocalhost%3A5173%2Fapi%2Fauth%2Fgoogle%2Fcallback&response_type=code&scope=openid%20email%20profile"
                                    class="flex items-center justify-center gap-3 px-6 py-3 bg-white hover:bg-gray-100 text-gray-800 rounded-lg transition-colors"
                                >
                                    <svg class="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Continue with Google
                                </a>
                            </div>

                            <p class="text-xs text-text-muted text-center mt-4">
                                Currently using anonymous account. Your data is saved locally and in the cloud.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});
