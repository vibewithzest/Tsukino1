// Reviews Section Component for Manga Pages
import { component$, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { StarRating } from './StarRating';
import { IconUser, IconThumbUp, IconSend } from './Icons';

interface Review {
    id: number;
    user_id: string;
    username?: string;
    avatar?: string;
    rating: number;
    content?: string;
    likes: number;
    created_at: number;
}

interface ReviewsSectionProps {
    mangaId: string;
}

export const ReviewsSection = component$<ReviewsSectionProps>((props) => {
    const reviews = useSignal<Review[]>([]);
    const avgRating = useSignal(0);
    const reviewCount = useSignal(0);
    const loading = useSignal(true);
    const newRating = useSignal(0);
    const newContent = useSignal('');
    const currentUserId = useSignal<string | null>(null);
    const submitting = useSignal(false);

    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(() => {
        // Get current user
        const stored = localStorage.getItem('tsukino_user');
        if (stored) {
            const user = JSON.parse(stored);
            currentUserId.value = user.id;
        }

        // Fetch reviews
        fetch(`/api/manga/${props.mangaId}/reviews`)
            .then(res => res.ok ? res.json() : { reviews: [], avg_rating: 0, count: 0 })
            .then(data => {
                reviews.value = data.reviews || [];
                avgRating.value = data.avg_rating || 0;
                reviewCount.value = data.count || 0;
                loading.value = false;
            })
            .catch(() => {
                loading.value = false;
            });
    });

    const submitReview = $(async () => {
        if (!currentUserId.value || !newRating.value) return;

        submitting.value = true;

        try {
            const response = await fetch(`/api/manga/${props.mangaId}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUserId.value,
                    rating: newRating.value,
                    content: newContent.value || undefined,
                }),
            });

            if (response.ok) {
                // Refresh reviews
                const data = await fetch(`/api/manga/${props.mangaId}/reviews`).then(r => r.json());
                reviews.value = data.reviews || [];
                avgRating.value = data.avg_rating || 0;
                reviewCount.value = data.count || 0;
                newRating.value = 0;
                newContent.value = '';
            }
        } finally {
            submitting.value = false;
        }
    });

    const formatDate = (timestamp: number) => {
        return new Date(timestamp * 1000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div class="space-y-6">
            {/* Average Rating */}
            <div class="flex items-center gap-4">
                <span class="text-4xl font-bold text-text">
                    {avgRating.value.toFixed(1)}
                </span>
                <div>
                    <StarRating rating={Math.round(avgRating.value)} size="lg" />
                    <p class="text-sm text-text-muted mt-1">
                        {reviewCount.value} {reviewCount.value === 1 ? 'review' : 'reviews'}
                    </p>
                </div>
            </div>

            {/* Write Review */}
            {currentUserId.value ? (
                <div class="card p-4">
                    <h4 class="font-medium text-text mb-3">Write a Review</h4>
                    <div class="flex items-center gap-3 mb-3">
                        <span class="text-sm text-text-muted">Your rating:</span>
                        <StarRating
                            rating={newRating.value}
                            interactive
                            onChange$={(r) => newRating.value = r}
                        />
                    </div>
                    <textarea
                        class="w-full bg-bg-secondary border border-border rounded-lg p-3 text-text placeholder-text-muted resize-none focus:outline-none focus:border-accent"
                        placeholder="Share your thoughts about this manga... (optional)"
                        rows={3}
                        value={newContent.value}
                        onInput$={(e) => newContent.value = (e.target as HTMLTextAreaElement).value}
                    />
                    <button
                        class="btn-primary mt-3 flex items-center gap-2"
                        onClick$={submitReview}
                        disabled={!newRating.value || submitting.value}
                    >
                        <IconSend class="w-4 h-4" />
                        {submitting.value ? 'Posting...' : 'Post Review'}
                    </button>
                </div>
            ) : (
                <div class="card p-4 text-center">
                    <p class="text-text-muted">
                        <a href="/profile" class="text-accent hover:underline">Log in</a> to write a review
                    </p>
                </div>
            )}

            {/* Reviews List */}
            {loading.value ? (
                <div class="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} class="h-24 skeleton rounded-xl" />
                    ))}
                </div>
            ) : reviews.value.length === 0 ? (
                <div class="text-center py-8 text-text-muted">
                    No reviews yet. Be the first to review!
                </div>
            ) : (
                <div class="space-y-4">
                    {reviews.value.map((review) => (
                        <div key={review.id} class="card p-4">
                            <div class="flex items-start gap-3">
                                {/* Avatar */}
                                <div class="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {review.avatar ? (
                                        <img
                                            src={review.avatar}
                                            alt={review.username}
                                            class="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <IconUser class="w-5 h-5 text-accent" />
                                    )}
                                </div>

                                {/* Content */}
                                <div class="flex-1 min-w-0">
                                    <div class="flex items-center gap-2 mb-1">
                                        <a
                                            href={`/user/${review.user_id}`}
                                            class="font-medium text-text hover:text-accent"
                                        >
                                            {review.username || 'Anonymous'}
                                        </a>
                                        <StarRating rating={review.rating} size="sm" />
                                    </div>

                                    {review.content && (
                                        <p class="text-text-muted text-sm mb-2">
                                            {review.content}
                                        </p>
                                    )}

                                    <div class="flex items-center gap-4 text-xs text-text-muted">
                                        <span>{formatDate(review.created_at)}</span>
                                        <button class="flex items-center gap-1 hover:text-accent transition-colors">
                                            <IconThumbUp class="w-3 h-3" />
                                            {review.likes}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});
