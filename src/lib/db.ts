// Turso Database Client - SQLite edge database
// Fast, lightweight database for user data, comments, reading history

import { createClient, type Client } from '@libsql/client';

// Create Turso client (uses env variables)
let db: Client | null = null;

export function getDb(): Client {
    if (!db) {
        const url = process.env.TURSO_DATABASE_URL || import.meta.env.TURSO_DATABASE_URL;
        const authToken = process.env.TURSO_AUTH_TOKEN || import.meta.env.TURSO_AUTH_TOKEN;

        if (!url) {
            throw new Error('TURSO_DATABASE_URL environment variable is not set');
        }

        db = createClient({
            url,
            authToken,
        });
    }
    return db;
}

// ========== Schema Initialization ==========
export async function initializeDatabase() {
    const db = getDb();

    // Users table
    await db.execute(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL DEFAULT 'Reader',
            email TEXT UNIQUE,
            avatar TEXT,
            auth_provider TEXT,
            created_at INTEGER DEFAULT (strftime('%s', 'now')),
            updated_at INTEGER DEFAULT (strftime('%s', 'now'))
        )
    `);

    // User preferences
    await db.execute(`
        CREATE TABLE IF NOT EXISTS user_preferences (
            user_id TEXT PRIMARY KEY,
            theme TEXT DEFAULT 'default',
            reading_direction TEXT DEFAULT 'ltr',
            page_fit TEXT DEFAULT 'width',
            background_color TEXT DEFAULT '#0d0d0d',
            show_nsfw INTEGER DEFAULT 0,
            auto_next_chapter INTEGER DEFAULT 1,
            image_quality TEXT DEFAULT 'high',
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // Reading history
    await db.execute(`
        CREATE TABLE IF NOT EXISTS reading_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            manga_id TEXT NOT NULL,
            manga_title TEXT NOT NULL,
            manga_cover TEXT,
            chapter_id TEXT NOT NULL,
            chapter_title TEXT NOT NULL,
            progress INTEGER DEFAULT 0,
            last_read INTEGER DEFAULT (strftime('%s', 'now')),
            UNIQUE(user_id, manga_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // Bookmarks
    await db.execute(`
        CREATE TABLE IF NOT EXISTS bookmarks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            manga_id TEXT NOT NULL,
            manga_title TEXT NOT NULL,
            manga_cover TEXT,
            added_at INTEGER DEFAULT (strftime('%s', 'now')),
            UNIQUE(user_id, manga_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // Comments
    await db.execute(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            manga_id TEXT NOT NULL,
            chapter_id TEXT,
            user_id TEXT NOT NULL,
            username TEXT NOT NULL,
            content TEXT NOT NULL,
            likes INTEGER DEFAULT 0,
            dislikes INTEGER DEFAULT 0,
            parent_id INTEGER,
            created_at INTEGER DEFAULT (strftime('%s', 'now')),
            updated_at INTEGER DEFAULT (strftime('%s', 'now')),
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (parent_id) REFERENCES comments(id)
        )
    `);

    // Create indexes for performance
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_history_user ON reading_history(user_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_comments_manga ON comments(manga_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_comments_chapter ON comments(chapter_id)`);

    // Reading Lists (Plan to Read, Reading, Completed, Dropped)
    await db.execute(`
        CREATE TABLE IF NOT EXISTS reading_lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            manga_id TEXT NOT NULL,
            manga_title TEXT NOT NULL,
            manga_cover TEXT,
            list_type TEXT NOT NULL DEFAULT 'plan',
            rating INTEGER,
            review TEXT,
            chapters_read INTEGER DEFAULT 0,
            added_at INTEGER DEFAULT (strftime('%s', 'now')),
            updated_at INTEGER DEFAULT (strftime('%s', 'now')),
            UNIQUE(user_id, manga_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // User Follows
    await db.execute(`
        CREATE TABLE IF NOT EXISTS user_follows (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            follower_id TEXT NOT NULL,
            following_id TEXT NOT NULL,
            created_at INTEGER DEFAULT (strftime('%s', 'now')),
            UNIQUE(follower_id, following_id),
            FOREIGN KEY (follower_id) REFERENCES users(id),
            FOREIGN KEY (following_id) REFERENCES users(id)
        )
    `);

    // Notifications
    await db.execute(`
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            type TEXT NOT NULL,
            manga_id TEXT,
            chapter_id TEXT,
            message TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at INTEGER DEFAULT (strftime('%s', 'now')),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // Reviews
    await db.execute(`
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            manga_id TEXT NOT NULL,
            rating INTEGER NOT NULL,
            content TEXT,
            likes INTEGER DEFAULT 0,
            created_at INTEGER DEFAULT (strftime('%s', 'now')),
            updated_at INTEGER DEFAULT (strftime('%s', 'now')),
            UNIQUE(user_id, manga_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // Additional indexes
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_reading_lists_user ON reading_lists(user_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_reviews_manga ON reviews(manga_id)`);

    console.log('✅ Turso database initialized');
}

// ========== User Functions ==========
export async function getUser(userId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT * FROM users WHERE id = ?',
        args: [userId]
    });
    return result.rows[0] || null;
}

export async function createUser(userId: string, username?: string) {
    const db = getDb();
    await db.execute({
        sql: 'INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)',
        args: [userId, username || 'Reader']
    });
    // Also create default preferences
    await db.execute({
        sql: 'INSERT OR IGNORE INTO user_preferences (user_id) VALUES (?)',
        args: [userId]
    });
    return getUser(userId);
}

export async function updateUsername(userId: string, username: string) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE users SET username = ?, updated_at = strftime("%s", "now") WHERE id = ?',
        args: [username, userId]
    });
}

