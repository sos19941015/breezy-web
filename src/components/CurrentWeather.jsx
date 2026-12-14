import { Droplets } from 'lucide-react';
import { getWeatherCondition } from '../api/weather';
import { formatTemp } from '../utils/weatherUtils';
import WeatherIcon from './WeatherIcon';
import WeatherEffects from './WeatherEffects';

export default function CurrentWeather({ current, todayMax, todayMin, lastUpdated, tempUnit = 'C', t, lang }) {
    if (!current) return <section className="card skeleton" style={{ height: '180px' }}></section>;

    const condition = getWeatherCondition(current.weather_code, current.is_day, lang);

    const updatedTimeStr = lastUpdated
        ? `${lastUpdated.getHours().toString().padStart(2, '0')}:${lastUpdated.getMinutes().toString().padStart(2, '0')}`
        : '--:--';

    return (
        <section
            className={`card ${condition.bgClass}`}
            style={{ alignItems: 'center', textAlign: 'center', padding: 'var(--spacing-lg)', position: 'relative', overflow: 'hidden' }}
        >
            <WeatherEffects bgClass={condition.bgClass} />

            <div style={{ position: 'absolute', bottom: 'var(--spacing-sm)', left: 'var(--spacing-md)', fontSize: '0.75rem', color: 'inherit', opacity: 0.85, zIndex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Droplets size={14} />
                {t.precipitation}: {(current.precipitation || 0).toFixed(1)} mm
            </div>
            <div style={{ position: 'absolute', bottom: 'var(--spacing-sm)', right: 'var(--spacing-md)', fontSize: '0.75rem', color: 'inherit', opacity: 0.85, zIndex: 1 }}>
                {t.updatedAt || 'Updated at'}: {updatedTimeStr}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--spacing-sm)', zIndex: 1, position: 'relative' }}>
                <WeatherIcon name={condition.icon} size={48} color={condition.color} />
                <h2 className="text-display">{formatTemp(current.temperature_2m, tempUnit)}</h2>
            </div>
            <p className="text-title" style={{ marginTop: '0', zIndex: 1, position: 'relative' }}>{condition.label}</p>

            <div style={{ display: 'flex', gap: 'var(--spacing-md)', color: 'inherit', opacity: 0.85, marginTop: 'var(--spacing-xs)', zIndex: 1, position: 'relative' }}>
                <span>{t.high}: {formatTemp(todayMax, tempUnit)}</span>
                <span>{t.low}: {formatTemp(todayMin, tempUnit)}</span>
            </div>
            <p className="text-body" style={{ color: 'inherit', opacity: 0.85, marginTop: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)', zIndex: 1, position: 'relative' }}>
                {t.feelsLike} {formatTemp(current.apparent_temperature, tempUnit)}
            </p>
        </section>
    );
}
