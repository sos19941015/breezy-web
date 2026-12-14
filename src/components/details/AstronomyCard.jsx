import { Sun, Moon, Sunrise, Sunset, Clock, Sparkles } from 'lucide-react';
import { formatTimeInTimezone, getSunProgress, getMoonData, getMoonPhaseInfo } from '../../utils/weatherUtils';

export default function AstronomyCard({ now, lat, lon, sunriseStr, sunsetStr, timezone, t }) {
    const targetLocalTimeStr = formatTimeInTimezone(now, timezone);
    const sunriseTime = sunriseStr ? sunriseStr.slice(11, 16) : '--:--';
    const sunsetTime = sunsetStr ? sunsetStr.slice(11, 16) : '--:--';
    const sunProgress = getSunProgress(now, sunriseStr, sunsetStr, timezone);

    const moon = getMoonData(now, lat, lon, timezone);
    const phaseInfo = getMoonPhaseInfo(moon.phase, t);

    return (
        <section
            className="card"
            style={{
                padding: 'var(--spacing-md)',
                display: 'flex',
                flexDirection: 'column',
                background: 'linear-gradient(180deg, var(--md-sys-color-surface-variant) 0%, rgba(245, 158, 11, 0.04) 40%, rgba(129, 140, 248, 0.06) 100%)',
                position: 'relative',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 className="text-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                    <Sparkles size={18} color="#f59e0b" />
                    {t.astronomy}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', background: 'rgba(0,0,0,0.1)', borderRadius: '20px', color: 'var(--md-sys-color-on-surface-variant)' }}>
                    <Clock size={14} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{targetLocalTimeStr}</span>
                </div>
            </div>

            {/* Sun Track */}
            <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--md-sys-color-on-surface-variant)', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Sunrise size={18} color="#fcd34d" />
                        <span className="text-label" style={{ fontSize: '0.8rem', fontWeight: 500 }}>{sunriseTime}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="text-label" style={{ fontSize: '0.8rem', fontWeight: 500 }}>{sunsetTime}</span>
                        <Sunset size={18} color="#f59e0b" />
                    </div>
                </div>
                <div style={{ height: '6px', background: 'var(--md-sys-color-surface)', borderRadius: '3px', position: 'relative', marginTop: '12px' }}>
                    <div style={{ width: `${sunProgress}%`, height: '100%', background: 'linear-gradient(90deg, #fcd34d, #f59e0b)', borderRadius: '3px', transition: 'width 1s ease' }} />
                    <div style={{ position: 'absolute', left: `${sunProgress}%`, top: '50%', transform: 'translate(-50%, -50%)', filter: 'drop-shadow(0 0 6px #f59e0b)', transition: 'left 1s ease' }}>
                        <Sun size={14} fill="#f59e0b" color="#f59e0b" />
                    </div>
                </div>
            </div>

            <div style={{ borderTop: '1px solid var(--md-sys-color-outline-variant)', margin: '4px 0 20px 0' }} />

            {/* Moon Track */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--md-sys-color-on-surface-variant)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Moon size={18} color="#c7d2fe" />
                        <span className="text-label" style={{ fontSize: '0.85rem', fontWeight: 500 }}>{moon.riseText}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="text-label" style={{ fontSize: '0.85rem', fontWeight: 500 }}>{moon.setText}</span>
                        <Moon size={18} color="#818cf8" />
                    </div>
                </div>

                <div style={{ height: '6px', background: 'var(--md-sys-color-surface)', borderRadius: '3px', position: 'relative', margin: '4px 0' }}>
                    <div style={{ width: `${moon.progress}%`, height: '100%', background: 'linear-gradient(90deg, #c7d2fe, #818cf8)', borderRadius: '3px', transition: 'width 1s ease' }} />
                    <div style={{ position: 'absolute', left: `${moon.progress}%`, top: '50%', transform: 'translate(-50%, -50%)', filter: 'drop-shadow(0 0 6px #818cf8)', transition: 'left 1s ease' }}>
                        <Moon size={14} fill="#818cf8" color="#818cf8" />
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ padding: '4px 16px', background: 'rgba(129, 140, 248, 0.12)', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#818cf8' }}>
                            {phaseInfo.emoji} {phaseInfo.name}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
