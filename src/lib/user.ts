// User System - LocalStorage-based user data and reading progress
// Stores: reading history, bookmarks, preferences

export interface ReadingProgress {
    mangaId: string;
    mangaTitle: string;
    mangaCover: string;
    chapterId: string;
    chapterTitle: string;
    progress: number; // 0-100 percentage
    lastRead: number; // timestamp
}

export interface Bookmark {
    mangaId: string;
    mangaTitle: string;
    mangaCover: string;
    addedAt: number;
}

export interface UserPreferences {
    theme: string;
    readingDirection: 'ltr' | 'rtl' | 'vertical';
    pageFit: 'width' | 'height' | 'original';
    backgroundColor: string;
    showNsfw: boolean;
    autoNextChapter: boolean;
    imageQuality: 'low' | 'medium' | 'high' | 'original';
}

export interface UserData {
    id: string;
    username: string;
    avatar?: string;
    createdAt: number;
    preferences: UserPreferences;
    history: ReadingProgress[];
    bookmarks: Bookmark[];
}

const STORAGE_KEY = 'tsukino_user_data';

// Default preferences
const defaultPreferences: UserPreferences = {
    theme: 'default',
    readingDirection: 'ltr',
    pageFit: 'width',
    backgroundColor: '#0d0d0d',
    showNsfw: false,
    autoNextChapter: true,
    imageQuality: 'high',
};

// Get current user data
export function getUserData(): UserData {
    if (typeof window === 'undefined') {
        return createDefaultUser();
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch {
            return createDefaultUser();
        }
    }

    const newUser = createDefaultUser();
    saveUserData(newUser);
    return newUser;
}

// Create default user
function createDefaultUser(): UserData {
    return {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        username: 'Reader',
        createdAt: Date.now(),
        preferences: { ...defaultPreferences },
        history: [],
        bookmarks: [],
    };
}

// Save user data
export function saveUserData(data: UserData): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Update preferences
export function updatePreferences(prefs: Partial<UserPreferences>): void {
    const user = getUserData();
    user.preferences = { ...user.preferences, ...prefs };
    saveUserData(user);
}

// Update username
export function updateUsername(username: string): void {
    const user = getUserData();
    user.username = username;
    saveUserData(user);
}

// Add to reading history
export function addToHistory(progress: Omit<ReadingProgress, 'lastRead'>): void {
    const user = getUserData();

    // Remove existing entry for same manga
    user.history = user.history.filter(h => h.mangaId !== progress.mangaId);

    // Add new entry at the beginning
    user.history.unshift({
        ...progress,
        lastRead: Date.now(),
    });

    // Keep only last 100 items
    user.history = user.history.slice(0, 100);

    saveUserData(user);
}

// Get reading history
export function getHistory(): ReadingProgress[] {
    return getUserData().history;
}

// Clear history
export function clearHistory(): void {
    const user = getUserData();
    user.history = [];
    saveUserData(user);
}

// Add bookmark
export function addBookmark(manga: { mangaId: string; mangaTitle: string; mangaCover: string }): void {
    const user = getUserData();

    // Check if already bookmarked
    if (user.bookmarks.some(b => b.mangaId === manga.mangaId)) return;

    user.bookmarks.unshift({
        ...manga,
        addedAt: Date.now(),
    });

    saveUserData(user);
}

// Remove bookmark
export function removeBookmark(mangaId: string): void {
    const user = getUserData();
    user.bookmarks = user.bookmarks.filter(b => b.mangaId !== mangaId);
    saveUserData(user);
}

// Check if bookmarked
export function isBookmarked(mangaId: string): boolean {
    return getUserData().bookmarks.some(b => b.mangaId === mangaId);
}

// Get bookmarks
export function getBookmarks(): Bookmark[] {
    return getUserData().bookmarks;
}

// Get reading progress for a specific manga
export function getReadingProgress(mangaId: string): ReadingProgress | undefined {
    return getUserData().history.find(h => h.mangaId === mangaId);
}

// Get preferences
export function getPreferences(): UserPreferences {
    return getUserData().preferences;
}
