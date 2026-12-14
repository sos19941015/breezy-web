import { Wind, Navigation } from 'lucide-react';
import { convertWindSpeed, getWindDirectionLabel } from '../../utils/weatherUtils';

export default function WindCard({ windSpeedKmh = 0, windGustsKmh, windDir = 0, windUnit = 'km/h', t }) {
    const windAnimDuration = Math.max(0.5, 3 - windSpeedKmh * 0.05);
    const windArrowRotation = (windDir + 135) % 360;
    const displaySpeed = convertWindSpeed(windSpeedKmh, windUnit);
    const displayGusts = windGustsKmh !== undefined ? convertWindSpeed(windGustsKmh, windUnit) : null;

    return (
        <section className="card" style={{ padding: 'var(--spacing-md)', position: 'relative', overflow: 'hidden' }}>
            <div
                aria-hidden="true"
                style={{
                    '--wind-duration': `${windAnimDuration}s`,
                    position: 'absolute',
                    inset: '-100px',
                    pointerEvents: 'none',
                    opacity: 0.5,
                    transform: `rotate(${windDir + 90}deg)`,
                    transformOrigin: 'center',
                }}
            >
                <div className="wind-line" style={{ top: '30%', animationDelay: '0s', width: '40px' }} />
                <div className="wind-line" style={{ top: '60%', animationDelay: `${windAnimDuration * 0.3}s`, width: '25px' }} />
                <div className="wind-line" style={{ top: '80%', animationDelay: `${windAnimDuration * 0.7}s`, width: '45px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--md-sys-color-on-surface-variant)', marginBottom: 'var(--spacing-sm)', position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Wind size={20} />
                    <span className="text-label" style={{ fontWeight: 600 }}>{t.wind}</span>
                </div>
                <span className="text-body" style={{ fontWeight: 600, color: 'var(--md-sys-color-primary)', fontSize: '0.9rem' }}>
                    {getWindDirectionLabel(windDir, t)}
                </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', marginTop: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                        <span className="text-headline" style={{ fontSize: '2.5rem', fontWeight: 500, lineHeight: 1 }}>
                            {displaySpeed ?? '--'}
                        </span>
                        <span className="text-body" style={{ opacity: 0.7, fontSize: '0.9rem' }}>{windUnit}</span>
                    </div>
                    {displayGusts !== null && (
                        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.8 }}>
                            <span className="text-label" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>{t.windGust}</span>
                            <span className="text-body" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                                {displayGusts} <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>{windUnit}</span>
                            </span>
                        </div>
                    )}
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)' }}>
                    <Navigation
                        size={28}
                        color="var(--md-sys-color-on-surface)"
                        style={{ transform: `rotate(${windArrowRotation}deg)`, transition: 'transform 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                        strokeWidth={2}
                    />
                </div>
            </div>
        </section>
    );
}
