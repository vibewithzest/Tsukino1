// Header Component - Minimal Wa-Modern navigation with Browse and Trending
import { component$ } from '@builder.io/qwik';
import { Link, useLocation } from '@builder.io/qwik-city';
import { IconSearch, IconBook, IconHome, IconCompass, IconTrendingUp, IconFilter, IconUser } from './Icons';
import { ThemeSwitcher } from './ThemeSwitcher';

export const Header = component$(() => {
    const loc = useLocation();

    const isActive = (path: string) => loc.url.pathname === path || loc.url.pathname.startsWith(path + '/');

    return (
        <header class="sticky top-0 z-50 bg-bg-primary/80 backdrop-blur-xl border-b border-border">
            <nav class="container-page h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" class="flex items-center gap-2 group">
                    <IconBook class="w-6 h-6 text-accent" />
                    <span class="text-xl font-bold text-text group-hover:text-accent transition-colors">
                        月野
                    </span>
                    <span class="text-sm text-text-muted hidden sm:inline">Tsukino</span>
                </Link>

                {/* Navigation */}
                <div class="hidden md:flex items-center gap-1">
                    <NavLink href="/" icon={<IconHome class="w-4 h-4" />} label="Home" active={isActive('/')} />
                    <NavLink href="/browse" icon={<IconCompass class="w-4 h-4" />} label="Browse" active={isActive('/browse')} />
                    <NavLink href="/genres" icon={<IconBook class="w-4 h-4" />} label="Genres" active={isActive('/genres')} />
                    <NavLink href="/trending" icon={<IconTrendingUp class="w-4 h-4" />} label="Trending" active={isActive('/trending')} />
                    <NavLink href="/search" icon={<IconSearch class="w-4 h-4" />} label="Search" active={isActive('/search')} />
                </div>

                {/* Right Side: Theme + Profile */}
                <div class="flex items-center gap-2">
                    <ThemeSwitcher />

                    {/* Profile Link */}
                    <Link
                        href="/profile"
                        class="w-10 h-10 flex items-center justify-center rounded-lg bg-bg-elevated hover:bg-accent/10 transition-colors"
                        aria-label="Profile"
                    >
                        <IconUser class="w-5 h-5 text-text-muted" />
                    </Link>

                    {/* Mobile Menu */}
                    <Link
                        href="/browse"
                        class="w-10 h-10 flex items-center justify-center rounded-lg bg-bg-elevated hover:bg-accent/10 transition-colors md:hidden"
                        aria-label="Browse"
                    >
                        <IconFilter class="w-5 h-5 text-text-muted" />
                    </Link>
                </div>
            </nav>
        </header>
    );
});

// Navigation Link Component
const NavLink = component$<{ href: string; icon: any; label: string; active: boolean }>(
    ({ href, icon, label, active }) => (
        <Link
            href={href}
            class={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-all ${active
                ? 'bg-accent/10 text-accent font-medium'
                : 'text-text-muted hover:text-text hover:bg-bg-elevated'
                }`}
        >
            {icon}
            <span class="hidden md:inline">{label}</span>
        </Link>
    )
);
