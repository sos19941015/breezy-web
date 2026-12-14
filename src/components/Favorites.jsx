import { Star, MapPin, Trash2 } from 'lucide-react';

export default function Favorites({ favorites, onSelect, onRemove, t }) {
    if (!favorites || favorites.length === 0) {
        return (
            <section className="card" style={{ padding: 'var(--spacing-lg)', marginTop: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
                    <Star size={22} color="var(--md-sys-color-primary)" fill="var(--md-sys-color-primary)" />
                    <h2 className="text-title">{t.favorites}</h2>
                </div>
                <p style={{ color: 'var(--md-sys-color-on-surface-variant)', textAlign: 'center', padding: 'var(--spacing-md) 0' }}>
                    {t.noFavorites}
                </p>
            </section>
        );
    }

    return (
        <section className="card" style={{ padding: 'var(--spacing-lg)', marginTop: 'var(--spacing-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
                <Star size={22} color="var(--md-sys-color-primary)" fill="var(--md-sys-color-primary)" />
                <h2 className="text-title">{t.favorites}</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {favorites.map((fav, idx) => {
                    const subtitle = [fav.admin1, fav.country].filter(Boolean).join(', ');
                    return (
                        <div
                            key={`${fav.lat}-${fav.lon}-${idx}`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '6px 10px',
                                backgroundColor: 'var(--md-sys-color-surface)',
                                borderRadius: 'var(--md-sys-shape-corner-medium)',
                                border: '1px solid var(--md-sys-color-outline-variant)',
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(fav)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    flex: 1,
                                    padding: '6px 4px',
                                    textAlign: 'left',
                                }}
                            >
                                <MapPin size={18} color="var(--md-sys-color-primary)" style={{ flexShrink: 0 }} />
                                <div style={{ minWidth: 0 }}>
                                    <span style={{ fontWeight: 500, fontSize: '1rem', color: 'var(--md-sys-color-on-surface)' }}>
                                        {fav.name}
                                    </span>
                                    {subtitle && (
                                        <span style={{ fontSize: '0.8rem', color: 'var(--md-sys-color-on-surface-variant)', marginLeft: '8px' }}>
                                            {subtitle}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={() => onRemove(idx)}
                                title={t.removeFromFavorites}
                                aria-label={`${t.removeFromFavorites} ${fav.name}`}
                                style={{
                                    padding: '6px',
                                    color: 'var(--md-sys-color-on-surface-variant)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