// ========== Preferences Functions ==========
export async function getPreferences(userId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT * FROM user_preferences WHERE user_id = ?',
        args: [userId]
    });
    return result.rows[0] || null;
}

export async function updatePreferences(userId: string, prefs: Record<string, any>) {
    const db = getDb();
    const fields = Object.keys(prefs).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(prefs), userId];
    await db.execute({
        sql: `UPDATE user_preferences SET ${fields} WHERE user_id = ?`,
        args: values
    });
}

// ========== Reading History Functions ==========
export async function addToHistory(userId: string, data: {
    mangaId: string;
    mangaTitle: string;
    mangaCover: string;
    chapterId: string;
    chapterTitle: string;
    progress?: number;
}) {
    const db = getDb();
    await db.execute({
        sql: `INSERT OR REPLACE INTO reading_history 
              (user_id, manga_id, manga_title, manga_cover, chapter_id, chapter_title, progress, last_read)
              VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%s', 'now'))`,
        args: [userId, data.mangaId, data.mangaTitle, data.mangaCover, data.chapterId, data.chapterTitle, data.progress || 0]
    });
}

export async function getHistory(userId: string, limit = 50) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT * FROM reading_history WHERE user_id = ? ORDER BY last_read DESC LIMIT ?',
        args: [userId, limit]
    });
    return result.rows;
}

export async function clearHistory(userId: string) {
    const db = getDb();
    await db.execute({
        sql: 'DELETE FROM reading_history WHERE user_id = ?',
        args: [userId]
    });
}

// ========== Bookmark Functions ==========
export async function addBookmark(userId: string, data: {
    mangaId: string;
    mangaTitle: string;
    mangaCover: string;
}) {
    const db = getDb();
    await db.execute({
        sql: `INSERT OR IGNORE INTO bookmarks (user_id, manga_id, manga_title, manga_cover)
              VALUES (?, ?, ?, ?)`,
        args: [userId, data.mangaId, data.mangaTitle, data.mangaCover]
    });
}

export async function removeBookmark(userId: string, mangaId: string) {
    const db = getDb();
    await db.execute({
        sql: 'DELETE FROM bookmarks WHERE user_id = ? AND manga_id = ?',
        args: [userId, mangaId]
    });
}

