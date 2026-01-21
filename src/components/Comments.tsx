// Comments Component - Real database-backed comment system for manga pages
import { component$, useSignal, useVisibleTask$, $, type PropFunction } from '@builder.io/qwik';
import { IconThumbUp, IconEdit, IconTrash, IconSend } from './Icons';

interface Comment {
    id: number;
    user_id: string;
    username: string;
    content: string;
    likes: number;
    dislikes: number;
    created_at: number;
    chapter_id?: string;
    parent_id?: number | null;
    replies?: Comment[];
}

interface CommentsProps {
    mangaId: string;
    chapterId?: string;
}

// Organize comments into tree structure
function organizeCommentsTree(allComments: Comment[]): Comment[] {
    const topLevel: Comment[] = [];
    const replies: Record<number, Comment[]> = {};

    allComments.forEach(comment => {
        if (comment.parent_id) {
            if (!replies[comment.parent_id]) {
                replies[comment.parent_id] = [];
            }
            replies[comment.parent_id].push(comment);
        } else {
            topLevel.push(comment);
        }
    });

    topLevel.forEach(comment => {
        comment.replies = replies[comment.id] || [];
    });

    return topLevel;
}

export const Comments = component$<CommentsProps>(({ mangaId, chapterId }) => {
    const comments = useSignal<Comment[]>([]);
    const sortBy = useSignal<'newest' | 'oldest' | 'best'>('newest');
    const viewScope = useSignal<'all' | 'chapter'>('chapter');
    const visibleCount = useSignal(10);
    const isLoading = useSignal(true);

    // User state
    const currentUserId = useSignal<string | null>(null);
    const currentUsername = useSignal('');

    // Fetch comments
    const fetchComments = $(async () => {
        isLoading.value = true;
        try {
            // If in chapter view and scope is 'chapter', filter by chapter. Otherwise fetch all.
            const targetChapter = (chapterId && viewScope.value === 'chapter') ? chapterId : '';
            const url = `/api/manga/${mangaId}/comments?chapter=${targetChapter}`;

            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                comments.value = organizeCommentsTree(data);
            }
        } catch (error) {
            console.error('Failed to load comments:', error);
        } finally {
            isLoading.value = false;
        }
    });

    // Initial Load & Auth Check
    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(async ({ track }) => {
        track(() => viewScope.value); // Re-fetch when scope changes

        // Auth check
        const userId = localStorage.getItem('tsukino_user_id');
        const username = localStorage.getItem('tsukino_username');

        if (userId) {
            currentUserId.value = userId;
            currentUsername.value = username || 'Anonymous';
        } else {
            const stored = localStorage.getItem('tsukino_user');
            if (stored) {
                try {
                    const user = JSON.parse(stored);
                    if (user.id) {
                        currentUserId.value = user.id;
                        currentUsername.value = user.username || user.name || 'Anonymous';
                    }
                } catch {
                    // ignore invalid json
                }
            }
        }

        await fetchComments();
    });

    const sortedComments = () => {
        const sorted = [...comments.value];
        switch (sortBy.value) {
            case 'newest': return sorted.sort((a, b) => b.created_at - a.created_at);
            case 'oldest': return sorted.sort((a, b) => a.created_at - b.created_at);
            case 'best': return sorted.sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
        }
        return sorted;
    };

    const displayedComments = () => sortedComments().slice(0, visibleCount.value);

    return (
        <div class="space-y-4 h-full flex flex-col">
            {/* Header / Controls */}
            <div class="flex flex-col gap-3 pb-2 border-b border-border/50">
                <div class="flex items-center justify-between">
                    <h3 class="font-semibold text-text flex items-center gap-2">
                        {comments.value.length} Comments
                    </h3>

                    {/* Sort */}
                    <select
                        class="bg-transparent text-sm text-text-muted hover:text-text border-none focus:ring-0 cursor-pointer"
                        value={sortBy.value}
                        onChange$={(e) => sortBy.value = (e.target as HTMLSelectElement).value as any}
                    >
                        <option value="newest">Newest</option>
                        <option value="best">Top</option>
                        <option value="oldest">Oldest</option>
                    </select>
                </div>

                {/* Scope Toggle (Only if in a chapter) */}
                {chapterId && (
                    <div class="flex p-1 bg-bg-elevated rounded-lg">
                        <button
                            class={`flex-1 py-1 text-xs font-medium rounded-md transition-colors ${viewScope.value === 'chapter' ? 'bg-bg-secondary text-text shadow-sm' : 'text-text-muted hover:text-text'}`}
                            onClick$={() => viewScope.value = 'chapter'}
                        >
                            Chapter {chapterId}
                        </button>
                        <button
                            class={`flex-1 py-1 text-xs font-medium rounded-md transition-colors ${viewScope.value === 'all' ? 'bg-bg-secondary text-text shadow-sm' : 'text-text-muted hover:text-text'}`}
                            onClick$={() => viewScope.value = 'all'}
                        >
                            All Chapters
                        </button>
                    </div>
                )}
            </div>

            {/* Comment Input */}
            {currentUserId.value ? (
                <CommentForm
                    mangaId={mangaId}
                    chapterId={chapterId} // Always attach current chapter ID if reading
                    userId={currentUserId.value}
                    username={currentUsername.value}
                    onSubmit$={fetchComments}
                />
            ) : (
                <div class="p-4 bg-bg-elevated/50 rounded-xl text-center border border-dashed border-border">
                    <p class="text-sm text-text-muted mb-2">Log in to join the discussion</p>
                    <a href="/profile" class="text-accent text-sm font-medium hover:underline">Log In / Sign Up</a>
                </div>
            )}

            {/* List */}
            <div class="flex-1 overflow-y-auto space-y-4 min-h-0 pr-1">
                {isLoading.value ? (
                    <div class="flex justify-center py-8">
                        <div class="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
                    </div>
                ) : comments.value.length === 0 ? (
                    <p class="text-center text-text-muted text-sm py-8">No comments yet.</p>
                ) : (
                    displayedComments().map(comment => (
                        <CommentCard
                            key={comment.id}
                            comment={comment}
                            mangaId={mangaId}
                            currentUserId={currentUserId.value || ''}
                            onRefresh$={fetchComments}
                            showChapterTag={viewScope.value === 'all'} // Only show tag in 'All' view
                        />
                    ))
                )}

                {comments.value.length > visibleCount.value && (
                    <button
                        class="w-full py-2 text-sm text-text-muted hover:text-text"
                        onClick$={() => visibleCount.value += 10}
                    >
                        Load More
                    </button>
                )}
            </div>
        </div>
    );
});

