import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Check, MapPin, Loader2, Search } from 'lucide-react';
import { reverseGeocode, geocodeCity } from '../api/weather';

const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

export default function MapPicker({ isOpen, onClose, onSelect, initialPos, t, lang, initialSearchQuery }) {
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const containerRef = useRef(null);
    const [position, setPosition] = useState(initialPos || { lat: 25.0330, lng: 121.5654 });
    const [isConfirming, setIsConfirming] = useState(false);

    const [searchQuery, setSearchQuery] = useState(initialSearchQuery || '');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedMeta, setSelectedMeta] = useState(null);

    // Close on Escape key
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // Sync initialSearchQuery when map opens
    useEffect(() => {
        if (!isOpen) {
            setSearchResults([]);
            return;
        }
        if (initialSearchQuery) {
            setSearchQuery(initialSearchQuery);
            const controller = new AbortController();
            const performInitialSearch = async () => {
                setIsSearching(true);
                const results = await geocodeCity(initialSearchQuery, lang, controller.signal);
                if (results) setSearchResults(results);
                setIsSearching(false);
            };
            performInitialSearch();
            return () => controller.abort();
        }
    }, [isOpen, initialSearchQuery, lang]);

    // Initialize Leaflet map
    useEffect(() => {
        if (isOpen && containerRef.current && !mapRef.current) {
            const startCoords = initialPos
                ? [initialPos.lat, initialPos.lon ?? initialPos.lng]
                : [position.lat, position.lng];

            const map = L.map(containerRef.current).setView(startCoords, 13);
            mapRef.current = map;

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
            }).addTo(map);

            const marker = L.marker(startCoords, { icon: DefaultIcon, draggable: true }).addTo(map);
            markerRef.current = marker;

            map.on('click', (e) => {
                const { lat, lng } = e.latlng;
                setPosition({ lat, lng });
                marker.setLatLng([lat, lng]);
                setSelectedMeta(null);
            });

            marker.on('dragend', () => {
                const { lat, lng } = marker.getLatLng();
                setPosition({ lat, lng });
                setSelectedMeta(null);
            });
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
                markerRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && mapRef.current && initialPos) {
            const coords = [initialPos.lat, initialPos.lon ?? initialPos.lng];
            setPosition({ lat: coords[0], lng: coords[1] });
            mapRef.current.setView(coords, mapRef.current.getZoom());
            if (markerRef.current) {
                markerRef.current.setLatLng(coords);
            }
        }
    }, [isOpen, initialPos]);

    if (!isOpen) return null;

    const handleConfirm = async () => {
        setIsConfirming(true);
        try {
            let finalName = selectedMeta?.name;
            let finalMeta = selectedMeta;

            if (!finalName) {
                const geoResult = await reverseGeocode(position.lat, position.lng, lang);
                finalName = geoResult?.name;
                finalMeta = geoResult;
            }

            const displayName = finalName || t.currentLocation;
            onSelect(position.lat, position.lng, displayName, {
                cityName: finalMeta?.cityName || displayName,
                admin1: finalMeta?.admin1 || '',
                country: finalMeta?.country || '',
            });
            onClose();
        } catch (err) {
            console.error(err);
            onSelect(position.lat, position.lng, t.currentLocation);
            onClose();
        } finally {
            setIsConfirming(false);
        }
    };

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        const results = await geocodeCity(searchQuery, lang);
        setSearchResults(results || []);
        setIsSearching(false);
    };

    const selectResult = (result) => {
        const { lat, lon } = result;
        setPosition({ lat, lng: lon });

        if (mapRef.current) {
            mapRef.current.setView([lat, lon], 14);
            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lon]);
            }
        }

        setSearchResults([]);
        setSearchQuery(result.name);
        setSelectedMeta({
            name: result.name,
            cityName: result.name,
            admin1: result.admin1 || '',
            country: result.country || '',
        });
    };

    return (
        <div
            className="map-picker-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={t.selectLocation}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="map-picker-container">
                <header className="map-picker-header">
                    <div className="header-left">
                        <MapPin size={24} color="var(--md-sys-color-primary)" />
                        <span className="text-title" style={{ fontWeight: 600 }}>{t.selectLocation}</span>
                    </div>
                    <div className="header-right">
                        <button type="button" className="icon-btn" onClick={onClose} title={t.closeMap} aria-label={t.closeMap}>
                            <X size={24} />
                        </button>
                    </div>
                </header>

                <div className="map-search-container">
                    <form onSubmit={handleSearch} className="map-search-form">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t.searchPlaceholder}
                            className="map-search-input"
                        />
                        <button type="submit" className="map-search-btn" disabled={isSearching} aria-label={t.search}>
                            {isSearching ? <Loader2 size={20} className="spin" /> : <Search size={20} />}
                        </button>
                    </form>

                    {searchResults.length > 0 && (
                        <div className="map-search-results">
                            {searchResults.map((res, idx) => (
                                <button key={idx} type="button" className="map-search-item" onClick={() => selectResult(res)}>
                                    <span className="res-name">{res.name}</span>
                                    <span className="res-admin">{[res.admin1, res.country].filter(Boolean).join(', ')}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="map-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
                    <div ref={containerRef} style={{ height: '100%', width: '100%', position: 'absolute' }} />
                </div>

                <footer className="map-picker-footer">
                    <div className="coords-info">
                        <span className="text-label" style={{ fontSize: '0.75rem', opacity: 0.8 }}>LAT: {position.lat.toFixed(5)}</span>
                        <span className="text-label" style={{ fontSize: '0.75rem', opacity: 0.8 }}>LON: {position.lng.toFixed(5)}</span>
                    </div>
                    <button
                        type="button"
                        className="confirm-btn"
                        onClick={handleConfirm}
                        disabled={isConfirming}
                        style={{ minWidth: '120px', justifyContent: 'center' }}
                    >
                        {isConfirming ? <Loader2 size={20} className="spin" /> : <Check size={20} />}
                        <span>{t.confirmLocation}</span>
                    </button>
                </footer>
            </div>
        </div>
    );
}
