// Manga Detail Page - Rich metadata display like Kagane/Comix.to
import { component$, Resource, Slot, useSignal, $ } from '@builder.io/qwik';
import { routeLoader$, Link } from '@builder.io/qwik-city';
import * as aggregator from '~/lib/api/aggregator';
import type { Manga, Chapter } from '~/lib/types';
import { IconBook, IconStar, IconUsers, IconEye, IconClock, IconChevronLeft, IconChevronDown, IconBookmark, IconPlay, IconUser, IconLink, IconSearch } from '~/components/Icons';
import { Comments } from '~/components/Comments';
import { Recommendations } from '~/components/Recommendations';

export const useMangaDetails = routeLoader$(async ({ params }) => {
    const manga = await aggregator.getMangaDetails(params.id);
    return manga;
});

export default component$(() => {
    const manga = useMangaDetails();

    return (
        <Resource
            value={manga}
            onPending={() => <DetailsSkeleton />}
            onResolved={(data: Manga | null) => (
                data ? <MangaDetails manga={data} /> : <NotFound />
            )}
        />
    );
});

const MangaDetails = component$(({ manga }: { manga: Manga }) => {
    const proxyUrl = `/api/proxy?url=${encodeURIComponent(manga.cover)}`;

    return (
        <div class="min-h-screen">
            {/* Hero Section with blurred background */}
            <div class="relative h-64 md:h-80 overflow-hidden">
                <div
                    class="absolute inset-0 bg-cover bg-center blur-xl scale-110 opacity-30"
                    style={{ backgroundImage: `url(${proxyUrl})` }}
                />
                <div class="absolute inset-0 bg-gradient-to-b from-transparent to-bg-primary" />
            </div>

            <div class="container-page -mt-32 relative z-10">
                <div class="flex flex-col lg:flex-row gap-8">
                    {/* Left Column: Cover + Metadata Sidebar */}
                    <div class="w-full lg:w-72 flex-shrink-0">
                        {/* Cover */}
                        <div class="w-48 lg:w-full mx-auto lg:mx-0">
                            <img
                                src={proxyUrl}
                                alt={manga.title}
                                class="w-full rounded-xl shadow-2xl shadow-accent/10"
                                width={280}
                                height={400}
                            />
                        </div>

                        {/* Metadata Sidebar - Kagane/Comix Style */}
                        <div class="mt-6 space-y-3 text-sm">
                            {/* Rating */}
                            {manga.rating && manga.rating !== 'N/A' && (
                                <MetaRow label="Score" icon={<IconStar class="w-4 h-4 text-yellow-500" />}>
                                    <span class="text-yellow-500 font-bold">{manga.rating}</span>
                                </MetaRow>
                            )}

                            {/* Follows/Views */}
                            {manga.views && manga.views !== 'N/A' && (
                                <MetaRow label="Followed" icon={<IconEye class="w-4 h-4" />}>
                                    {manga.views} users
                                </MetaRow>
                            )}

                            {/* Type (Manga/Manhwa/Manhua) */}
                            {manga.type && (
                                <MetaRow label="Type" icon={<IconBook class="w-4 h-4" />}>
                                    <span class="text-accent">{manga.type}</span>
                                </MetaRow>
                            )}

                            {/* Demographics */}
                            {manga.demographics && (
                                <MetaRow label="Demographics" icon={<IconUsers class="w-4 h-4" />}>
                                    {manga.demographics}
                                </MetaRow>
                            )}

                            {/* Status */}
                            {manga.status && (
                                <MetaRow label="Status" icon={<IconClock class="w-4 h-4" />}>
                                    <span class={manga.status === 'Completed' ? 'text-green-400' : 'text-accent'}>
                                        {manga.status}
                                    </span>
                                </MetaRow>
                            )}

                            {/* Authors */}
                            {manga.authors && manga.authors.length > 0 && (
                                <MetaRow label="Authors" icon={<IconUser class="w-4 h-4" />}>
                                    <span class="text-accent">{manga.authors.join(', ')}</span>
                                </MetaRow>
                            )}

                            {/* Artists */}
                            {manga.artists && manga.artists.length > 0 && (
                                <MetaRow label="Artists" icon={<IconUser class="w-4 h-4" />}>
                                    {manga.artists.join(', ')}
                                </MetaRow>
                            )}

                            {/* Original Language */}
                            {manga.originalLanguage && (
                                <MetaRow label="Original" icon={<IconBook class="w-4 h-4" />}>
                                    {manga.originalLanguage}
                                </MetaRow>
                            )}

                            {/* Year */}
                            {manga.year && (
                                <MetaRow label="Year" icon={<IconClock class="w-4 h-4" />}>
                                    {manga.year}
                                </MetaRow>
                            )}

                            {/* Genres */}
                            {manga.genres && manga.genres.length > 0 && (
                                <div class="pt-2 border-t border-border">
                                    <p class="text-text-muted mb-2">Genres</p>
                                    <div class="flex flex-wrap gap-1">
                                        {manga.genres.map((genre) => (
                                            <span key={genre} class="px-2 py-0.5 text-xs bg-accent/20 text-accent rounded">
                                                {genre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Themes */}
                            {manga.themes && manga.themes.length > 0 && (
                                <div class="pt-2 border-t border-border">
                                    <p class="text-text-muted mb-2">Themes</p>
                                    <div class="flex flex-wrap gap-1">
                                        {manga.themes.map((theme) => (
                                            <span key={theme} class="px-2 py-0.5 text-xs bg-bg-elevated text-text-muted rounded">
                                                {theme}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Alt Titles */}
                            {manga.altTitles && manga.altTitles.length > 0 && (
                                <div class="pt-2 border-t border-border">
                                    <p class="text-text-muted mb-1 text-xs">Alternative Titles</p>
                                    <p class="text-xs text-text-muted/70 leading-relaxed">
                                        {manga.altTitles.slice(0, 3).join(' / ')}
                                    </p>
                                </div>
                            )}

                            {/* Sources */}
                            {manga.sources && manga.sources.length > 0 && (
                                <div class="pt-2 border-t border-border">
                                    <p class="text-text-muted mb-2">Sources</p>
                                    <div class="flex flex-wrap gap-1">
                                        {manga.sources.slice(0, 5).map((src) => (
                                            <span key={src.name} class="px-2 py-0.5 text-xs bg-purple-500/20 text-purple-400 rounded">
                                                {src.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Title, Synopsis, Chapters */}
                    <div class="flex-1">
                        <h1 class="title-hero text-2xl md:text-4xl mb-4">{manga.title}</h1>

                        {/* Quick badges (mobile) */}
                        <div class="flex flex-wrap gap-2 mb-4 lg:hidden">
                            {manga.status && (
                                <span class="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm">
                                    {manga.status}
                                </span>
                            )}
                            {manga.type && (
                                <span class="px-3 py-1 bg-bg-elevated text-text-muted rounded-full text-sm">
                                    {manga.type}
                                </span>
                            )}
                        </div>

                        {/* Synopsis */}
                        <div class="mb-6">
                            <h3 class="text-text-muted text-sm mb-2">Synopsis</h3>
                            <p class="text-body leading-relaxed">
                                {manga.synopsis || 'No description available.'}
                            </p>
                        </div>

                        {/* Action Buttons + Share */}
                        <div class="flex flex-wrap items-center gap-3 mb-8">
                            {manga.chapters.length > 0 && (
                                <Link
                                    href={`/manga/${manga.id}/read/${manga.chapters[manga.chapters.length - 1].id}`}
                                    class="btn-primary inline-flex items-center gap-2"
                                >
                                    <IconPlay class="w-4 h-4" />
                                    Start Reading
                                </Link>
                            )}
                            <button class="btn-ghost inline-flex items-center gap-2">
                                <IconBookmark class="w-4 h-4" />
                                Bookmark
                            </button>

                            {/* Share Buttons */}
                            <ShareButtons mangaId={manga.id} title={manga.title} />
                        </div>

                        {/* Chapter List */}
                        <section>
                            <h2 class="title-section flex items-center gap-3 mb-4">
                                <IconBook class="w-5 h-5 text-accent" />
                                Chapters ({manga.chapters.length})
                            </h2>
                            <ChapterList chapters={manga.chapters} mangaId={manga.id} />
                        </section>

                        {/* Recommendations Section */}
                        <section class="mt-10">
                            <Recommendations mangaId={manga.id} />
                        </section>

                        {/* Comments Section */}
                        <section class="mt-10">
                            <Comments mangaId={manga.id} />
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
});

// Share Buttons Component
const ShareButtons = component$<{ mangaId: string; title: string }>(({ mangaId, title }) => {
    const copied = useSignal(false);

    const copyLink = $(() => {
        const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/manga/${mangaId}`;
        navigator.clipboard.writeText(url);
        copied.value = true;
        setTimeout(() => copied.value = false, 2000);
    });

    const shareTwitter = $(() => {
        const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/manga/${mangaId}`;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${title} on Tsukino!`)}&url=${encodeURIComponent(url)}`, '_blank');
    });

    return (
        <div class="flex items-center gap-2 ml-auto">
            <button
                class="btn-ghost p-2 text-text-muted hover:text-accent"
                onClick$={copyLink}
                title="Copy Link"
            >
                {copied.value ? (
                    <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <IconLink class="w-4 h-4" />
                )}
            </button>
            <button
                class="btn-ghost p-2 text-text-muted hover:text-[#1DA1F2]"
                onClick$={shareTwitter}
                title="Share on Twitter/X"
            >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
            </button>
            <button
                class="btn-ghost p-2 text-text-muted hover:text-[#5865F2]"
                title="Share on Discord"
            >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
            </button>
        </div>
    );
});

// Metadata Row Component - Uses Slot for Qwik content projection
const MetaRow = component$(({ label, icon }: { label: string; icon?: any }) => (
    <div class="flex items-start gap-2">
        <span class="text-text-muted w-24 flex items-center gap-1 flex-shrink-0">
            {icon}
            {label}
        </span>
        <span class="text-text flex-1"><Slot /></span>
    </div>
));

// Helper function - must be outside component for Qwik serialization
const extractChapterNumber = (ch: Chapter): string => {
    // Try number field first
    if (ch.number && ch.number !== '0') return ch.number;

    // Extract from title - match patterns like "Chapter 6", "Ch. 6", "Ch.6", "#6", "- 6"
    const match = ch.title.match(/(?:chapter|ch\.?|#|-)\s*(\d+(?:\.\d+)?)/i);
    if (match) return match[1];

    // Try just finding any number
    const numMatch = ch.title.match(/\d+(?:\.\d+)?/);
    return numMatch ? numMatch[0] : '';
};

// Enhanced Chapter List with Exact Search and Page Pagination
const ChapterList = component$(({ chapters, mangaId }: { chapters: Chapter[]; mangaId: string }) => {
    const searchQuery = useSignal('');
    const currentPage = useSignal(1);
    const jumpToChapter = useSignal('');
    const itemsPerPage = 20;

    if (!chapters.length) {
        return <p class="text-text-muted">No chapters available.</p>;
    }

    // Improved filtering: exact match for numbers, partial for text
    const filteredChapters = chapters.filter(ch => {
        if (searchQuery.value === '') return true;

        const query = searchQuery.value.trim().toLowerCase();
        const chapterNum = extractChapterNumber(ch);

        // If query is a pure number, do exact match on the number
        if (/^\d+(?:\.\d+)?$/.test(query)) {
            // Exact match
            if (chapterNum === query) return true;
            // Match with decimal (6 matches 6.0, 6.1, 6.2, etc.)
            if (chapterNum.startsWith(query + '.')) return true;
            return false;
        }

        // Otherwise do partial text match on title
        return ch.title.toLowerCase().includes(query);
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredChapters.length / itemsPerPage);
    const startIndex = (currentPage.value - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredChapters.length);
    const displayedChapters = filteredChapters.slice(startIndex, endIndex);

    // Generate page numbers to display
    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const total = totalPages;
        const current = currentPage.value;

        if (total <= 7) {
            for (let i = 1; i <= total; i++) pages.push(i);
        } else {
            if (current <= 3) {
                pages.push(1, 2, 3, 4, 5, '...', total);
            } else if (current >= total - 2) {
                pages.push(1, '...', total - 4, total - 3, total - 2, total - 1, total);
            } else {
                pages.push(1, '...', current - 1, current, current + 1, '...', total);
            }
        }
        return pages;
    };

    // Jump to exact chapter number
    const handleJump = $(() => {
        const num = jumpToChapter.value.trim();
        if (!num) return;

        // Find chapter by extracted number
        const chapter = chapters.find(ch => {
            const chNum = extractChapterNumber(ch);
            return chNum === num || chNum === num + '.0';
        });

        if (chapter) {
            window.location.href = `/manga/${mangaId}/read/${chapter.id}`;
        } else {
            // Alert user if not found
            alert(`Chapter ${num} not found`);
        }
    });

    return (
        <div class="space-y-4">
            {/* Search and Jump Controls */}
            <div class="flex flex-col sm:flex-row gap-3">
                {/* Chapter Search */}
                <div class="relative flex-1">
                    <IconSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search chapters (type number for exact match)..."
                        class="w-full pl-10 pr-4 py-2 bg-bg-elevated border border-border rounded-lg text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
                        value={searchQuery.value}
                        onInput$={(e) => {
                            searchQuery.value = (e.target as HTMLInputElement).value;
                            currentPage.value = 1; // Reset to first page on search
                        }}
                    />
                </div>

                {/* Jump to Chapter */}
                <div class="flex gap-2">
                    <input
                        type="number"
                        placeholder="Ch. #"
                        class="w-20 px-3 py-2 bg-bg-elevated border border-border rounded-lg text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent"
                        value={jumpToChapter.value}
                        onInput$={(e) => jumpToChapter.value = (e.target as HTMLInputElement).value}
                        onKeyDown$={(e) => e.key === 'Enter' && handleJump()}
                    />
                    <button class="btn-ghost px-3" onClick$={handleJump}>
                        Go
                    </button>
                </div>
            </div>

            {/* Results info - Showing X to Y of Z items */}
            <p class="text-xs text-text-muted">
                Showing {startIndex + 1} to {endIndex} of {filteredChapters.length} items
            </p>

            {/* Chapter Cards */}
            <div class="grid gap-2">
                {displayedChapters.map((chapter) => (
                    <Link
                        key={chapter.id}
                        href={`/manga/${mangaId}/read/${chapter.id}`}
                        class="flex items-center justify-between p-3 card card-hover group text-sm"
                    >
                        <div class="flex items-center gap-3">
                            <IconBook class="w-4 h-4 text-text-muted group-hover:text-accent transition-colors" />
                            <span class="font-medium text-text group-hover:text-accent transition-colors">
                                {chapter.title}
                            </span>
                            {chapter.scanlator && (
                                <span class="text-xs text-text-muted bg-bg-elevated px-2 py-0.5 rounded">
                                    {chapter.scanlator}
                                </span>
                            )}
                        </div>
                        <span class="text-xs text-text-muted flex items-center gap-1">
                            <IconClock class="w-3 h-3" />
                            {chapter.date}
                        </span>
                    </Link>
                ))}
            </div>

            {/* Page Number Pagination */}
            {totalPages > 1 && (
                <div class="flex items-center justify-center gap-1 flex-wrap">
                    {/* Prev Button */}
                    <button
                        class="px-3 py-2 text-sm rounded-lg bg-bg-elevated text-text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed"
                        disabled={currentPage.value === 1}
                        onClick$={() => currentPage.value--}
                    >
                        ← Prev
                    </button>

                    {/* Page Numbers */}
                    {getPageNumbers().map((page, idx) => (
                        page === '...' ? (
                            <span key={`ellipsis-${idx}`} class="px-2 text-text-muted">...</span>
                        ) : (
                            <button
                                key={page}
                                class={`w-10 h-10 text-sm rounded-lg transition-colors ${currentPage.value === page
                                    ? 'bg-accent text-white font-bold'
                                    : 'bg-bg-elevated text-text-muted hover:text-text hover:bg-accent/20'
                                    }`}
                                onClick$={() => currentPage.value = page as number}
                            >
                                {page}
                            </button>
                        )
                    ))}

                    {/* Next Button */}
                    <button
                        class="px-3 py-2 text-sm rounded-lg bg-bg-elevated text-text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed"
                        disabled={currentPage.value === totalPages}
                        onClick$={() => currentPage.value++}
                    >
                        Next →
                    </button>
                </div>
            )}

            {filteredChapters.length === 0 && searchQuery.value && (
                <p class="text-center py-4 text-text-muted">
                    No chapters match "{searchQuery.value}"
                </p>
            )}
        </div>
    );
});

const DetailsSkeleton = component$(() => (
    <div class="container-page py-8">
        <div class="flex flex-col lg:flex-row gap-8">
            <div class="w-48 lg:w-72 flex-shrink-0 mx-auto lg:mx-0">
                <div class="h-80 skeleton rounded-xl" />
                <div class="mt-4 space-y-2">
                    <div class="h-4 skeleton rounded" />
                    <div class="h-4 skeleton rounded w-2/3" />
                    <div class="h-4 skeleton rounded w-1/2" />
                </div>
            </div>
            <div class="flex-1 space-y-4">
                <div class="h-10 w-2/3 skeleton rounded" />
                <div class="h-4 w-1/3 skeleton rounded" />
                <div class="h-32 skeleton rounded" />
            </div>
        </div>
    </div>
));

const NotFound = component$(() => (
    <div class="container-page py-16 text-center">
        <IconBook class="w-16 h-16 text-text-muted mx-auto mb-4" />
        <h1 class="title-section mb-4">Manga Not Found</h1>
        <p class="text-text-muted mb-8">The manga you're looking for doesn't exist or was removed.</p>
        <Link href="/" class="btn-primary inline-flex items-center gap-2">
            <IconChevronLeft class="w-4 h-4" />
            Back to Home
        </Link>
    </div>
));