// Simplified Comment Form
const CommentForm = component$<{
    mangaId: string;
    chapterId?: string;
    userId: string;
    username: string;
    parentId?: number;
    onSubmit$?: PropFunction<() => void>
}>(({ mangaId, chapterId, userId, username, parentId, onSubmit$ }) => {
    const content = useSignal('');
    const isSubmitting = useSignal(false);

    const handleSubmit = $(async () => {
        if (!content.value.trim()) return;
        isSubmitting.value = true;
        try {
            const res = await fetch(`/api/manga/${mangaId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, username, content: content.value.trim(), parentId, chapterId }),
            });
            if (res.ok) {
                content.value = '';
                if (onSubmit$) await onSubmit$();
            }
        } finally {
            isSubmitting.value = false;
        }
    });

    return (
        <div class="relative">
            <textarea
                placeholder={parentId ? "Write a reply..." : "Write your message..."}
                rows={parentId ? 2 : 3}
                class="w-full bg-bg-elevated border border-border rounded-xl px-4 py-3 pr-10 text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent resize-none block"
                value={content.value}
                onInput$={(e) => content.value = (e.target as HTMLTextAreaElement).value}
                onKeyDown$={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                    }
                }}
            />
            <button
                class={`absolute right-2 bottom-2 p-1.5 rounded-lg transition-colors ${content.value.trim() ? 'bg-accent text-white' : 'text-text-muted bg-bg-secondary'}`}
                onClick$={handleSubmit}
                disabled={!content.value.trim() || isSubmitting.value}
            >
                <IconSend class="w-4 h-4" />
            </button>
        </div>
    );
});

// Comix-style Comment Card
const CommentCard = component$<{
    comment: Comment;
    mangaId: string;
    currentUserId: string;
    onRefresh$?: PropFunction<() => void>;
    showChapterTag?: boolean;
}>(({ comment, mangaId, currentUserId, onRefresh$, showChapterTag }) => {
    const showReply = useSignal(false);

    // Auth Check for Reply actions
    const getUsername = () => localStorage.getItem('tsukino_username') || 'Anonymous';

    const timeAgo = (timestamp: number) => {
        const seconds = Math.floor(Date.now() / 1000 - timestamp);
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    return (
        <div class="group">
            <div class="flex gap-3">
                {/* Avatar */}
                <div class="w-8 h-8 rounded-full bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0 border border-accent/10">
                    {comment.username.charAt(0).toUpperCase()}
                </div>

                <div class="flex-1 min-w-0">
                    {/* Meta */}
                    <div class="flex items-baseline gap-2 mb-1">
                        <span class="font-semibold text-sm text-text">{comment.username}</span>
                        <span class="text-xs text-text-muted">{timeAgo(comment.created_at)}</span>
                        {showChapterTag && comment.chapter_id && (
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-bg-elevated text-text-muted border border-border">
                                Ch. {comment.chapter_id}
                            </span>
                        )}
                    </div>

                    {/* Content */}
                    <p class="text-text/90 text-sm leading-relaxed whitespace-pre-wrap break-words">{comment.content}</p>

                    {/* Actions */}
                    <div class="flex items-center gap-4 mt-2">
                        <button class="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors group/btn">
                            <IconThumbUp class="w-3.5 h-3.5 group-hover/btn:text-green-400" />
                            <span>{comment.likes || ''}</span>
                        </button>

                        {currentUserId && (
                            <button
                                class="text-xs text-text-muted hover:text-text font-medium"
                                onClick$={() => showReply.value = !showReply.value}
                            >
                                Reply
                            </button>
                        )}

                        {/* Owner Actions */}
                        {currentUserId === comment.user_id && (
                            <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
                                <button class="text-text-muted hover:text-accent" title="Edit">
                                    <IconEdit class="w-3.5 h-3.5" />
                                </button>
                                <button class="text-text-muted hover:text-red-400" title="Delete">
                                    <IconTrash class="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Submit Reply */}
                    {showReply.value && (
                        <div class="mt-3">
                            <CommentForm
                                mangaId={mangaId}
                                userId={currentUserId}
                                username={getUsername()}
                                parentId={comment.id}
                                onSubmit$={async () => {
                                    showReply.value = false;
                                    if (onRefresh$) await onRefresh$();
                                }}
                            />
                        </div>
                    )}

                    {/* Nested Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                        <div class="mt-3 pl-3 border-l-2 border-border/50 space-y-3">
                            {comment.replies.map(reply => (
                                <CommentCard
                                    key={reply.id}
                                    comment={reply}
                                    mangaId={mangaId}
                                    currentUserId={currentUserId}
                                    onRefresh$={onRefresh$}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

export default Comments;
