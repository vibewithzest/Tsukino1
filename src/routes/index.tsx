// Homepage - Trending and Latest manga sections
import { component$, Resource } from '@builder.io/qwik';
import { routeLoader$ } from '@builder.io/qwik-city';
import { MangaGrid } from '~/components/MangaGrid';
import { ContinueReading } from '~/components/ContinueReading';
import * as aggregator from '~/lib/api/aggregator';
import type { SearchResult } from '~/lib/types';
import { IconTrendingUp, IconClock, IconCompass, IconArrowRight } from '~/components/Icons';

// Server-side data loading
export const useTrending = routeLoader$(async () => {
  try {
    return await aggregator.getTrending();
  } catch (e) {
    console.error('Failed to load trending:', e);
    return [];
  }
});

export const useLatest = routeLoader$(async () => {
  try {
    return await aggregator.getLatest();
  } catch (e) {
    console.error('Failed to load latest:', e);
    return [];
  }
});

export default component$(() => {
  const trending = useTrending();
  const latest = useLatest();

  return (
    <div class="container-page py-8">
      {/* Hero Section */}
      <section class="mb-12 text-center">
        <h1 class="title-hero mb-4">
          <span class="text-accent">月野</span> Tsukino
        </h1>
        <p class="text-body max-w-xl mx-auto">
          Ultra-fast manga reading with Wa-Modern design.
          Aggregated from multiple sources for the best experience.
        </p>
      </section>

      {/* Continue Reading Section (client-side) */}
      <ContinueReading />

      {/* Trending Section */}
      <section class="mb-12">
        <div class="flex items-center justify-between mb-6">
          <h2 class="title-section flex items-center gap-3">
            <IconTrendingUp class="w-6 h-6 text-accent" />
            Trending
          </h2>
          <a href="/search?sort=trending" class="flex items-center gap-1 text-sm text-accent hover:underline">
            View all
            <IconArrowRight class="w-4 h-4" />
          </a>
        </div>
        <Resource
          value={trending}
          onPending={() => <MangaGrid items={[]} loading />}
          onResolved={(items: SearchResult[]) => <MangaGrid items={items.slice(0, 12)} />}
        />
      </section>

      {/* Latest Updates Section */}
      <section class="mb-12">
        <div class="flex items-center justify-between mb-6">
          <h2 class="title-section flex items-center gap-3">
            <IconClock class="w-6 h-6 text-accent" />
            Latest Updates
          </h2>
          <a href="/search?sort=latest" class="flex items-center gap-1 text-sm text-accent hover:underline">
            View all
            <IconArrowRight class="w-4 h-4" />
          </a>
        </div>
        <Resource
          value={latest}
          onPending={() => <MangaGrid items={[]} loading />}
          onResolved={(items: SearchResult[]) => <MangaGrid items={items.slice(0, 12)} />}
        />
      </section>

      {/* Quick Genre Links */}
      <section>
        <h2 class="title-section flex items-center gap-3 mb-6">
          <IconCompass class="w-6 h-6 text-accent" />
          Browse by Genre
        </h2>
        <div class="flex flex-wrap gap-3">
          {['Action', 'Romance', 'Fantasy', 'Comedy', 'Drama', 'Isekai', 'Horror', 'Sci-Fi'].map((genre) => (
            <a
              key={genre}
              href={`/search?genre=${genre.toLowerCase()}`}
              class="px-4 py-2 card card-hover text-sm text-text-muted hover:text-text"
            >
              {genre}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
});
