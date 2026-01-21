// Reader Settings Component - Customization panel for reading experience
import { component$, useSignal, useVisibleTask$, $, type PropFunction } from '@builder.io/qwik';
import { getPreferences, updatePreferences, type UserPreferences } from '~/lib/user';

interface ReaderSettingsProps {
    onClose$?: PropFunction<() => void>;
}

export const ReaderSettings = component$<ReaderSettingsProps>(({ onClose$ }) => {
    const prefs = useSignal<UserPreferences | null>(null);

    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(() => {
        prefs.value = getPreferences();
    });

    const updatePref = $(<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
        if (!prefs.value) return;
        prefs.value = { ...prefs.value, [key]: value };
        updatePreferences({ [key]: value });
    });

    if (!prefs.value) return null;

    return (
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div class="bg-bg-secondary border border-border rounded-2xl w-full max-w-md max-h-[90vh] overflow-auto">
                {/* Header */}
                <div class="flex items-center justify-between p-4 border-b border-border">
                    <h2 class="text-lg font-bold text-text">Reading Settings</h2>
                    <button class="p-2 hover:bg-bg-elevated rounded-lg" onClick$={onClose$}>
                        <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Settings Content */}
                <div class="p-4 space-y-6">
                    {/* Reading Direction */}
                    <div>
                        <label class="block text-sm font-medium text-text mb-2">Reading Direction</label>
                        <div class="grid grid-cols-3 gap-2">
                            {[
                                { value: 'ltr', label: 'Left→Right' },
                                { value: 'rtl', label: 'Right→Left' },
                                { value: 'vertical', label: 'Vertical' },
                            ].map(opt => (
                                <button
                                    key={opt.value}
                                    class={`px-3 py-2 text-sm rounded-lg transition-colors ${prefs.value?.readingDirection === opt.value
                                        ? 'bg-accent text-white'
                                        : 'bg-bg-elevated text-text-muted hover:text-text'
                                        }`}
                                    onClick$={() => updatePref('readingDirection', opt.value as any)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Page Fit Mode */}
                    <div>
                        <label class="block text-sm font-medium text-text mb-2">Page Fit</label>
                        <div class="grid grid-cols-3 gap-2">
                            {[
                                { value: 'width', label: 'Fit Width' },
                                { value: 'height', label: 'Fit Height' },
                                { value: 'original', label: 'Original' },
                            ].map(opt => (
                                <button
                                    key={opt.value}
                                    class={`px-3 py-2 text-sm rounded-lg transition-colors ${prefs.value?.pageFit === opt.value
                                        ? 'bg-accent text-white'
                                        : 'bg-bg-elevated text-text-muted hover:text-text'
                                        }`}
                                    onClick$={() => updatePref('pageFit', opt.value as any)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Image Quality */}
                    <div>
                        <label class="block text-sm font-medium text-text mb-2">Image Quality</label>
                        <div class="grid grid-cols-4 gap-2">
                            {[
                                { value: 'low', label: 'Low' },
                                { value: 'medium', label: 'Med' },
                                { value: 'high', label: 'High' },
                                { value: 'original', label: 'Max' },
                            ].map(opt => (
                                <button
                                    key={opt.value}
                                    class={`px-2 py-2 text-sm rounded-lg transition-colors ${prefs.value?.imageQuality === opt.value
                                        ? 'bg-accent text-white'
                                        : 'bg-bg-elevated text-text-muted hover:text-text'
                                        }`}
                                    onClick$={() => updatePref('imageQuality', opt.value as any)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Background Color */}
                    <div>
                        <label class="block text-sm font-medium text-text mb-2">Background</label>
                        <div class="flex gap-2">
                            {['#0d0d0d', '#1a1a1a', '#000000', '#1f2937', '#f5f5f5'].map(color => (
                                <button
                                    key={color}
                                    class={`w-10 h-10 rounded-lg border-2 transition-all ${prefs.value?.backgroundColor === color
                                        ? 'border-accent scale-110'
                                        : 'border-border hover:border-text-muted'
                                        }`}
                                    style={{ backgroundColor: color }}
                                    onClick$={() => updatePref('backgroundColor', color)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Toggles */}
                    <div class="space-y-4">
                        {/* Auto Next Chapter */}
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-text">Auto Next Chapter</p>
                                <p class="text-xs text-text-muted">Automatically load next chapter when finished</p>
                            </div>
                            <button
                                class={`w-12 h-6 rounded-full transition-colors ${prefs.value?.autoNextChapter ? 'bg-accent' : 'bg-bg-elevated'
                                    }`}
                                onClick$={() => updatePref('autoNextChapter', !prefs.value?.autoNextChapter)}
                            >
                                <div class={`w-5 h-5 rounded-full bg-white transition-transform ${prefs.value?.autoNextChapter ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>

                        {/* NSFW Toggle */}
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-text">Show NSFW Content</p>
                                <p class="text-xs text-text-muted">Display adult content in browse and search</p>
                            </div>
                            <button
                                class={`w-12 h-6 rounded-full transition-colors ${prefs.value?.showNsfw ? 'bg-red-500' : 'bg-bg-elevated'
                                    }`}
                                onClick$={() => updatePref('showNsfw', !prefs.value?.showNsfw)}
                            >
                                <div class={`w-5 h-5 rounded-full bg-white transition-transform ${prefs.value?.showNsfw ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div class="p-4 border-t border-border">
                    <button class="btn-primary w-full" onClick$={onClose$}>Done</button>
                </div>
            </div>
        </div>
    );
});

export default ReaderSettings;
