// Layout Component - Wraps all pages with Header and Mobile Nav
import { component$, Slot } from '@builder.io/qwik';
import { Header } from '~/components/Header';
import { MobileNav } from '~/components/MobileNav';

export default component$(() => {
    return (
        <>
            <Header />
            <main class="min-h-screen pt-4 md:pt-6 pb-20 md:pb-0">
                <Slot />
            </main>
            <footer class="border-t border-border py-8 mt-16 pb-24 md:pb-8">
                <div class="container-page text-center text-text-muted text-sm">
                    <p>月野 Tsukino — Ultra-Fast Manga Reader</p>
                    <p class="mt-2 text-xs">Built with Qwik City + Wa-Modern Design</p>
                </div>
            </footer>
            {/* Mobile Bottom Navigation */}
            <MobileNav />
        </>
    );
});

