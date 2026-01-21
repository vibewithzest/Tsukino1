// Continue Reading Component - Shows recently read manga
import { component$, useSignal, useVisibleTask$ } from '@builder.io/qwik';
import { IconPlay, IconBook } from './Icons';

interface ContinueReadingItem {
    manga_id: string;
    manga_title: string;
    manga_cover: string;
    chapter_id: string;
    chapter_number: string;
    progress: number;
    last_read: number;
}

export const ContinueReading = component$(() => {
    const items = useSignal<ContinueReadingItem[]>([]);
    const loading = useSignal(true);
    const userId = useSignal<string | null>(null);

    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(() => {
        // Check for logged in user
        const userData = localStorage.getItem('tsukino_user');
        if (!userData) {
            loading.value = false;
            return;
        }

        try {
            const user = JSON.parse(userData);
            userId.value = user.id;

            // Fetch continue reading data
            fetch(`/api/user/${user.id}/continue`)
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    items.value = data || [];
                    loading.value = false;
                })
                .catch(() => {
                    loading.value = false;
                });
        } catch {
            loading.value = false;
        }
    });

    // Don't show if not logged in or no items
    if (!loading.value && (!userId.value || items.value.length === 0)) {
        return null;
    }

    return (
        <section class="mb-12">
            <div class="flex items-center justify-between mb-6">
                <h2 class="title-section flex items-center gap-3">
                    <IconPlay class="w-6 h-6 text-accent" />
                    Continue Reading
                </h2>
                <a href="/profile" class="flex items-center gap-1 text-sm text-accent hover:underline">
                    View history
                </a>
            </div>

            {loading.value ? (
                <div class="flex gap-4 overflow-x-auto pb-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} class="flex-shrink-0 w-72 h-24 rounded-xl skeleton" />
                    ))}
                </div>
            ) : (
                <div class="flex gap-4 overflow-x-auto pb-4 scroll-smooth">
                    {items.value.map((item) => (
                        <a
                            key={item.manga_id}
                            href={`/read/${item.manga_id}/${item.chapter_id}`}
                            class="flex-shrink-0 w-72 card card-hover p-3 flex gap-3 touch-feedback"
                        >
                            {/* Cover */}
                            <div class="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-bg-secondary">
                                {item.manga_cover ? (
                                    <img
                                        src={`/api/proxy?url=${encodeURIComponent(item.manga_cover)}`}
                                        alt={item.manga_title}
                                        class="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <div class="w-full h-full flex items-center justify-center">
                                        <IconBook class="w-6 h-6 text-text-muted" />
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div class="flex-1 min-w-0 flex flex-col justify-center">
                                <h3 class="font-medium text-text line-clamp-2 text-sm">
                                    {item.manga_title}
                                </h3>
                                <p class="text-xs text-text-muted mt-1">
                                    Ch. {item.chapter_number}
                                </p>
                                {/* Progress bar */}
                                <div class="mt-2 h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                                    <div
                                        class="h-full bg-accent rounded-full transition-all"
                                        style={{ width: `${item.progress}%` }}
                                    />
                                </div>
                            </div>
                        </a>
                    ))}
                </div>
            )}
        </section>
    );
});
