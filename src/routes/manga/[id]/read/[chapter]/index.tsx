// Chapter Reader - Immersive reading with sidebar comments and settings
import { component$, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { routeLoader$, Link } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';
import { IconChevronLeft, IconChevronRight, IconList, IconX, IconHome, IconMessage } from '~/components/Icons';
import { addToHistory } from '~/lib/user';
import ReaderSettings from '~/components/ReaderSettings';
import { Comments } from '~/components/Comments';

export const useChapterImages = routeLoader$(async ({ params }) => {
    const images = await aggregator.getChapterImages(params.id, params.chapter);
    return { images, mangaId: params.id, chapterId: params.chapter };
});

export const useMangaInfo = routeLoader$(async ({ params }) => {
    const manga = await aggregator.getMangaDetails(params.id);
    return manga;
});

export default component$(() => {
    const chapterData = useChapterImages();
    const mangaInfo = useMangaInfo();

    const showControls = useSignal(true);
    const currentPage = useSignal(0);
    const showSidebar = useSignal(false);
    const showSettings = useSignal(false);
    const readingMode = useSignal<'single' | 'double' | 'strip'>('strip'); // single, double, strip
    const zoomLevel = useSignal(100);

    const { images, mangaId } = chapterData.value;
    const manga = mangaInfo.value;

    // Find current chapter index and neighbors
    const chapters = manga?.chapters || [];
    const currentIndex = chapters.findIndex(ch => ch.id === chapterData.value.chapterId);
    const prevChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;
    const nextChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
    const currentChapter = chapters[currentIndex];

    // Save reading progress
    useVisibleTask$(() => {
        if (manga && currentChapter) {
            addToHistory({
                mangaId: mangaId,
                mangaTitle: manga.title,
                mangaCover: manga.cover,
                chapterId: currentChapter.id,
                chapterTitle: currentChapter.title,
                progress: 0,
            });
        }
    });

    // Keyboard navigation
    useVisibleTask$(({ cleanup }) => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft' || e.key === 'a') {
                currentPage.value = Math.max(0, currentPage.value - 1);
            } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === ' ') {
                currentPage.value = Math.min(images.length - 1, currentPage.value + 1);
            } else if (e.key === 'Escape') {
                showControls.value = !showControls.value;
            } else if (e.key === 'c') {
                showSidebar.value = !showSidebar.value;
            } else if (e.key === 'f' || e.key === 'F') {
                // Toggle fullscreen
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen();
                } else {
                    document.exitFullscreen();
                }
            } else if (e.key === '+' || e.key === '=') {
                zoomLevel.value = Math.min(200, zoomLevel.value + 10);
            } else if (e.key === '-') {
                zoomLevel.value = Math.max(50, zoomLevel.value - 10);
            } else if (e.key === '0') {
                zoomLevel.value = 100; // Reset zoom
            } else if (e.key === '1') {
                readingMode.value = 'single';
            } else if (e.key === '2') {
                readingMode.value = 'double';
            } else if (e.key === '3') {
                readingMode.value = 'strip';
            }
        };
        window.addEventListener('keydown', handler);
        cleanup(() => window.removeEventListener('keydown', handler));
    });

    const toggleControls = $(() => {
        showControls.value = !showControls.value;
    });

    if (!images.length) {
        return (
            <div class="min-h-screen flex items-center justify-center bg-bg-primary">
                <div class="text-center">
                    <IconX class="w-12 h-12 text-text-muted mx-auto mb-4" />
                    <p class="text-text-muted mb-4">No images found for this chapter</p>
                    <Link href={`/manga/${mangaId}`} class="btn-primary inline-flex items-center gap-2">
                        <IconChevronLeft class="w-4 h-4" />
                        Back to Manga
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div class="min-h-screen bg-black relative">
            {/* Top Controls */}
            <div
                class={`fixed top-0 left-0 right-0 z-50 bg-bg-primary/90 backdrop-blur-xl border-b border-border transition-transform duration-300 ${showControls.value ? 'translate-y-0' : '-translate-y-full'
                    }`}
            >
                <div class="container-page h-14 flex items-center justify-between">
                    <Link href={`/manga/${mangaId}`} class="text-text-muted hover:text-text flex items-center gap-2">
                        <IconChevronLeft class="w-5 h-5" />
                        <span class="hidden sm:inline truncate max-w-48">{manga?.title || 'Back'}</span>
                    </Link>

                    <span class="text-sm text-text font-medium">
                        {currentPage.value + 1} / {images.length}
                    </span>

                    <div class="flex items-center gap-2">
                        <span class="text-sm text-text-muted hidden sm:inline">
                            {currentChapter?.title || `Ch. ${currentChapter?.number || '?'}`}
                        </span>

                        {/* Comments Toggle */}
                        <button
                            class={`p-2 rounded-lg transition-colors ${showSidebar.value ? 'bg-accent text-white' : 'hover:bg-bg-elevated text-text-muted'}`}
                            onClick$={() => showSidebar.value = !showSidebar.value}
                        >
                            <IconMessage class="w-5 h-5" />
                        </button>

                        {/* Settings */}
                        <button
                            class="p-2 hover:bg-bg-elevated rounded-lg transition-colors"
                            onClick$={() => showSettings.value = true}
                        >
                            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>

                        <Link href="/" class="p-2 hover:bg-bg-elevated rounded-lg transition-colors">
                            <IconHome class="w-5 h-5 text-text-muted" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div class="transition-all duration-300" onClick$={toggleControls}>
                {/* Reading Mode: Strip */}
                {readingMode.value === 'strip' && (
                    <div class="max-w-4xl mx-auto pt-14 pb-14" style={{ transformOrigin: 'top center', transform: `scale(${zoomLevel.value / 100})` }}>
                        {images.map((url, i) => (
                            <img
                                key={i}
                                src={`/api/proxy?url=${encodeURIComponent(url)}`}
                                alt={`Page ${i + 1}`}
                                class="w-full"
                                loading={i < 5 ? 'eager' : 'lazy'}
                                width={800}
                                height={1200}
                            />
                        ))}
                    </div>
                )}

                {/* Reading Mode: Single Page */}
                {readingMode.value === 'single' && (
                    <div class="flex items-center justify-center min-h-screen pt-14 pb-14">
                        <img
                            src={`/api/proxy?url=${encodeURIComponent(images[currentPage.value])}`}
                            alt={`Page ${currentPage.value + 1}`}
                            class="max-h-[90vh] object-contain"
                            style={{ transform: `scale(${zoomLevel.value / 100})` }}
                        />
                    </div>
                )}

                {/* Reading Mode: Double Page */}
                {readingMode.value === 'double' && (
                    <div class="flex items-center justify-center min-h-screen pt-14 pb-14 gap-2">
                        <img
                            src={`/api/proxy?url=${encodeURIComponent(images[currentPage.value])}`}
                            alt={`Page ${currentPage.value + 1}`}
                            class="max-h-[90vh] max-w-[48%] object-contain"
                            style={{ transform: `scale(${zoomLevel.value / 100})` }}
                        />
                        {images[currentPage.value + 1] && (
                            <img
                                src={`/api/proxy?url=${encodeURIComponent(images[currentPage.value + 1])}`}
                                alt={`Page ${currentPage.value + 2}`}
                                class="max-h-[90vh] max-w-[48%] object-contain"
                                style={{ transform: `scale(${zoomLevel.value / 100})` }}
                            />
                        )}
                    </div>
                )}

                {/* Zoom Controls Overlay */}
                <div class="fixed bottom-20 left-4 z-30 flex flex-col gap-2">
                    <button
                        class="p-2 bg-bg-elevated rounded-lg text-text-muted hover:text-text transition-colors"
                        onClick$={() => { zoomLevel.value = Math.min(200, zoomLevel.value + 10); }}
                    >
                        +
                    </button>
                    <span class="text-xs text-text-muted text-center">{zoomLevel.value}%</span>
                    <button
                        class="p-2 bg-bg-elevated rounded-lg text-text-muted hover:text-text transition-colors"
                        onClick$={() => { zoomLevel.value = Math.max(50, zoomLevel.value - 10); }}
                    >
                        −
                    </button>
                </div>

                {/* Reading Mode Toggle */}
                <div class="fixed bottom-20 right-4 z-30 flex gap-2">
                    {['single', 'double', 'strip'].map((mode) => (
                        <button
                            key={mode}
                            class={`px-3 py-2 rounded-lg text-xs transition-colors ${readingMode.value === mode ? 'bg-accent text-white' : 'bg-bg-elevated text-text-muted hover:text-text'}`}
                            onClick$={() => { readingMode.value = mode as 'single' | 'double' | 'strip'; }}
                        >
                            {mode === 'single' ? '1P' : mode === 'double' ? '2P' : '▼'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Comments Sidebar - Overlay */}
            <div class={`fixed top-14 right-0 bottom-14 w-96 max-w-[90vw] bg-bg-secondary/95 backdrop-blur-xl border-l border-border z-40 transition-transform duration-300 shadow-2xl ${showSidebar.value ? 'translate-x-0' : 'translate-x-full'}`}>
                <div class="h-full flex flex-col">
                    <div class="p-4 border-b border-border flex items-center justify-between">
                        <h3 class="font-semibold text-text">Chapter Comments</h3>
                        <button class="p-1 text-text-muted hover:text-text" onClick$={() => showSidebar.value = false}>
                            <IconX class="w-5 h-5" />
                        </button>
                    </div>

                    <div class="flex-1 overflow-y-auto p-4">
                        <Comments mangaId={mangaId} chapterId={chapterData.value.chapterId} />
                    </div>
                </div>
            </div>

            {/* Bottom Navigation */}
            <div
                class={`fixed bottom-0 left-0 right-0 z-50 bg-bg-primary/90 backdrop-blur-xl border-t border-border transition-transform duration-300 ${showControls.value ? 'translate-y-0' : 'translate-y-full'
                    }`}
            >
                <div class="container-page h-14 flex items-center justify-between">
                    {prevChapter ? (
                        <Link
                            href={`/manga/${mangaId}/read/${prevChapter.id}`}
                            class="btn-ghost text-sm flex items-center gap-1"
                        >
                            <IconChevronLeft class="w-4 h-4" />
                            Previous
                        </Link>
                    ) : (
                        <span class="text-text-muted text-sm">First Chapter</span>
                    )}

                    <Link href={`/manga/${mangaId}`} class="text-text-muted hover:text-text text-sm flex items-center gap-2">
                        <IconList class="w-4 h-4" />
                        <span class="hidden sm:inline">Chapters</span>
                    </Link>

                    {nextChapter ? (
                        <Link
                            href={`/manga/${mangaId}/read/${nextChapter.id}`}
                            class="btn-ghost text-sm flex items-center gap-1"
                        >
                            Next
                            <IconChevronRight class="w-4 h-4" />
                        </Link>
                    ) : (
                        <span class="text-text-muted text-sm">Latest</span>
                    )}
                </div>
            </div>

            {/* Scroll Progress Indicator */}
            <div class="fixed top-14 left-0 right-0 h-1 bg-bg-secondary z-40">
                <div
                    class="h-full bg-accent transition-all duration-200"
                    style={{ width: `${((currentPage.value + 1) / images.length) * 100}%` }}
                />
            </div>

            {/* Settings Modal */}
            {showSettings.value && (
                <ReaderSettings onClose$={() => showSettings.value = false} />
            )}
        </div>
    );
});

