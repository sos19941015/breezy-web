import { Activity } from 'lucide-react';
import { getAQIColor, getAQILabel, getPollutantColor } from '../../utils/weatherUtils';
import { ValueBar } from './MetricCard';

export default function AqiCard({ aqi = '--', pm25 = '--', pm10 = '--', no2 = '--', so2 = '--', t }) {
    const aqiColor = getAQIColor(aqi);

    return (
        <section
            className="card"
            style={{
                padding: 'var(--spacing-md)',
                background: aqi !== '--'
                    ? `linear-gradient(180deg, var(--md-sys-color-surface-variant) 40%, ${aqiColor} 400%)`
                    : 'var(--md-sys-color-surface-variant)',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--md-sys-color-on-surface-variant)', marginBottom: 'var(--spacing-sm)' }}>
                <Activity size={20} color={aqiColor} />
                <span className="text-label" style={{ fontWeight: 600 }}>{t.aqi || 'Air Quality (US AQI)'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 'auto', marginBottom: '8px', gap: '8px' }}>
                <p className="text-headline" style={{ fontSize: '2.5rem', fontWeight: 500, lineHeight: 1, color: aqiColor }}>{aqi}</p>
                {aqi !== '--' && (
                    <p className="text-body" style={{ fontWeight: 600, color: aqiColor, fontSize: '0.9rem', textAlign: 'right' }}>
                        {getAQILabel(aqi, t)}
                    </p>
                )}
            </div>
            {aqi !== '--' && <ValueBar value={aqi} max={300} color={aqiColor} />}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', gap: '8px' }}>
                {[
                    { label: 'PM2.5', val: pm25, type: 'pm25' },
                    { label: 'PM10', val: pm10, type: 'pm10' },
                    { label: 'NO2', val: no2, type: 'no2' },
                    { label: 'SO2', val: so2, type: 'so2' },
                ].map((p) => (
                    <div
                        key={p.label}
                        className="pol-box"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            background: 'rgba(255, 255, 255, 0.04)',
                            backdropFilter: 'blur(8px)',
                            padding: '10px 0',
                            borderRadius: '14px',
                            flex: 1,
                            border: '1px solid var(--md-sys-color-outline-variant)',
                        }}
                    >
                        <span style={{ opacity: 0.6, marginBottom: '2px', fontWeight: 600, fontSize: '0.65rem', letterSpacing: '0.05em' }}>
                            {p.label}
                        </span>
                        <span style={{ fontWeight: 700, color: getPollutantColor(p.type, p.val), fontSize: '0.95rem' }}>
                            {p.val}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}
