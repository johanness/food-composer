import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'food-composer-theme';

function readStoredTheme(): Theme {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            if (saved === 'light' || saved === 'dark') {
                return saved;
            }
        }
    } catch {
        // Ignore storage errors (e.g. restricted browser contexts)
    }
    return 'dark';
}

function applyThemeToDocument(theme: Theme) {
    if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        document.documentElement.style.colorScheme = theme;
    }
}

export const useThemeStore = defineStore('theme', () => {
    const theme = ref<Theme>(readStoredTheme());
    const isDark = computed(() => theme.value === 'dark');

    applyThemeToDocument(theme.value);

    watch(theme, (next) => {
        applyThemeToDocument(next);
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(THEME_STORAGE_KEY, next);
            }
        } catch {
            // Ignore storage errors
        }
    });

    function setTheme(next: Theme) {
        theme.value = next;
    }

    function toggleTheme() {
        theme.value = theme.value === 'dark' ? 'light' : 'dark';
    }

    return {
        theme,
        isDark,
        setTheme,
        toggleTheme,
    };
});
