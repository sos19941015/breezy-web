import { useState, useEffect } from 'react';

const VALID_LANGS = ['zh', 'en', 'ja', 'zh-CN'];
const VALID_THEMES = ['auto', 'light', 'dark'];
const VALID_TEMP_UNITS = ['C', 'F'];
const VALID_WIND_UNITS = ['km/h', 'm/s', 'mph'];

function readStorage(key, validValues, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved && validValues.includes(saved) ? saved : fallback;
    } catch {
        return fallback;
    }
}

export function usePreferences() {
    const [lang, setLangState] = useState(() => readStorage('breezy-lang', VALID_LANGS, 'zh'));
    const [theme, setThemeState] = useState(() => readStorage('breezy-theme', VALID_THEMES, 'auto'));
    const [tempUnit, setTempUnitState] = useState(() => readStorage('breezy-temp-unit', VALID_TEMP_UNITS, 'C'));
    const [windUnit, setWindUnitState] = useState(() => readStorage('breezy-wind-unit', VALID_WIND_UNITS, 'km/h'));

    const setLang = (code) => {
        if (!VALID_LANGS.includes(code)) return;
        setLangState(code);
        try { localStorage.setItem('breezy-lang', code); } catch { /* ignore */ }
    };

    const setTheme = (val) => {
        if (!VALID_THEMES.includes(val)) return;
        setThemeState(val);
        try { localStorage.setItem('breezy-theme', val); } catch { /* ignore */ }
    };

    const setTempUnit = (val) => {
        if (!VALID_TEMP_UNITS.includes(val)) return;
        setTempUnitState(val);
        try { localStorage.setItem('breezy-temp-unit', val); } catch { /* ignore */ }
    };

    const setWindUnit = (val) => {
        if (!VALID_WIND_UNITS.includes(val)) return;
        setWindUnitState(val);
        try { localStorage.setItem('breezy-wind-unit', val); } catch { /* ignore */ }
    };

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'auto') {
            root.removeAttribute('data-theme');
        } else {
            root.setAttribute('data-theme', theme);
        }

        const isLight =
            theme === 'light' ||
            (theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: light)').matches);
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', isLight ? '#fdfbff' : '#121212');
        }
    }, [theme]);

    return {
        lang,
        setLang,
        theme,
        setTheme,
        tempUnit,
        setTempUnit,
        windUnit,
        setWindUnit,
    };
}
