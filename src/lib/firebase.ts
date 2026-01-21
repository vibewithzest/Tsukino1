// Firebase Configuration and Realtime Database Integration
// For Tsukino Comments System

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, set, get, update, remove, query, orderByChild, onValue, limitToLast } from 'firebase/database';

// Firebase configuration - User should replace with their own project config
const firebaseConfig = {
    apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY",
    authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
    databaseURL: import.meta.env.PUBLIC_FIREBASE_DATABASE_URL || "https://YOUR_PROJECT.firebaseio.com",
    projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
    storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
    messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
    appId: import.meta.env.PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Comment interface
export interface Comment {
    id: string;
    mangaId: string;
    userId: string;
    username: string;
    avatar?: string;
    content: string;
    formattedContent?: string; // For bold, quotes, spoilers
    images?: string[]; // Direct image URLs
    likes: number;
    dislikes: number;
    likedBy?: string[];
    dislikedBy?: string[];
    parentId?: string; // For replies
    createdAt: number;
    updatedAt?: number;
    isEdited?: boolean;
}

// Recommendation interface
export interface Recommendation {
    id: string;
    mangaId: string;
    recommendedMangaId: string;
    recommendedMangaTitle: string;
    recommendedMangaCover: string;
    userId: string;
    username: string;
    reason: string;
    votes: number;
    votedBy?: string[];
    createdAt: number;
}

// Comment formatting utilities
export function formatComment(text: string): string {
    let formatted = text;

    // Bold: **text**
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Quotes: > text
    formatted = formatted.replace(/^> (.+)$/gm, '<blockquote class="border-l-2 border-accent pl-3 text-text-muted italic my-2">$1</blockquote>');

    // Spoiler: ||text||
    formatted = formatted.replace(/\|\|(.*?)\|\|/g, '<span class="spoiler bg-bg-primary cursor-pointer hover:bg-transparent px-1 rounded">$1</span>');

    // Image URLs (with validation)
    const imageRegex = /(https?:\/\/(?:postimg\.cc|i\.postimg\.cc|imgur\.com|i\.imgur\.com)[^\s]+\.(?:png|jpg|jpeg|webp|gif))/gi;
    formatted = formatted.replace(imageRegex, '<img src="$1" alt="user image" class="max-w-full rounded-lg my-2 max-h-96" loading="lazy" />');

    return formatted;
}

// Validate image URL
export function isValidImageUrl(url: string): boolean {
    const validHosts = ['postimg.cc', 'i.postimg.cc', 'imgur.com', 'i.imgur.com'];
    const validExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];

    try {
        const urlObj = new URL(url);
        const isValidHost = validHosts.some(host => urlObj.hostname.includes(host));
        const isValidExt = validExtensions.some(ext => url.toLowerCase().endsWith(ext));
        return isValidHost && isValidExt;
    } catch {
        return false;
    }
}

// CRUD Operations for Comments

export async function getComments(mangaId: string, sortBy: 'newest' | 'oldest' | 'best' = 'newest', limit = 20): Promise<Comment[]> {
    const commentsRef = ref(database, `comments/${mangaId}`);
    const snapshot = await get(commentsRef);

    if (!snapshot.exists()) return [];

    const comments: Comment[] = [];
    snapshot.forEach((child) => {
        comments.push({ id: child.key!, ...child.val() });
    });

    // Sort based on preference
    switch (sortBy) {
        case 'newest':
            comments.sort((a, b) => b.createdAt - a.createdAt);
            break;
        case 'oldest':
            comments.sort((a, b) => a.createdAt - b.createdAt);
            break;
        case 'best':
            comments.sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
            break;
    }

    return comments.slice(0, limit);
}

export async function addComment(comment: Omit<Comment, 'id' | 'likes' | 'dislikes' | 'createdAt'>): Promise<string> {
    const commentsRef = ref(database, `comments/${comment.mangaId}`);
    const newCommentRef = push(commentsRef);

    const newComment = {
        ...comment,
        formattedContent: formatComment(comment.content),
        likes: 0,
        dislikes: 0,
        createdAt: Date.now(),
    };

    await set(newCommentRef, newComment);
    return newCommentRef.key!;
}

