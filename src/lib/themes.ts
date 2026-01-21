// Theme System - 4 Themes for Tsukino
// Default, Tokyo Night (violet), Tokyo Night Storm (very dark), Tokyo Day (light blue)

export type ThemeName = 'default' | 'tokyo-night' | 'tokyo-storm' | 'tokyo-day';

export interface Theme {
    name: ThemeName;
    label: string;
    description: string;
    colors: {
        bgPrimary: string;
        bgSecondary: string;
        bgElevated: string;
        text: string;
        textMuted: string;
        accent: string;
        accentDark: string;
        border: string;
    };
}

export const themes: Record<ThemeName, Theme> = {
    'default': {
        name: 'default',
        label: 'Tsukino Dark',
        description: 'Original dark theme with red accent',
        colors: {
            bgPrimary: '#0a0a0f',
            bgSecondary: '#12121a',
            bgElevated: '#1a1a24',
            text: '#e4e4e7',
            textMuted: '#71717a',
            accent: '#dc2626',
            accentDark: '#b91c1c',
            border: '#27272a',
        }
    },
    'tokyo-night': {
        name: 'tokyo-night',
        label: 'Tokyo Night',
        description: 'Purple/violet aesthetic',
        colors: {
            bgPrimary: '#1a1b26',
            bgSecondary: '#1f2335',
            bgElevated: '#24283b',
            text: '#c0caf5',
            textMuted: '#565f89',
            accent: '#bb9af7',
            accentDark: '#9d7cd8',
            border: '#292e42',
        }
    },
    'tokyo-storm': {
        name: 'tokyo-storm',
        label: 'Tokyo Night Storm',
        description: 'Very dark, deep blacks',
        colors: {
            bgPrimary: '#0d0d14',
            bgSecondary: '#12121a',
            bgElevated: '#1a1a24',
            text: '#a9b1d6',
            textMuted: '#414868',
            accent: '#7aa2f7',
            accentDark: '#5879c7',
            border: '#1e2030',
        }
    },
    'tokyo-day': {
        name: 'tokyo-day',
        label: 'Tokyo Day',
        description: 'Light theme with blue accent',
        colors: {
            bgPrimary: '#e1e2e7',
            bgSecondary: '#d5d6db',
            bgElevated: '#ffffff',
            text: '#343b59',
            textMuted: '#6172b0',
            accent: '#2e7de9',
            accentDark: '#1a5fb4',
            border: '#c8c9ce',
        }
    }
};

// Get current theme from localStorage
export function getCurrentTheme(): ThemeName {
    if (typeof window === 'undefined') return 'default';
    return (localStorage.getItem('tsukino_theme') as ThemeName) || 'default';
}

// Set theme
export function setTheme(themeName: ThemeName): void {
    if (typeof window === 'undefined') return;

    localStorage.setItem('tsukino_theme', themeName);
    applyTheme(themeName);
}

// Apply theme CSS variables
export function applyTheme(themeName: ThemeName): void {
    if (typeof document === 'undefined') return;

    const theme = themes[themeName];
    const root = document.documentElement;

    root.setAttribute('data-theme', themeName);

    // Apply CSS variables
    root.style.setProperty('--bg-primary', theme.colors.bgPrimary);
    root.style.setProperty('--bg-secondary', theme.colors.bgSecondary);
    root.style.setProperty('--bg-elevated', theme.colors.bgElevated);
    root.style.setProperty('--text', theme.colors.text);
    root.style.setProperty('--text-muted', theme.colors.textMuted);
    root.style.setProperty('--accent', theme.colors.accent);
    root.style.setProperty('--accent-dark', theme.colors.accentDark);
    root.style.setProperty('--border', theme.colors.border);
}

// Initialize theme on page load
export function initializeTheme(): void {
    const theme = getCurrentTheme();
    applyTheme(theme);
}
