import { useState, useEffect, lazy, Suspense } from 'react';
import { Search, MapPin, RefreshCw, AlertCircle, Navigation, Star, Map, ExternalLink, SlidersHorizontal, Download } from 'lucide-react';
import { geocodeCity } from './api/weather';
import { translations } from './i18n';
import { usePreferences } from './hooks/usePreferences';
import { useWeather } from './hooks/useWeather';
import { usePWAInstall } from './hooks/usePWAInstall';

import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import WeatherDetails from './components/WeatherDetails';
import About from './components/About';
import Favorites from './components/Favorites';

const MapPicker = lazy(() => import('./components/MapPicker'));

const LANGUAGES = [
    { code: 'zh', name: '繁體中文', flag: 'https://flagcdn.com/w40/tw.png', alt: 'Taiwan' },
    { code: 'en', name: 'English', flag: 'https://flagcdn.com/w40/us.png', alt: 'United States' },
    { code: 'ja', name: '日本語', flag: 'https://flagcdn.com/w40/jp.png', alt: 'Japan' },
    { code: 'zh-CN', name: '简体中文', flag: 'https://flagcdn.com/w40/cn.png', alt: 'China' },
];

const FALLBACK_COORDS = { lat: 25.0330, lon: 121.5654 };

function App() {
    const { lang, setLang, theme, setTheme, tempUnit, setTempUnit, windUnit, setWindUnit } = usePreferences();
    const { canInstall, promptInstall } = usePWAInstall();
    const t = translations[lang];

    const {
        data,
        loading,
        error,
        setError,
        locationName,
        currentCoords,
        lastUpdated,
        favorites,
        isFavorite,
        loadWeatherForCoords,
        locateUser,
        refresh,
        translateCurrentLocation,
        toggleFavorite,
        removeFavorite,
    } = useWeather(lang, t);

    const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
    const [isSourceMenuOpen, setIsSourceMenuOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);

    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const currentLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

    // Debounced search suggestions
    useEffect(() => {
        if (!isSearching) return;
        const trimmed = searchQuery.trim();
        if (trimmed.length < 2) {
            setSearchResults([]);
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setSearchLoading(true);
            const results = await geocodeCity(trimmed, lang, controller.signal);
            if (!controller.signal.aborted) {
                setSearchResults(results || []);
                setSearchLoading(false);
            }
        }, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchQuery, isSearching, lang]);

    // Close popovers when clicking outside or pressing Escape
    useEffect(() => {
        if (!isLangMenuOpen && !isSourceMenuOpen && !isSettingsOpen) return;

        const handleClickOutside = (e) => {
            if (
                !e.target.closest('.lang-menu-container') &&
                !e.target.closest('.source-menu-container') &&
                !e.target.closest('.settings-menu-container')
            ) {
                setIsLangMenuOpen(false);
                setIsSourceMenuOpen(false);
                setIsSettingsOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setIsLangMenuOpen(false);
                setIsSourceMenuOpen(false);
                setIsSettingsOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [isLangMenuOpen, isSourceMenuOpen, isSettingsOpen]);

    const handleSearchSubmit = async (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        if (!trimmed) return;

        setSearchLoading(true);
        setError(null);
        const results = await geocodeCity(trimmed, lang);

        if (results && results.length > 0) {
            setSearchResults(results);
        } else {
            setError(`${t.cannotFind} ${trimmed}`);
            setSearchResults([]);
        }
        setSearchLoading(false);
    };

    const handleSelectCity = async (city) => {
        setSearchResults([]);
        setIsSearching(false);
        setSearchQuery('');
        await loadWeatherForCoords(city.lat, city.lon, city.name, {
            cityName: city.name,
            admin1: city.admin1 || '',
            country: city.country || '',
        });
    };

    const handleSelectLanguage = async (code) => {
        setLang(code);
        setIsLangMenuOpen(false);
        await translateCurrentLocation(code);
    };

    const handleSelectFavorite = async (fav) => {
        await loadWeatherForCoords(fav.lat, fav.lon, fav.name, {
            cityName: fav.cityName || fav.name,
            admin1: fav.admin1 || '',
            country: fav.country || '',
        });
    };

    const activeLat = Number(currentCoords?.lat || data?.latitude || FALLBACK_COORDS.lat).toFixed(5);
    const activeLon = Number(currentCoords?.lon || data?.longitude || FALLBACK_COORDS.lon).toFixed(5);
    const weatherLocale = lang === 'zh' ? 'zh-TW' : lang === 'zh-CN' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : 'en-US';
    const googleLang = lang === 'zh' ? 'zh-TW' : lang === 'zh-CN' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en';

    return (
        <div className="app-container">
            <header className="app-header">
                {isSearching ? (
                    <div className="search-container">
                        <form onSubmit={handleSearchSubmit} className="search-form">
                            <input
                                autoFocus
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                        setIsSearching(false);
                                        setSearchResults([]);
                                    }
                                }}
                                placeholder={t.searchPlaceholder}
                                className="search-input"
                                aria-label={t.searchPlaceholder}
                            />
                            {searchLoading && <RefreshCw size={18} className="spin" style={{ color: 'var(--md-sys-color-primary)', flexShrink: 0 }} />}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSearching(false);
                                    setSearchResults([]);
                                }}
                                className="cancel-btn"
                            >
                                {t.cancel}
                            </button>
                        </form>
                        {searchResults.length > 0 && (
                            <div className="search-dropdown" role="listbox">
                                {searchResults.map((city, idx) => (
                                    <button key={idx} type="button" className="search-result-item" onClick={() => handleSelectCity(city)}>
                                        <span style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--md-sys-color-on-surface)' }}>
                                            {city.name}
                                        </span>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
                                            {[city.admin1, city.country].filter(Boolean).join(', ')}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="header-left">
                            <button
                                type="button"
                                onClick={() => setIsMapOpen(true)}
                                className="location-trigger"
                                title={t.selectLocation}
                            >
                                <MapPin size={26} color="var(--md-sys-color-primary)" style={{ flexShrink: 0 }} />
                                <h1 className="location-name">{locationName}</h1>
                            </button>
                            <div className="action-icons">
                                <button
                                    type="button"
                                    onClick={toggleFavorite}
                                    title={isFavorite ? t.removeFromFavorites : t.addToFavorites}
                                    aria-label={isFavorite ? t.removeFromFavorites : t.addToFavorites}
                                    className="icon-btn-small"
                                >
                                    <Star
                                        size={22}
                                        color={isFavorite ? '#f59e0b' : 'var(--md-sys-color-on-surface-variant)'}
                                        fill={isFavorite ? '#f59e0b' : 'none'}
                                    />
                                </button>
                                <div className="source-menu-container" style={{ position: 'relative' }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsSourceMenuOpen((v) => !v);
                                            setIsLangMenuOpen(false);
                                            setIsSettingsOpen(false);
                                        }}
                                        title={t.weatherSources}
                                        aria-label={t.weatherSources}
                                        className="icon-btn-small"
                                    >
                                        <ExternalLink size={20} />
                                    </button>
                                    {isSourceMenuOpen && (
                                        <div className="dropdown-menu source-menu">
                                            <a
                                                href={`https://www.accuweather.com/en/search-locations?query=${activeLat},${activeLon}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="menu-item"
                                            >
                                                {t.accuWeather}
                                            </a>
                                            <a
                                                href={`https://weather.com/${weatherLocale}/weather/today/l/${activeLat},${activeLon}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="menu-item border-top"
                                            >
                                                {t.weatherChannel}
                                            </a>
                                            <a
                                                href={`https://www.msn.com/${weatherLocale.toLowerCase()}/weather?lat=${activeLat}&lon=${activeLon}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="menu-item border-top"
                                            >
                                                {t.msnWeather}
                                            </a>
                                            <a
                                                href={`https://www.google.com/search?q=weather+${encodeURIComponent(currentCoords?.cityName || locationName || '')}&hl=${googleLang}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="menu-item border-top"
                                            >
                                                {t.googleWeather}
                                            </a>
                                            <a
                                                href={`https://www.windy.com/${activeLat}/${activeLon}?${activeLat},${activeLon},11`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="menu-item border-top"
                                            >
                                                {t.windy}
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="header-right">
                            {canInstall && (
                                <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label={t.installApp}
                                    title={t.installApp}
                                    onClick={promptInstall}
                                    style={{ color: 'var(--md-sys-color-primary)' }}
                                >
                                    <Download size={22} />
                                </button>
                            )}
                            <div className="lang-menu-container" style={{ position: 'relative', display: 'flex' }}>
                                <button
                                    type="button"
                                    className="lang-toggle-btn"
                                    aria-label="Toggle Language Menu"
                                    onClick={() => {
                                        setIsLangMenuOpen((v) => !v);
                                        setIsSourceMenuOpen(false);
                                        setIsSettingsOpen(false);
                                    }}
                                    title="Change Language"
                                >
                                    <img src={currentLangObj.flag} alt={currentLangObj.alt} className="lang-flag" />
                                </button>

                                {isLangMenuOpen && (
                                    <div className="dropdown-menu lang-menu">
                                        {LANGUAGES.map((l) => (
                                            <button
                                                key={l.code}
                                                type="button"
                                                onClick={() => handleSelectLanguage(l.code)}
                                                className={`menu-item ${lang === l.code ? 'active' : ''}`}
                                            >
                                                <img src={l.flag} alt={l.alt} className="lang-flag-small" />
                                                <span style={{ fontWeight: lang === l.code ? '600' : '400' }}>{l.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="settings-menu-container" style={{ position: 'relative', display: 'flex' }}>
                                <button
                                    type="button"
                                    className="icon-btn"
                                    aria-label={t.settings}
                                    title={t.settings}
                                    onClick={() => {
                                        setIsSettingsOpen((v) => !v);
                                        setIsLangMenuOpen(false);
                                        setIsSourceMenuOpen(false);
                                    }}
                                >
                                    <SlidersHorizontal size={22} />
                                </button>

                                {isSettingsOpen && (
                                    <div className="dropdown-menu settings-menu">
                                        <div className="settings-group">
                                            <span className="settings-group-label">{t.theme}</span>
                                            <div className="segmented-control">
                                                {[
                                                    { id: 'auto', label: t.themeAuto },
                                                    { id: 'light', label: t.themeLight },
                                                    { id: 'dark', label: t.themeDark },
                                                ].map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        className={`segmented-btn ${theme === opt.id ? 'active' : ''}`}
                                                        onClick={() => setTheme(opt.id)}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="settings-group">
                                            <span className="settings-group-label">{t.tempUnit}</span>
                                            <div className="segmented-control">
                                                {['C', 'F'].map((u) => (
                                                    <button
                                                        key={u}
                                                        type="button"
                                                        className={`segmented-btn ${tempUnit === u ? 'active' : ''}`}
                                                        onClick={() => setTempUnit(u)}
                                                    >
                                                        °{u}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="settings-group">
                                            <span className="settings-group-label">{t.windUnit}</span>
                                            <div className="segmented-control">
                                                {['km/h', 'm/s', 'mph'].map((u) => (
                                                    <button
                                                        key={u}
                                                        type="button"
                                                        className={`segmented-btn ${windUnit === u ? 'active' : ''}`}
                                                        onClick={() => setWindUnit(u)}
                                                    >
                                                        {u}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button type="button" className="icon-btn" aria-label={t.locateMe} onClick={() => locateUser(false)} title={t.locateMe}>
                                <Navigation size={22} />
                            </button>
                            <button type="button" className="icon-btn" aria-label={t.refresh} onClick={refresh} title={t.refresh}>
                                <RefreshCw size={22} className={loading ? 'spin' : ''} />
                            </button>
                            <button type="button" className="icon-btn" aria-label={t.selectLocation} onClick={() => setIsMapOpen(true)} title={t.selectLocation}>
                                <Map size={22} />
                            </button>
                            <button type="button" className="icon-btn" aria-label={t.search} onClick={() => setIsSearching(true)} title={t.search}>
                                <Search size={22} />
                            </button>
                        </div>
                    </>
                )}
            </header>

            {error && (
                <div
                    role="alert"
                    style={{
                        padding: 'var(--spacing-md)',
                        backgroundColor: '#ffb4ab',
                        color: '#690005',
                        borderRadius: 'var(--md-sys-shape-corner-medium)',
                        marginBottom: 'var(--spacing-md)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                    }}
                >
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            <main style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
                <CurrentWeather
                    current={data?.current}
                    todayMax={data?.daily?.temperature_2m_max?.[0]}
                    todayMin={data?.daily?.temperature_2m_min?.[0]}
                    lastUpdated={lastUpdated}
                    tempUnit={tempUnit}
                    t={t}
                    lang={lang}
                />

                <HourlyForecast
                    hourly={data?.hourly}
                    currentTime={data?.current?.time}
                    tempUnit={tempUnit}
                    t={t}
                    lang={lang}
                />

                <DailyForecast daily={data?.daily} tempUnit={tempUnit} t={t} lang={lang} />

                {data && (
                    <WeatherDetails
                        lat={currentCoords?.lat || data.latitude}
                        lon={currentCoords?.lon || data.longitude}
                        current={data.current}
                        daily={data.daily}
                        timezone={data.timezone}
                        tempUnit={tempUnit}
                        windUnit={windUnit}
                        t={t}
                    />
                )}

                <Favorites favorites={favorites} onSelect={handleSelectFavorite} onRemove={removeFavorite} t={t} />

                <About t={t} />
            </main>

            {isMapOpen && (
                <Suspense fallback={null}>
                    <MapPicker
                        isOpen={isMapOpen}
                        onClose={() => setIsMapOpen(false)}
                        onSelect={loadWeatherForCoords}
                        initialPos={currentCoords ? { lat: currentCoords.lat, lng: currentCoords.lon } : null}
                        t={t}
                        lang={lang}
                        initialSearchQuery={searchQuery}
                    />
                </Suspense>
            )}
        </div>
    );
}

export default App;
