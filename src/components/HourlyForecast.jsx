import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { getWeatherCondition } from '../api/weather';
import { findCurrentHourIndex, formatTemp } from '../utils/weatherUtils';
import WeatherIcon from './WeatherIcon';

export default function HourlyForecast({ hourly, currentTime, tempUnit = 'C', t, lang }) {
    const scrollRef = useRef(null);
    const isDragging = useRef(false);
    const startX = useRef(0);
    const scrollLeft = useRef(0);

    if (!hourly) return <section className="card skeleton" style={{ height: '140px' }}></section>;

    const startIdx = findCurrentHourIndex(hourly.time, currentTime);

    const nextHours = hourly.time.slice(startIdx, startIdx + 48).map((timeStr, idx) => {
        const dataIdx = startIdx + idx;
        const hourLabel = typeof timeStr === 'string' && timeStr.length >= 16 ? timeStr.slice(11, 16) : timeStr;
        const hourNum = typeof timeStr === 'string' && timeStr.length >= 13 ? Number(timeStr.slice(11, 13)) : 12;
        const isDay =
            hourly.is_day && hourly.is_day[dataIdx] !== undefined
                ? hourly.is_day[dataIdx]
                : hourNum >= 6 && hourNum < 18
                ? 1
                : 0;

        return {
            key: timeStr,
            time: hourLabel,
            temp: hourly.temperature_2m[dataIdx],
            code: hourly.weather_code[dataIdx],
            precipitation: hourly.precipitation_probability ? hourly.precipitation_probability[dataIdx] : 0,
            isDay,
        };
    });

    const scroll = (offset) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
        }
    };

    const handleMouseDown = (e) => {
        isDragging.current = true;
        startX.current = e.pageX - scrollRef.current.offsetLeft;
        scrollLeft.current = scrollRef.current.scrollLeft;
        scrollRef.current.style.cursor = 'grabbing';
        scrollRef.current.style.scrollSnapType = 'none';
    };

    const endDrag = () => {
        isDragging.current = false;
        if (scrollRef.current) {
            scrollRef.current.style.cursor = 'grab';
            scrollRef.current.style.scrollSnapType = 'x mandatory';
        }
    };

    const handleMouseMove = (e) => {
        if (!isDragging.current) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX.current) * 2;
        scrollRef.current.scrollLeft = scrollLeft.current - walk;
    };

    return (
        <section className="card" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
                <h3 className="text-label">{t.hourlyForecast}</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="scroll-btn" onClick={() => scroll(-200)} aria-label="Scroll Left">
                        <ChevronLeft size={20} />
                    </button>
                    <button className="scroll-btn" onClick={() => scroll(200)} aria-label="Scroll Right">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
            <div
                className="horizontal-scroll"
                ref={scrollRef}
                style={{ overflowX: 'auto', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch', scrollBehavior: 'smooth', cursor: 'grab' }}
                onMouseDown={handleMouseDown}
                onMouseLeave={endDrag}
                onMouseUp={endDrag}
                onMouseMove={handleMouseMove}
            >
                {nextHours.map((hour, i) => {
                    const condition = getWeatherCondition(hour.code, hour.isDay, lang);

                    return (
                        <div key={hour.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '60px', scrollSnapAlign: 'start', userSelect: 'none' }}>
                            <span className="text-body" style={{ color: i === 0 ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-on-surface-variant)' }}>
                                {i === 0 ? t.now : hour.time}
                            </span>
                            <WeatherIcon name={condition.icon} size={28} color={condition.color} />
                            <span className="text-title" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                {formatTemp(hour.temp, tempUnit)}
                                <span style={{ fontSize: '0.75rem', color: 'var(--weather-color-rain)', marginTop: '2px', display: 'flex', alignItems: 'center' }}>
                                    <Droplets size={12} style={{ marginRight: '2px' }} />
                                    {hour.precipitation}%
                                </span>
                            </span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
