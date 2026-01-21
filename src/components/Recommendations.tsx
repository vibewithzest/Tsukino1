// Recommendations Component - User-added manga recommendations
import { component$, useSignal, useVisibleTask$, $, type PropFunction } from '@builder.io/qwik';
import { Link } from '@builder.io/qwik-city';
import type { Recommendation } from '~/lib/firebase';
import { IconHeart, IconPlus } from './Icons';

interface RecommendationsProps {
    mangaId: string;
}

export const Recommendations = component$<RecommendationsProps>(({ mangaId }) => {
    const recommendations = useSignal<Recommendation[]>([]);
    const showAddForm = useSignal(false);
    const isLoading = useSignal(true);
    const userId = useSignal('');

    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(() => {
        // Get user ID from localStorage
        let storedId = localStorage.getItem('tsukino_user_id');
        if (!storedId) {
            storedId = `user_${Date.now()}_${Math.random().toString(36).slice(2)}`;
            localStorage.setItem('tsukino_user_id', storedId);
        }
        userId.value = storedId;
        isLoading.value = false;
    });

    return (
        <div class="space-y-4">
            {/* Header */}
            <div class="flex items-center justify-between">
                <h3 class="font-semibold text-text flex items-center gap-2">
                    <IconHeart class="w-5 h-5 text-accent" />
                    Recommendations ({recommendations.value.length})
                </h3>
                <button
                    class="btn-ghost text-sm flex items-center gap-1"
                    onClick$={() => showAddForm.value = !showAddForm.value}
                >
                    <IconPlus class="w-4 h-4" />
                    Add
                </button>
            </div>

            {/* Add Recommendation Form */}
            {showAddForm.value && (
                <AddRecommendationForm
                    mangaId={mangaId}
                    userId={userId.value}
                    onSubmit$={$(() => { showAddForm.value = false; })}
                />
            )}

            {/* Recommendations Grid */}
            {isLoading.value ? (
                <div class="text-center py-8">
                    <div class="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto" />
                </div>
            ) : recommendations.value.length === 0 ? (
                <div class="text-center py-8 text-text-muted">
                    <IconHeart class="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No recommendations yet. Suggest similar manga!</p>
                </div>
            ) : (
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {recommendations.value.map(rec => (
                        <RecommendationCard
                            key={rec.id}
                            recommendation={rec}
                            mangaId={mangaId}
                            currentUserId={userId.value}
                        />
                    ))}
                </div>
            )}
        </div>
    );
});

// Add Recommendation Form
const AddRecommendationForm = component$<{ mangaId: string; userId: string; onSubmit$?: PropFunction<() => void> }>(
    ({ onSubmit$ }) => {
        const searchQuery = useSignal('');
        const selectedManga = useSignal<{ id: string; title: string; cover: string } | null>(null);
        const reason = useSignal('');
        const username = useSignal('');
        const isSubmitting = useSignal(false);

        // eslint-disable-next-line qwik/no-use-visible-task
        useVisibleTask$(() => {
            const storedName = localStorage.getItem('tsukino_username');
            if (storedName) username.value = storedName;
        });

        const handleSubmit = $(async () => {
            if (!selectedManga.value || !reason.value.trim() || !username.value.trim()) return;

            isSubmitting.value = true;
            localStorage.setItem('tsukino_username', username.value);

            // In production, call addRecommendation from firebase
            // Using logic that depends on _mId and _uId typically here
            // but for mockup we skip.

            isSubmitting.value = false;
            if (onSubmit$) await onSubmit$();
        });

        return (
            <div class="p-4 card space-y-4">
                <input
                    type="text"
                    placeholder="Your name"
                    class="w-full px-4 py-2 bg-bg-elevated border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
                    value={username.value}
                    onInput$={(e) => username.value = (e.target as HTMLInputElement).value}
                />

                <div>
                    <input
                        type="text"
                        placeholder="Search for a manga to recommend..."
                        class="w-full px-4 py-2 bg-bg-elevated border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
                        value={searchQuery.value}
                        onInput$={(e) => searchQuery.value = (e.target as HTMLInputElement).value}
                    />
                    {/* In production, show search results dropdown */}
                </div>

                {selectedManga.value && (
                    <div class="flex items-center gap-3 p-2 bg-bg-elevated rounded-lg">
                        <img
                            src={`/api/proxy?url=${encodeURIComponent(selectedManga.value.cover)}`}
                            alt={selectedManga.value.title}
                            class="w-12 h-16 object-cover rounded"
                            width={48}
                            height={64}
                        />
                        <span class="font-medium text-text">{selectedManga.value.title}</span>
                    </div>
                )}

                <textarea
                    placeholder="Why do you recommend this? (similar themes, art style, etc.)"
                    rows={3}
                    class="w-full px-4 py-2 bg-bg-elevated border border-border rounded-lg text-text placeholder:text-text-muted focus:outline-none focus:border-accent resize-none"
                    value={reason.value}
                    onInput$={(e) => reason.value = (e.target as HTMLTextAreaElement).value}
                />

                <button
                    class="btn-primary w-full"
                    onClick$={handleSubmit}
                    disabled={isSubmitting.value || !selectedManga.value || !reason.value.trim()}
                >
                    {isSubmitting.value ? 'Adding...' : 'Add Recommendation'}
                </button>
            </div>
        );
    }
);

// Recommendation Card
const RecommendationCard = component$<{ recommendation: Recommendation; mangaId: string; currentUserId: string }>(
    ({ recommendation, currentUserId }) => {
        const hasVoted = recommendation.votedBy?.includes(currentUserId) || false;

        return (
            <div class="card card-hover p-3 space-y-2">
                <Link href={`/manga/${recommendation.recommendedMangaId}`} class="block">
                    <img
                        src={`/api/proxy?url=${encodeURIComponent(recommendation.recommendedMangaCover)}`}
                        alt={recommendation.recommendedMangaTitle}
                        class="w-full aspect-[2/3] object-cover rounded-lg"
                        loading="lazy"
                        width={150}
                        height={225}
                    />
                </Link>

                <Link
                    href={`/manga/${recommendation.recommendedMangaId}`}
                    class="font-medium text-sm text-text line-clamp-1 hover:text-accent transition-colors"
                >
                    {recommendation.recommendedMangaTitle}
                </Link>

                <p class="text-xs text-text-muted line-clamp-2">{recommendation.reason}</p>

                <div class="flex items-center justify-between text-xs text-text-muted">
                    <span>by {recommendation.username}</span>
                    <button
                        class={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${hasVoted
                            ? 'bg-accent text-white'
                            : 'hover:bg-bg-elevated'
                            }`}
                    >
                        <IconHeart class="w-3 h-3" />
                        {recommendation.votes}
                    </button>
                </div>
            </div>
        );
    }
);

export default Recommendations;
