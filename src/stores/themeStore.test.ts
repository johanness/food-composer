// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick } from 'vue';
import { useThemeStore, THEME_STORAGE_KEY } from './themeStore';

describe('Theme Store', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = '';
        setActivePinia(createPinia());
    });

    it('defaults to dark mode when nothing is persisted', () => {
        const store = useThemeStore();
        expect(store.theme).toBe('dark');
        expect(store.isDark).toBe(true);
        expect(document.documentElement.classList.contains('dark')).toBe(true);
        expect(document.documentElement.style.colorScheme).toBe('dark');
    });

    it('restores persisted light theme from localStorage', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
        const store = useThemeStore();
        expect(store.theme).toBe('light');
        expect(store.isDark).toBe(false);
        expect(document.documentElement.classList.contains('dark')).toBe(false);
        expect(document.documentElement.style.colorScheme).toBe('light');
    });

    it('toggles theme and persists changes to localStorage', async () => {
        const store = useThemeStore();
        store.toggleTheme();
        await nextTick();

        expect(store.theme).toBe('light');
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
        expect(document.documentElement.classList.contains('dark')).toBe(false);

        store.toggleTheme();
        await nextTick();

        expect(store.theme).toBe('dark');
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
});
