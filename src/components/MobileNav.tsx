// Mobile Bottom Navigation - iOS/Android friendly navigation bar
import { component$ } from '@builder.io/qwik';
import { Link, useLocation } from '@builder.io/qwik-city';
import { IconHome, IconCompass, IconSearch, IconUser, IconBookmark } from './Icons';

export const MobileNav = component$(() => {
    const loc = useLocation();

    const isActive = (path: string) => {
        if (path === '/') return loc.url.pathname === '/';
        return loc.url.pathname.startsWith(path);
    };

    const navItems = [
        { href: '/', icon: IconHome, label: 'Home' },
        { href: '/browse', icon: IconCompass, label: 'Browse' },
        { href: '/search', icon: IconSearch, label: 'Search' },
        { href: '/profile', icon: IconUser, label: 'Profile' },
    ];

    return (
        <nav class="fixed bottom-0 left-0 right-0 z-50 bg-bg-secondary/95 backdrop-blur-xl border-t border-border md:hidden safe-area-bottom">
            <div class="flex items-center justify-around h-16 px-2">
                {navItems.map(({ href, icon: Icon, label }) => (
                    <Link
                        key={href}
                        href={href}
                        class={`flex flex-col items-center justify-center w-16 h-full transition-colors ${isActive(href)
                                ? 'text-accent'
                                : 'text-text-muted hover:text-text'
                            }`}
                    >
                        <Icon class="w-5 h-5" />
                        <span class="text-xs mt-1">{label}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
});

export default MobileNav;
