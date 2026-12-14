import SunCalc from 'suncalc';

export function convertTemp(celsius, tempUnit = 'C') {
    if (celsius === undefined || celsius === null || Number.isNaN(celsius)) return null;
    return tempUnit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatTemp(celsius, tempUnit = 'C') {
    const val = convertTemp(celsius, tempUnit);
    if (val === null) return '--';
    return `${Math.round(val)}°`;
}

export function convertWindSpeed(kmh, windUnit = 'km/h') {
    if (kmh === undefined || kmh === null || Number.isNaN(kmh)) return null;
    if (windUnit === 'm/s') return +(kmh / 3.6).toFixed(1);
    if (windUnit === 'mph') return +(kmh * 0.621371).toFixed(1);
    return +Number(kmh).toFixed(1);
}

/**
 * Finds the starting index in Open-Meteo's `hourly.time` array matching the target city's
 * `current.time` string (both are in the target city's local timezone, e.g. "2026-12-14T14:15").
 */
export function findCurrentHourIndex(hourlyTimes, currentTimeStr) {
    if (!Array.isArray(hourlyTimes) || hourlyTimes.length === 0) return 0;

    if (typeof currentTimeStr === 'string' && currentTimeStr.length >= 13) {
        const hourPrefix = currentTimeStr.slice(0, 13); // "YYYY-MM-DDTHH"
        const exactIdx = hourlyTimes.findIndex((t) => typeof t === 'string' && t.startsWith(hourPrefix));
        if (exactIdx !== -1) return exactIdx;

        // Lexicographical fallback for ISO local timestamps
        const nextIdx = hourlyTimes.findIndex((t) => t >= currentTimeStr);
        if (nextIdx !== -1) return nextIdx;
    }

    // Fallback: compare against current browser time if API current.time is unavailable
    const now = Date.now();
    let bestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < hourlyTimes.length; i++) {
        const diff = Math.abs(now - new Date(hourlyTimes[i]).getTime());
        if (diff < minDiff) {
            minDiff = diff;
            bestIdx = i;
        }
    }
    return bestIdx;
}

/**
 * Safely parses "YYYY-MM-DD" without UTC timezone shift.
 */
export function parseIsoDateParts(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return null;
    return {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
    };
}

export function getDayLabel(dateStr, isToday, t, lang) {
    if (isToday) return t.today;
    const parts = parseIsoDateParts(dateStr);
    const localeMap = { zh: 'zh-TW', 'zh-CN': 'zh-CN', ja: 'ja-JP', en: 'en-US' };
    const dateObj = parts
        ? new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0)
        : new Date(dateStr);
    return dateObj.toLocaleDateString(localeMap[lang] || 'en-US', { weekday: 'short' });
}