export async function getBookmarks(userId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT * FROM bookmarks WHERE user_id = ? ORDER BY added_at DESC',
        args: [userId]
    });
    return result.rows;
}

export async function isBookmarked(userId: string, mangaId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT 1 FROM bookmarks WHERE user_id = ? AND manga_id = ?',
        args: [userId, mangaId]
    });
    return result.rows.length > 0;
}

// ========== Comment Functions ==========
export async function addComment(data: {
    mangaId: string;
    chapterId?: string;
    userId: string;
    username: string;
    content: string;
    parentId?: number;
}) {
    const db = getDb();
    const result = await db.execute({
        sql: `INSERT INTO comments (manga_id, chapter_id, user_id, username, content, parent_id)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [data.mangaId, data.chapterId || null, data.userId, data.username, data.content, data.parentId || null]
    });
    return result.lastInsertRowid;
}

export async function getComments(mangaId: string, chapterId?: string, limit = 50, offset = 0) {
    const db = getDb();
    const sql = chapterId
        ? 'SELECT * FROM comments WHERE manga_id = ? AND chapter_id = ? ORDER BY likes DESC, created_at DESC LIMIT ? OFFSET ?'
        : 'SELECT * FROM comments WHERE manga_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const args = chapterId ? [mangaId, chapterId, limit, offset] : [mangaId, limit, offset];
    const result = await db.execute({ sql, args });
    return result.rows;
}

export async function likeComment(commentId: number) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE comments SET likes = likes + 1 WHERE id = ?',
        args: [commentId]
    });
}

export async function dislikeComment(commentId: number) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE comments SET dislikes = dislikes + 1 WHERE id = ?',
        args: [commentId]
    });
}

export async function deleteComment(commentId: number, userId: string) {
    const db = getDb();
    await db.execute({
        sql: 'DELETE FROM comments WHERE id = ? AND user_id = ?',
        args: [commentId, userId]
    });
}

export async function updateComment(commentId: number, userId: string, content: string) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE comments SET content = ?, updated_at = strftime("%s", "now") WHERE id = ? AND user_id = ?',
        args: [content, commentId, userId]
    });
}

// ========== Reading List Functions ==========
export type ListType = 'plan' | 'reading' | 'completed' | 'dropped';

export async function addToList(userId: string, data: {
    mangaId: string;
    mangaTitle: string;
    mangaCover: string;
    listType: ListType;
}) {
    const db = getDb();
    await db.execute({
        sql: `INSERT OR REPLACE INTO reading_lists 
              (user_id, manga_id, manga_title, manga_cover, list_type, updated_at)
              VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'))`,
        args: [userId, data.mangaId, data.mangaTitle, data.mangaCover, data.listType]
    });
}

export async function updateListStatus(userId: string, mangaId: string, listType: ListType) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE reading_lists SET list_type = ?, updated_at = strftime("%s", "now") WHERE user_id = ? AND manga_id = ?',
        args: [listType, userId, mangaId]
    });
}

export async function getReadingList(userId: string, listType?: ListType) {
    const db = getDb();
    const sql = listType
        ? 'SELECT * FROM reading_lists WHERE user_id = ? AND list_type = ? ORDER BY updated_at DESC'
        : 'SELECT * FROM reading_lists WHERE user_id = ? ORDER BY updated_at DESC';
    const args = listType ? [userId, listType] : [userId];
    const result = await db.execute({ sql, args });
    return result.rows;
}

export async function removeFromList(userId: string, mangaId: string) {
    const db = getDb();
    await db.execute({
        sql: 'DELETE FROM reading_lists WHERE user_id = ? AND manga_id = ?',
        args: [userId, mangaId]
    });
}

export async function getListStatus(userId: string, mangaId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT list_type FROM reading_lists WHERE user_id = ? AND manga_id = ?',
        args: [userId, mangaId]
    });
    return result.rows[0]?.list_type || null;
}

