import { useState } from 'react';
import { Droplets, Sun, Sunrise, Sunset, ChevronDown, ChevronUp } from 'lucide-react';
import { getWeatherCondition } from '../api/weather';
import { formatTemp, getDayLabel, formatShortMonthDay } from '../utils/weatherUtils';
import WeatherIcon from './WeatherIcon';

export default function DailyForecast({ daily, tempUnit = 'C', t, lang }) {
    const [expandedIdx, setExpandedIdx] = useState(null);

    if (!daily) return <section className="card skeleton" style={{ height: '300px' }}></section>;

    const days = daily.time.map((time, idx) => ({
        time,
        maxTemp: daily.temperature_2m_max[idx],
        minTemp: daily.temperature_2m_min[idx],
        code: daily.weather_code[idx],
        pop: daily.precipitation_probability_max ? daily.precipitation_probability_max[idx] : 0,
        rainSum: daily.precipitation_sum ? daily.precipitation_sum[idx] : 0,
        uvMax: daily.uv_index_max ? daily.uv_index_max[idx] : null,
        sunrise: daily.sunrise?.[idx]?.slice(11, 16) || '--:--',
        sunset: daily.sunset?.[idx]?.slice(11, 16) || '--:--',
    }));

    const weekMin = Math.min(...days.map((d) => d.minTemp));
    const weekMax = Math.max(...days.map((d) => d.maxTemp));
    const weekRange = Math.max(1, weekMax - weekMin);

    return (
        <section className="card">
            <h3 className="text-label" style={{ marginBottom: 'var(--spacing-xs)' }}>{t.sevenDayForecast}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {days.map((day, i) => {
                    const condition = getWeatherCondition(day.code, 1, lang);
                    const isExpanded = expandedIdx === i;
                    const leftPct = ((day.minTemp - weekMin) / weekRange) * 100;
                    const widthPct = Math.max(8, ((day.maxTemp - day.minTemp) / weekRange) * 100);

                    return (
                        <div key={day.time}>
                            <button
                                type="button"
                                className="daily-row-btn"
                                onClick={() => setExpandedIdx(isExpanded ? null : i)}
                                aria-expanded={isExpanded}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', width: '64px', flexShrink: 0 }}>
                                    <span className="text-body" style={{ fontWeight: i === 0 ? '600' : '400', lineHeight: 1.2 }}>
                                        {getDayLabel(day.time, i === 0, t, lang)}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--md-sys-color-on-surface-variant)', opacity: 0.8 }}>
                                        {formatShortMonthDay(day.time)}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '88px', flex: '0 1 130px' }}>
                                    <WeatherIcon name={condition.icon} size={24} color={condition.color} />
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                                        <span className="text-body" style={{ color: 'var(--md-sys-color-on-surface-variant)', fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '90px' }}>
                                            {condition.label}
                                        </span>
                                        {day.pop !== undefined && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--weather-color-rain)', fontSize: '0.72rem', fontWeight: 500 }}>
                                                <Droplets size={11} />
                                                <span>{day.pop}%</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-end' }}>
                                    <span className="text-body" style={{ color: 'var(--md-sys-color-on-surface-variant)', fontSize: '0.9rem', minWidth: '30px', textAlign: 'right' }}>
                                        {formatTemp(day.minTemp, tempUnit)}
                                    </span>
                                    <div className="temp-bar-track" aria-hidden="true">
                                        <div
                                            className="temp-bar-fill"
                                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                        />
                                    </div>
                                    <span className="text-title" style={{ fontSize: '1rem', minWidth: '30px', textAlign: 'right' }}>
                                        {formatTemp(day.maxTemp, tempUnit)}
                                    </span>
                                    {isExpanded ? <ChevronUp size={16} opacity={0.6} /> : <ChevronDown size={16} opacity={0.6} />}
                                </div>
                            </button>

                            {isExpanded && (
                                <div className="daily-expanded-details">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <span style={{ opacity: 0.7, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Droplets size={13} color="var(--weather-color-rain)" />
                                            {t.rainSum}
                                        </span>
                                        <span style={{ fontWeight: 600 }}>{(day.rainSum || 0).toFixed(1)} mm</span>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <span style={{ opacity: 0.7, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Sun size={13} color="#f59e0b" />
                                            {t.uvMax}
                                        </span>
                                        <span style={{ fontWeight: 600 }}>{day.uvMax !== null ? day.uvMax.toFixed(1) : '--'}</span>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <span style={{ opacity: 0.7, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Sunrise size={13} color="#fcd34d" /> / <Sunset size={13} color="#f59e0b" />
                                        </span>
                                        <span style={{ fontWeight: 600 }}>{day.sunrise} – {day.sunset}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
