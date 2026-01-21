// Genre Hub Page - Browse by genre with popular genre grid
import { component$ } from '@builder.io/qwik';
import { Link } from '@builder.io/qwik-city';
import { GENRES } from '~/lib/api/aggregator';
import { IconCompass, IconTrendingUp } from '~/components/Icons';

// Genre card colors for visual appeal
const genreColors: Record<string, string> = {
    'Action': 'from-red-500 to-orange-500',
    'Adventure': 'from-green-500 to-emerald-500',
    'Comedy': 'from-yellow-400 to-amber-500',
    'Drama': 'from-purple-500 to-pink-500',
    'Fantasy': 'from-indigo-500 to-purple-500',
    'Horror': 'from-gray-700 to-gray-900',
    'Mystery': 'from-slate-600 to-slate-800',
    'Romance': 'from-pink-400 to-rose-500',
    'Sci-Fi': 'from-cyan-500 to-blue-500',
    'Slice of Life': 'from-teal-400 to-green-400',
    'Sports': 'from-orange-500 to-red-500',
    'Supernatural': 'from-violet-500 to-purple-600',
    'Thriller': 'from-gray-800 to-black',
    'Martial Arts': 'from-amber-600 to-orange-600',
    'Magic': 'from-blue-400 to-indigo-500',
    'Isekai': 'from-emerald-500 to-teal-500',
    'Harem': 'from-pink-500 to-fuchsia-500',
    'Historical': 'from-amber-700 to-yellow-600',
    'Psychological': 'from-gray-600 to-indigo-600',
    'School Life': 'from-blue-400 to-sky-500',
};

export default component$(() => {
    // Popular genres shown first
    const popularGenres = GENRES.filter(g =>
        ['Action', 'Adventure', 'Romance', 'Fantasy', 'Comedy', 'Drama', 'Horror', 'Mystery', 'Sci-Fi', 'Supernatural', 'Martial Arts', 'Slice of Life'].includes(g.name)
    );

    const otherGenres = GENRES.filter(g => !popularGenres.includes(g));

    return (
        <div class="container-page py-6">
            {/* Header */}
            <div class="flex items-center gap-3 mb-6">
                <IconCompass class="w-8 h-8 text-accent" />
                <h1 class="title-section">Browse by Genre</h1>
            </div>

            {/* Helpful Info */}
            <p class="text-text-muted mb-6">
                Discover manga and manhwa by genre. Click a genre to see all titles.
            </p>

            {/* Popular Genres Grid */}
            <section class="mb-10">
                <h2 class="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                    <IconTrendingUp class="w-5 h-5 text-accent" />
                    Popular Genres
                </h2>
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {popularGenres.map(genre => (
                        <Link
                            key={genre.id}
                            href={`/browse?genre=${genre.id}`}
                            class={`block p-6 rounded-xl bg-gradient-to-br ${genreColors[genre.name] || 'from-accent to-accent/70'} text-white font-semibold text-center transition-transform hover:scale-105 hover:shadow-lg hover:shadow-accent/20`}
                        >
                            {genre.name}
                        </Link>
                    ))}
                </div>
            </section>

            {/* All Genres */}
            <section>
                <h2 class="text-lg font-semibold text-text mb-4">All Genres</h2>
                <div class="flex flex-wrap gap-2">
                    {GENRES.map(genre => (
                        <Link
                            key={genre.id}
                            href={`/browse?genre=${genre.id}`}
                            class="px-4 py-2 bg-bg-elevated hover:bg-accent/20 text-text hover:text-accent rounded-full text-sm transition-colors"
                        >
                            {genre.name}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Quick Links */}
            <section class="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                    href="/browse?type=manga"
                    class="p-6 card card-hover text-center"
                >
                    <h3 class="text-lg font-semibold text-text mb-1">Manga</h3>
                    <p class="text-sm text-text-muted">Japanese comics</p>
                </Link>
                <Link
                    href="/browse?type=manhwa"
                    class="p-6 card card-hover text-center"
                >
                    <h3 class="text-lg font-semibold text-text mb-1">Manhwa</h3>
                    <p class="text-sm text-text-muted">Korean webtoons</p>
                </Link>
                <Link
                    href="/browse?type=manhua"
                    class="p-6 card card-hover text-center"
                >
                    <h3 class="text-lg font-semibold text-text mb-1">Manhua</h3>
                    <p class="text-sm text-text-muted">Chinese comics</p>
                </Link>
            </section>
        </div>
    );
});
