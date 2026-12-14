import { useState, useEffect } from 'react';
import { Droplets, Sun, Eye, Gauge, Thermometer } from 'lucide-react';
import {
    convertTemp,
    formatTemp,
    getUVColor,
    getTempColor,
    getHumidityColor,
    getVisibilityLabel,
    getPressureLabel,
} from '../utils/weatherUtils';
import MetricCard from './details/MetricCard';
import WindCard from './details/WindCard';
import AqiCard from './details/AqiCard';
import AstronomyCard from './details/AstronomyCard';

export default function WeatherDetails({
    lat = 25.033,
    lon = 121.565,
    current,
    daily,
    timezone = 'auto',
    tempUnit = 'C',
    windUnit = 'km/h',
    t,
}) {
    const [currentTime, setCurrentTime] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    if (!current) {
        return (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'var(--spacing-md)' }}>
                <section className="card skeleton" style={{ height: '120px' }} />
                <section className="card skeleton" style={{ height: '120px' }} />
            </div>
        );
    }

    const uvIndex =
        current.is_day === 0
            ? 0
            : current.uv_index !== undefined
            ? current.uv_index
            : daily?.uv_index_max?.[0] || 0;

    const uvColor = getUVColor(uvIndex);
    const uvLabel =
        uvIndex >= 11 ? t.uvExtreme : uvIndex >= 8 ? t.uvVeryHigh : uvIndex >= 6 ? t.uvHigh : uvIndex >= 3 ? t.uvModerate : t.uvLow;

    const humColor = getHumidityColor(current.relative_humidity_2m);
    const humLabel =
        current.relative_humidity_2m >= 65
            ? t.humWet || 'Humid'
            : current.relative_humidity_2m <= 30
            ? t.humDry || 'Dry'
            : t.humComfortable || 'Comfortable';

    const feelsColor = getTempColor(current.apparent_temperature);
    const feelsLabel =
        current.apparent_temperature >= 33
            ? t.tempHot || 'Hot'
            : current.apparent_temperature < 10
            ? t.tempCold || 'Cold'
            : t.tempComfortable || 'Comfortable';
    const feelsVal = Math.round(convertTemp(current.apparent_temperature, tempUnit));

    const visibilityVal =
        current.visibility !== undefined && current.visibility !== null ? Math.round(current.visibility / 1000) : '--';
    const pressureVal =
        current.surface_pressure !== undefined && current.surface_pressure !== null ? Math.round(current.surface_pressure) : '--';

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'var(--spacing-md)' }}>
            <WindCard
                windSpeedKmh={current.wind_speed_10m || 0}
                windGustsKmh={current.wind_gusts_10m}
                windDir={current.wind_direction_10m || 0}
                windUnit={windUnit}
                t={t}
            />

            <MetricCard
                icon={<Droplets size={20} color={humColor} />}
                title={t.humidity}
                value={current.relative_humidity_2m}
                unit="%"
                status={humLabel}
                accentColor={humColor}
                extra={
                    current.dew_point_2m !== undefined && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', opacity: 0.8 }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--md-sys-color-on-surface-variant)' }}>{t.dewPoint}:</span>
                            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{formatTemp(current.dew_point_2m, tempUnit)}</span>
                        </div>
                    )
                }
                barValue={current.relative_humidity_2m}
                barMax={100}
            />

            <MetricCard
                icon={<Sun size={20} color={uvColor} />}
                title={t.uvIndex}
                value={uvIndex}
                valueColor={uvColor}
                status={uvLabel}
                accentColor={uvColor}
                barValue={uvIndex}
                barMax={15}
            />

            <MetricCard
                icon={<Thermometer size={20} color={feelsColor} />}
                title={t.feelsLike}
                value={feelsVal}
                unit="°"
                valueColor={feelsColor}
                status={feelsLabel}
                accentColor={feelsColor}
                barValue={Math.max(0, current.apparent_temperature + 10)}
                barMax={50}
            />

            <MetricCard
                icon={<Eye size={20} color="#8b5cf6" />}
                title={t.visibility}
                value={visibilityVal}
                unit="km"
                status={getVisibilityLabel(visibilityVal, t)}
                accentColor="#8b5cf6"
                barValue={current.visibility ? Math.min(24000, current.visibility) : 0}
                barMax={24000}
            />

            <MetricCard
                icon={<Gauge size={20} color="#14b8a6" />}
                title={t.pressure}
                value={pressureVal}
                unit="hPa"
                status={getPressureLabel(pressureVal, t)}
                accentColor="#14b8a6"
                barValue={current.surface_pressure ? Math.max(0, current.surface_pressure - 950) : 0}
                barMax={100}
            />

            <AqiCard
                aqi={current.aqi !== undefined ? current.aqi : '--'}
                pm25={current.pm2_5 !== undefined ? current.pm2_5 : '--'}
                pm10={current.pm10 !== undefined ? current.pm10 : '--'}
                no2={current.no2 !== undefined ? current.no2 : '--'}
                so2={current.so2 !== undefined ? current.so2 : '--'}
                t={t}
            />

            <AstronomyCard
                now={currentTime}
                lat={lat}
                lon={lon}
                sunriseStr={daily?.sunrise?.[0]}
                sunsetStr={daily?.sunset?.[0]}
                timezone={timezone}
                t={t}
            />
        </div>
    );
}
