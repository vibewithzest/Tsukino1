// Theme Switcher Component - Dropdown to change themes
import { component$, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { themes, getCurrentTheme, setTheme, type ThemeName } from '~/lib/themes';

export const ThemeSwitcher = component$(() => {
    const currentTheme = useSignal<ThemeName>('default');
    const isOpen = useSignal(false);

    useVisibleTask$(() => {
        currentTheme.value = getCurrentTheme();
    });

    const changeTheme = $((themeName: ThemeName) => {
        setTheme(themeName);
        currentTheme.value = themeName;
        isOpen.value = false;
    });

    return (
        <div class="relative">
            <button
                class="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-elevated hover:bg-accent/10 transition-colors"
                onClick$={() => isOpen.value = !isOpen.value}
            >
                <svg class="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                <span class="hidden sm:inline text-sm text-text">{themes[currentTheme.value].label}</span>
                <svg class={`w-4 h-4 text-text-muted transition-transform ${isOpen.value ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen.value && (
                <div class="absolute right-0 mt-2 w-56 bg-bg-elevated border border-border rounded-lg shadow-xl z-50">
                    {Object.values(themes).map(theme => (
                        <button
                            key={theme.name}
                            class={`w-full px-4 py-3 flex items-center gap-3 hover:bg-accent/10 transition-colors first:rounded-t-lg last:rounded-b-lg ${currentTheme.value === theme.name ? 'bg-accent/20' : ''
                                }`}
                            onClick$={() => changeTheme(theme.name)}
                        >
                            {/* Color Preview */}
                            <div class="flex gap-1">
                                <div class="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.bgPrimary }} />
                                <div class="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
                            </div>
                            <div class="text-left">
                                <div class="text-sm font-medium text-text">{theme.label}</div>
                                <div class="text-xs text-text-muted">{theme.description}</div>
                            </div>
                            {currentTheme.value === theme.name && (
                                <svg class="w-4 h-4 text-accent ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
});

export default ThemeSwitcher;
