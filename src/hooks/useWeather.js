import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchWeather, fetchCityByIP, geocodeCity, reverseGeocode } from '../api/weather';

const FALLBACK_COORDS = { lat: 25.0330, lon: 121.5654 };

function readJsonStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
}

export function useWeather(lang, t) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [currentCoords, setCurrentCoords] = useState(() => readJsonStorage('breezy-last-coords', null));
    const [locationName, setLocationName] = useState(() => {
        const cached = readJsonStorage('breezy-last-coords', null);
        return cached?.name || t.locating;
    });
    const [favorites, setFavorites] = useState(() => readJsonStorage('breezy-favorites', []));

    const abortRef = useRef(null);
    const tRef = useRef(t);
    const langRef = useRef(lang);
    tRef.current = t;
    langRef.current = lang;

    const loadWeatherForCoords = useCallback(async (lat, lon, name, meta = {}) => {
        if (abortRef.current) {
            abortRef.current.abort();
        }
        const controller = new AbortController();
        abortRef.current = controller;

        const { cityName = name, admin1 = '', country = '', silent = false } =
            typeof meta === 'string' ? { cityName: meta } : meta;

        if (!silent) {
            setLoading(true);
        }
        setError(null);

        const weatherData = await fetchWeather(lat, lon, controller.signal);
        if (weatherData?.aborted) return;

        if (weatherData) {
            const coordsObj = { lat, lon, name, cityName: cityName || name, admin1, country };
            setData(weatherData);
            setLocationName(name);
            setCurrentCoords(coordsObj);
            setLastUpdated(new Date());
            try {
                localStorage.setItem('breezy-last-coords', JSON.stringify(coordsObj));
            } catch { /* ignore */ }
        } else if (!silent) {
            setError(tRef.current.failedFetch);
        }

        if (!silent) {
            setLoading(false);
        }
    }, []);

    const fallbackToIP = useCallback(async (silent = false) => {
        const ipCity = await fetchCityByIP();
        if (ipCity) {
            const results = await geocodeCity(ipCity, langRef.current);
            if (results && results.length > 0) {
                const first = results[0];
                await loadWeatherForCoords(first.lat, first.lon, first.name || ipCity, {
                    cityName: first.name || ipCity,
                    admin1: first.admin1,
                    country: first.country,
                    silent,
                });
                return;
            }
        }
        if (!silent) {
            await loadWeatherForCoords(FALLBACK_COORDS.lat, FALLBACK_COORDS.lon, tRef.current.fallbackCity || 'Taipei City');
        }
    }, [loadWeatherForCoords]);

    const locateUser = useCallback((silent = false) => {
        if (!navigator.geolocation) {
            fallbackToIP(silent);
            return;
        }

        if (!silent) {
            setLoading(true);
            setLocationName(tRef.current.locatingGPS || tRef.current.locating);
            setError(null);
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const geoResult = await reverseGeocode(latitude, longitude, langRef.current);
                const displayName = geoResult?.name || tRef.current.currentLocation;
                await loadWeatherForCoords(latitude, longitude, displayName, {
                    cityName: geoResult?.cityName || displayName,
                    admin1: geoResult?.admin1 || '',
                    country: geoResult?.country || '',
                    silent,
                });
            },
            async (err) => {
                console.warn('Geolocation fetch error:', err);
                await fallbackToIP(silent);
            },
            { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
        );
    }, [fallbackToIP, loadWeatherForCoords]);

    // Fast startup: show cached location immediately if available, otherwise locate user
    useEffect(() => {
        const cached = readJsonStorage('breezy-last-coords', null);
        if (cached && typeof cached.lat === 'number' && typeof cached.lon === 'number') {
            loadWeatherForCoords(cached.lat, cached.lon, cached.name || tRef.current.currentLocation, {
                cityName: cached.cityName || cached.name,
                admin1: cached.admin1 || '',
                country: cached.country || '',
            });
        } else {
            locateUser(false);
        }

        return () => {
            if (abortRef.current) abortRef.current.abort();
        };
    }, [loadWeatherForCoords, locateUser]);

    // Auto-refresh weather data every 15 minutes silently
    useEffect(() => {
        const interval = setInterval(() => {
            if (currentCoords && !loading) {
                loadWeatherForCoords(currentCoords.lat, currentCoords.lon, currentCoords.name, {
                    cityName: currentCoords.cityName,
                    admin1: currentCoords.admin1,
                    country: currentCoords.country,
                    silent: true,
                });
            }
        }, 15 * 60 * 1000);
        return () => clearInterval(interval);
    }, [currentCoords, loading, loadWeatherForCoords]);

    // Re-translate current location name accurately using coordinates when language changes
    const translateCurrentLocation = useCallback(async (newLang) => {
        if (!currentCoords) return;
        const geoResult = await reverseGeocode(currentCoords.lat, currentCoords.lon, newLang);
        if (geoResult?.name) {
            setLocationName(geoResult.name);
            const updatedCoords = {
                ...currentCoords,
                name: geoResult.name,
                cityName: geoResult.cityName || geoResult.name,
                admin1: geoResult.admin1 || currentCoords.admin1 || '',
                country: geoResult.country || currentCoords.country || '',
            };
            setCurrentCoords(updatedCoords);
            try {
                localStorage.setItem('breezy-last-coords', JSON.stringify(updatedCoords));
            } catch { /* ignore */ }
        }
    }, [currentCoords]);

    const refresh = useCallback(() => {
        if (currentCoords) {
            loadWeatherForCoords(currentCoords.lat, currentCoords.lon, locationName, {
                cityName: currentCoords.cityName,
                admin1: currentCoords.admin1,
                country: currentCoords.country,
            });
        } else {
            loadWeatherForCoords(FALLBACK_COORDS.lat, FALLBACK_COORDS.lon, tRef.current.fallbackCity || 'Taipei City');
        }
    }, [currentCoords, locationName, loadWeatherForCoords]);

    const saveFavorites = useCallback((newFavs) => {
        setFavorites(newFavs);
        try {
            localStorage.setItem('breezy-favorites', JSON.stringify(newFavs));
        } catch { /* ignore */ }
    }, []);

    const isFavorite = Boolean(
        currentCoords &&
            favorites.some(
                (f) => Math.abs(f.lat - currentCoords.lat) < 0.01 && Math.abs(f.lon - currentCoords.lon) < 0.01
            )
    );

    const toggleFavorite = useCallback(() => {
        if (!currentCoords || !locationName) return;
        if (isFavorite) {
            const newFavs = favorites.filter(
                (f) => !(Math.abs(f.lat - currentCoords.lat) < 0.01 && Math.abs(f.lon - currentCoords.lon) < 0.01)
            );
            saveFavorites(newFavs);
        } else {
            const newFav = {
                lat: currentCoords.lat,
                lon: currentCoords.lon,
                name: locationName,
                cityName: currentCoords.cityName || locationName,
                admin1: currentCoords.admin1 || '',
                country: currentCoords.country || '',
            };
            saveFavorites([...favorites, newFav]);
        }
    }, [currentCoords, locationName, isFavorite, favorites, saveFavorites]);

    const removeFavorite = useCallback(
        (idx) => {
            const newFavs = [...favorites];
            newFavs.splice(idx, 1);
            saveFavorites(newFavs);
        },
        [favorites, saveFavorites]
    );

    return {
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
    };
}