// ========== Review Functions ==========
export async function addReview(userId: string, mangaId: string, rating: number, content?: string) {
    const db = getDb();
    await db.execute({
        sql: `INSERT OR REPLACE INTO reviews (user_id, manga_id, rating, content, updated_at)
              VALUES (?, ?, ?, ?, strftime('%s', 'now'))`,
        args: [userId, mangaId, rating, content || null]
    });
}

export async function getReviews(mangaId: string, limit = 20) {
    const db = getDb();
    const result = await db.execute({
        sql: `SELECT r.*, u.username, u.avatar FROM reviews r 
              LEFT JOIN users u ON r.user_id = u.id 
              WHERE manga_id = ? ORDER BY likes DESC, created_at DESC LIMIT ?`,
        args: [mangaId, limit]
    });
    return result.rows;
}

export async function getMangaRating(mangaId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE manga_id = ?',
        args: [mangaId]
    });
    return result.rows[0];
}

// ========== Notification Functions ==========
export async function createNotification(userId: string, type: string, message: string, mangaId?: string, chapterId?: string) {
    const db = getDb();
    await db.execute({
        sql: 'INSERT INTO notifications (user_id, type, message, manga_id, chapter_id) VALUES (?, ?, ?, ?, ?)',
        args: [userId, type, message, mangaId || null, chapterId || null]
    });
}

export async function getNotifications(userId: string, limit = 50) {
    const db = getDb();
    const result = await db.execute({
        sql: 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
        args: [userId, limit]
    });
    return result.rows;
}

export async function markNotificationRead(notificationId: number) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE notifications SET is_read = 1 WHERE id = ?',
        args: [notificationId]
    });
}

export async function markAllNotificationsRead(userId: string) {
    const db = getDb();
    await db.execute({
        sql: 'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
        args: [userId]
    });
}

// ========== Follow Functions ==========
export async function followUser(followerId: string, followingId: string) {
    const db = getDb();
    await db.execute({
        sql: 'INSERT OR IGNORE INTO user_follows (follower_id, following_id) VALUES (?, ?)',
        args: [followerId, followingId]
    });
}

export async function unfollowUser(followerId: string, followingId: string) {
    const db = getDb();
    await db.execute({
        sql: 'DELETE FROM user_follows WHERE follower_id = ? AND following_id = ?',
        args: [followerId, followingId]
    });
}

export async function getFollowers(userId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: `SELECT u.* FROM users u 
              INNER JOIN user_follows f ON u.id = f.follower_id 
              WHERE f.following_id = ?`,
        args: [userId]
    });
    return result.rows;
}

export async function getFollowing(userId: string) {
    const db = getDb();
    const result = await db.execute({
        sql: `SELECT u.* FROM users u 
              INNER JOIN user_follows f ON u.id = f.following_id 
              WHERE f.follower_id = ?`,
        args: [userId]
    });
    return result.rows;
}

// ========== Continue Reading (Recent History) ==========
export async function getContinueReading(userId: string, limit = 10) {
    const db = getDb();
    const result = await db.execute({
        sql: `SELECT * FROM reading_history 
              WHERE user_id = ? AND progress < 100 
              ORDER BY last_read DESC LIMIT ?`,
        args: [userId, limit]
    });
    return result.rows;
}

// ========== Simple Recommendations (Genre-based) ==========
export async function getRecommendations(userId: string, limit = 12) {
    const db = getDb();
    // Get user's reading history manga IDs
    const historyResult = await db.execute({
        sql: 'SELECT manga_id FROM reading_history WHERE user_id = ?',
        args: [userId]
    });
    const readMangaIds = historyResult.rows.map((r: any) => r.manga_id);

    // Get popular manga from other users that this user hasn't read
    const result = await db.execute({
        sql: `SELECT manga_id, manga_title, manga_cover, COUNT(*) as popularity 
              FROM reading_history 
              WHERE manga_id NOT IN (${readMangaIds.map(() => '?').join(',') || "''"}) 
              GROUP BY manga_id 
              ORDER BY popularity DESC 
              LIMIT ?`,
        args: [...readMangaIds, limit]
    });
    return result.rows;
}