export function formatShortMonthDay(dateStr) {
    const parts = parseIsoDateParts(dateStr);
    if (parts) return `${parts.month}/${parts.day}`;
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function formatTimeInTimezone(date, tz) {
    if (!date || Number.isNaN(date.getTime())) return '--:--';
    try {
        return new Intl.DateTimeFormat('en-GB', {
            timeZone: tz && tz !== 'auto' ? tz : undefined,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(date);
    } catch {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }
}

/**
 * Returns "YYYY-MM-DDTHH:MM" representing `date` in target `tz`.
 */
export function getTargetLocalIsoString(date, tz) {
    try {
        return new Intl.DateTimeFormat('sv-SE', {
            timeZone: tz && tz !== 'auto' ? tz : undefined,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        })
            .format(date)
            .replace(' ', 'T');
    } catch {
        return date.toISOString().slice(0, 16);
    }
}

function isoLocalToMinutes(isoStr) {
    if (typeof isoStr !== 'string' || isoStr.length < 16) return null;
    const h = Number(isoStr.slice(11, 13));
    const m = Number(isoStr.slice(14, 16));
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
}

/**
 * Calculates sun progress (0-100) using target city local wall-clock time.
 */
export function getSunProgress(now, sunriseStr, sunsetStr, timezone) {
    const riseMin = isoLocalToMinutes(sunriseStr);
    const setMin = isoLocalToMinutes(sunsetStr);
    if (riseMin === null || setMin === null || setMin <= riseMin) return 0;

    const localIso = getTargetLocalIsoString(now, timezone);
    const nowMin = isoLocalToMinutes(localIso);
    if (nowMin === null) return 0;

    if (nowMin >= setMin) return 100;
    if (nowMin <= riseMin) return 0;
    return Math.min(100, Math.max(0, ((nowMin - riseMin) / (setMin - riseMin)) * 100));
}

/**
 * Computes consistent moonrise, moonset, progress (0-100), and phase using real UTC timestamps.
 */
export function getMoonData(now, lat, lon, timezone) {
    const searchDates = [-1, 0, 1, 2].map((offset) => new Date(now.getTime() + offset * 86400000));
    const seen = new Set();
    const allEvents = [];

    for (const d of searchDates) {
        const times = SunCalc.getMoonTimes(d, lat, lon, true);
        if (times.rise && !Number.isNaN(times.rise.getTime())) {
            const key = `rise-${Math.round(times.rise.getTime() / 60000)}`;
            if (!seen.has(key)) {
                seen.add(key);
                allEvents.push({ type: 'rise', time: times.rise });
            }
        }
        if (times.set && !Number.isNaN(times.set.getTime())) {
            const key = `set-${Math.round(times.set.getTime() / 60000)}`;
            if (!seen.has(key)) {
                seen.add(key);
                allEvents.push({ type: 'set', time: times.set });
            }
        }
    }

    allEvents.sort((a, b) => a.time.getTime() - b.time.getTime());

    const nowMs = now.getTime();
    const prevRise = allEvents.filter((e) => e.type === 'rise' && e.time.getTime() <= nowMs).pop();
    const nextSetAfterRise = prevRise
        ? allEvents.find((e) => e.type === 'set' && e.time.getTime() > prevRise.time.getTime())
        : null;
    const prevSet = allEvents.filter((e) => e.type === 'set' && e.time.getTime() <= nowMs).pop();

    let rise = null;
    let set = null;

    if (prevRise && (!prevSet || prevRise.time.getTime() > prevSet.time.getTime())) {
        // Moon is currently above the horizon
        rise = prevRise.time;
        set = nextSetAfterRise ? nextSetAfterRise.time : null;
    } else {
        // Moon is currently below the horizon -> show upcoming visibility period
        const nextRise = allEvents.find((e) => e.type === 'rise' && e.time.getTime() > nowMs);
        if (nextRise) {
            rise = nextRise.time;
            set = allEvents.find((e) => e.type === 'set' && e.time.getTime() > nextRise.time.getTime())?.time || null;
        } else {
            rise = prevRise ? prevRise.time : null;
            set = nextSetAfterRise ? nextSetAfterRise.time : null;
        }
    }

    const todayTimes = SunCalc.getMoonTimes(now, lat, lon, true);
    let progress = 0;
    if (rise && set) {
        const rMs = rise.getTime();
        const sMs = set.getTime();
        if (sMs > rMs) {
            if (nowMs >= sMs) progress = 100;
            else if (nowMs >= rMs) progress = ((nowMs - rMs) / (sMs - rMs)) * 100;
            else progress = 0;
        }
    } else if (todayTimes.alwaysUp) {
        progress = 100;
    }

    const illum = SunCalc.getMoonIllumination(now);

    return {
        rise,
        set,
        riseText: formatTimeInTimezone(rise, timezone),
        setText: formatTimeInTimezone(set, timezone),
        progress: Math.min(100, Math.max(0, progress)),
        phase: illum.phase,
    };
}

export function getMoonPhaseInfo(phase, t) {
    if (phase < 0.03 || phase > 0.97) return { emoji: '🌑', name: t.moonNew || 'New Moon' };
    if (phase < 0.22) return { emoji: '🌒', name: t.moonWaxingCrescent || 'Waxing Crescent' };
    if (phase < 0.28) return { emoji: '🌓', name: t.moonFirstQuarter || 'First Quarter' };
    if (phase < 0.47) return { emoji: '🌔', name: t.moonWaxingGibbous || 'Waxing Gibbous' };
    if (phase < 0.53) return { emoji: '🌕', name: t.moonFull || 'Full Moon' };
    if (phase < 0.71) return { emoji: '🌖', name: t.moonWaningGibbous || 'Waning Gibbous' };
    if (phase < 0.79) return { emoji: '🌗', name: t.moonLastQuarter || 'Last Quarter' };
    return { emoji: '🌘', name: t.moonWaningCrescent || 'Waning Crescent' };
}

export function getUVColor(uvi) {
    if (uvi <= 2) return '#22c55e';
    if (uvi <= 5) return '#eab308';
    if (uvi <= 7) return '#f97316';
    if (uvi <= 10) return '#ef4444';
    return '#a855f7';
}

function interpolateColor(val, colorStops) {
    let lower = colorStops[0];
    let upper = colorStops[colorStops.length - 1];
    for (let i = 0; i < colorStops.length - 1; i++) {
        if (val >= colorStops[i].v && val <= colorStops[i + 1].v) {
            lower = colorStops[i];
            upper = colorStops[i + 1];
            break;
        }
    }
    const ratio = upper.v > lower.v ? (val - lower.v) / (upper.v - lower.v) : 0;
    const r = Math.round(lower.r + ratio * (upper.r - lower.r));
    const g = Math.round(lower.g + ratio * (upper.g - lower.g));
    const b = Math.round(lower.b + ratio * (upper.b - lower.b));
    return `rgb(${r}, ${g}, ${b})`;
}

/**
 * US EPA AQI Color Scale (matches Open-Meteo `us_aqi`):
 * 0-50 Good, 51-100 Moderate, 101-150 Sensitive, 151-200 Unhealthy, 201-300 Very Unhealthy, 301-500 Hazardous
 */
export function getAQIColor(aqiValue) {
    if (aqiValue === '--' || aqiValue === undefined || aqiValue === null) return '';
    const val = Math.max(0, Math.min(500, parseFloat(aqiValue)));
    const stops = [
        { v: 0, r: 76, g: 175, b: 80 },     // Green (Good: 0-50)
        { v: 50, r: 76, g: 175, b: 80 },
        { v: 100, r: 251, g: 192, b: 45 },  // Yellow (Moderate: 51-100)
        { v: 150, r: 255, g: 152, b: 0 },   // Orange (Sensitive: 101-150)
        { v: 200, r: 244, g: 67, b: 54 },   // Red (Unhealthy: 151-200)
        { v: 300, r: 156, g: 39, b: 176 },  // Purple (Very Unhealthy: 201-300)
        { v: 500, r: 126, g: 0, b: 35 },    // Maroon (Hazardous: 301-500)
    ];
    return interpolateColor(val, stops);
}

export function getAQILabel(aqiValue, t) {
    if (aqiValue === '--' || aqiValue === undefined || aqiValue === null) return '';
    const v = parseFloat(aqiValue);
    if (v > 300) return t.aqiL6 || 'Hazardous';
    if (v > 200) return t.aqiL5 || 'Very Unhealthy';
    if (v > 150) return t.aqiL4 || 'Unhealthy';
    if (v > 100) return t.aqiL3 || 'Sensitive';
    if (v > 50) return t.aqiL2 || 'Moderate';
    return t.aqiL1 || 'Good';
}

export function getPollutantColor(type, val) {
    if (val === '--' || val === undefined || val === null) return 'rgba(255,255,255,0.2)';
    const v = parseFloat(val);
    switch (type) {
        case 'pm25':
            if (v <= 12) return '#4caf50';
            if (v <= 35.4) return '#fbc02d';
            if (v <= 55.4) return '#ff9800';
            if (v <= 150.4) return '#f44336';
            if (v <= 250.4) return '#9c27b0';
            return '#7e0023';
        case 'pm10':
            if (v <= 54) return '#4caf50';
            if (v <= 154) return '#fbc02d';
            if (v <= 254) return '#ff9800';
            if (v <= 354) return '#f44336';
            if (v <= 424) return '#9c27b0';
            return '#7e0023';
        case 'no2':
            if (v <= 40) return '#4caf50';
            if (v <= 100) return '#fbc02d';
            if (v <= 200) return '#ff9800';
            if (v <= 400) return '#f44336';
            return '#9c27b0';
        case 'so2':
            if (v <= 40) return '#4caf50';
            if (v <= 100) return '#fbc02d';
            if (v <= 350) return '#ff9800';
            if (v <= 500) return '#f44336';
            return '#9c27b0';
        default:
            if (v <= 50) return '#4caf50';
            if (v <= 100) return '#fbc02d';
            return '#ff9800';
    }
}

export function getTempColor(tempC) {
    if (tempC < 10) return '#3b82f6';
    if (tempC < 20) return '#06b6d4';
    if (tempC < 28) return '#22c55e';
    if (tempC < 33) return '#f97316';
    return '#ef4444';
}

export function getHumidityColor(hum) {
    const h = Math.min(100, Math.max(0, hum));
    const lightness = 80 - h * 0.4;
    return `hsl(210, 100%, ${lightness}%)`;
}

export function getWindDirectionLabel(degree, t) {
    const d = ((degree % 360) + 360 + 22.5) % 360;
    if (d < 45) return t.windN;
    if (d < 90) return t.windNE;
    if (d < 135) return t.windE;
    if (d < 180) return t.windSE;
    if (d < 225) return t.windS;
    if (d < 270) return t.windSW;
    if (d < 315) return t.windW;
    return t.windNW;
}

export function getVisibilityLabel(visKm, t) {
    if (visKm === '--') return '';
    if (visKm >= 10) return t.visExcellent;
    if (visKm >= 4) return t.visGood;
    if (visKm >= 1) return t.visModerate;
    return t.visPoor;
}

export function getPressureLabel(presHpa, t) {
    if (presHpa === '--') return '';
    if (presHpa > 1020) return t.presHigh;
    if (presHpa < 1000) return t.presLow;
    return t.presNormal;
}