export async function updateComment(mangaId: string, commentId: string, content: string): Promise<void> {
    const commentRef = ref(database, `comments/${mangaId}/${commentId}`);
    await update(commentRef, {
        content,
        formattedContent: formatComment(content),
        updatedAt: Date.now(),
        isEdited: true,
    });
}

export async function deleteComment(mangaId: string, commentId: string): Promise<void> {
    const commentRef = ref(database, `comments/${mangaId}/${commentId}`);
    await remove(commentRef);
}

export async function likeComment(mangaId: string, commentId: string, userId: string): Promise<void> {
    const commentRef = ref(database, `comments/${mangaId}/${commentId}`);
    const snapshot = await get(commentRef);

    if (!snapshot.exists()) return;

    const comment = snapshot.val();
    const likedBy = comment.likedBy || [];
    const dislikedBy = comment.dislikedBy || [];

    // Toggle like
    if (likedBy.includes(userId)) {
        await update(commentRef, {
            likes: comment.likes - 1,
            likedBy: likedBy.filter((id: string) => id !== userId),
        });
    } else {
        // Remove from dislikes if present
        const newDislikedBy = dislikedBy.filter((id: string) => id !== userId);
        await update(commentRef, {
            likes: comment.likes + 1,
            dislikes: dislikedBy.includes(userId) ? comment.dislikes - 1 : comment.dislikes,
            likedBy: [...likedBy, userId],
            dislikedBy: newDislikedBy,
        });
    }
}

export async function dislikeComment(mangaId: string, commentId: string, userId: string): Promise<void> {
    const commentRef = ref(database, `comments/${mangaId}/${commentId}`);
    const snapshot = await get(commentRef);

    if (!snapshot.exists()) return;

    const comment = snapshot.val();
    const likedBy = comment.likedBy || [];
    const dislikedBy = comment.dislikedBy || [];

    // Toggle dislike
    if (dislikedBy.includes(userId)) {
        await update(commentRef, {
            dislikes: comment.dislikes - 1,
            dislikedBy: dislikedBy.filter((id: string) => id !== userId),
        });
    } else {
        // Remove from likes if present
        const newLikedBy = likedBy.filter((id: string) => id !== userId);
        await update(commentRef, {
            dislikes: comment.dislikes + 1,
            likes: likedBy.includes(userId) ? comment.likes - 1 : comment.likes,
            dislikedBy: [...dislikedBy, userId],
            likedBy: newLikedBy,
        });
    }
}

// Recommendations CRUD

export async function getRecommendations(mangaId: string): Promise<Recommendation[]> {
    const recsRef = ref(database, `recommendations/${mangaId}`);
    const snapshot = await get(recsRef);

    if (!snapshot.exists()) return [];

    const recs: Recommendation[] = [];
    snapshot.forEach((child) => {
        recs.push({ id: child.key!, ...child.val() });
    });

    return recs.sort((a, b) => b.votes - a.votes);
}

export async function addRecommendation(rec: Omit<Recommendation, 'id' | 'votes' | 'createdAt'>): Promise<string> {
    const recsRef = ref(database, `recommendations/${rec.mangaId}`);
    const newRecRef = push(recsRef);

    await set(newRecRef, {
        ...rec,
        votes: 0,
        createdAt: Date.now(),
    });

    return newRecRef.key!;
}

export async function voteRecommendation(mangaId: string, recId: string, userId: string): Promise<void> {
    const recRef = ref(database, `recommendations/${mangaId}/${recId}`);
    const snapshot = await get(recRef);

    if (!snapshot.exists()) return;

    const rec = snapshot.val();
    const votedBy = rec.votedBy || [];

    if (votedBy.includes(userId)) {
        await update(recRef, {
            votes: rec.votes - 1,
            votedBy: votedBy.filter((id: string) => id !== userId),
        });
    } else {
        await update(recRef, {
            votes: rec.votes + 1,
            votedBy: [...votedBy, userId],
        });
    }
}

// Real-time listener for comments
export function subscribeToComments(mangaId: string, callback: (comments: Comment[]) => void): () => void {
    const commentsRef = ref(database, `comments/${mangaId}`);

    const unsubscribe = onValue(commentsRef, (snapshot) => {
        const comments: Comment[] = [];
        snapshot.forEach((child) => {
            comments.push({ id: child.key!, ...child.val() });
        });
        comments.sort((a, b) => b.createdAt - a.createdAt);
        callback(comments);
    });

    return unsubscribe;
}

export { database };
