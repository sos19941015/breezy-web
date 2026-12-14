import { describe, it, expect } from 'vitest';
import {
    convertTemp,
    formatTemp,
    convertWindSpeed,
    findCurrentHourIndex,
    parseIsoDateParts,
    formatShortMonthDay,
    getSunProgress,
    getAQILabel,
    getWindDirectionLabel,
    getMoonPhaseInfo,
} from './weatherUtils';
import { getWeatherCondition } from '../api/weather';
import { translations } from '../i18n';

describe('Unit conversions', () => {
    it('converts Celsius to Fahrenheit accurately', () => {
        expect(convertTemp(0, 'F')).toBe(32);
        expect(convertTemp(100, 'F')).toBe(212);
        expect(formatTemp(25, 'C')).toBe('25°');
        expect(formatTemp(25, 'F')).toBe('77°');
        expect(formatTemp(undefined, 'C')).toBe('--');
    });

    it('converts wind speed across km/h, m/s, and mph', () => {
        expect(convertWindSpeed(36, 'km/h')).toBe(36);
        expect(convertWindSpeed(36, 'm/s')).toBe(10);
        expect(convertWindSpeed(10, 'mph')).toBeCloseTo(6.2, 1);
    });
});

describe('Timezone-safe helpers', () => {
    it('matches current hour in target city timezone regardless of browser timezone', () => {
        const hourlyTimes = [
            '2026-12-14T08:00',
            '2026-12-14T09:00',
            '2026-12-14T10:00',
            '2026-12-14T11:00',
        ];
        expect(findCurrentHourIndex(hourlyTimes, '2026-12-14T09:15')).toBe(1);
        expect(findCurrentHourIndex(hourlyTimes, '2026-12-14T11:45')).toBe(3);
    });

    it('parses YYYY-MM-DD without UTC off-by-one shift', () => {
        expect(parseIsoDateParts('2026-01-01')).toEqual({ year: 2026, month: 1, day: 1 });
        expect(formatShortMonthDay('2026-01-01')).toBe('1/1');
        expect(formatShortMonthDay('2026-12-31')).toBe('12/31');
    });

    it('computes sun progress within target timezone', () => {
        // 2026-12-14T04:00:00Z is 12:00 in Asia/Taipei (UTC+8)
        const noonTaipei = new Date('2026-12-14T04:00:00Z');
        const progress = getSunProgress(
            noonTaipei,
            '2026-12-14T06:00',
            '2026-12-14T18:00',
            'Asia/Taipei'
        );
        expect(progress).toBeCloseTo(50, 0);
    });
});

describe('US AQI, Wind, Moon Phase, and WMO Weather Code', () => {
    it('labels US AQI values using US EPA breakpoints', () => {
        const t = translations.en;
        expect(getAQILabel(35, t)).toBe('Good');
        expect(getAQILabel(50, t)).toBe('Good');
        expect(getAQILabel(75, t)).toBe('Moderate');
        expect(getAQILabel(120, t)).toBe('Sensitive');
        expect(getAQILabel(175, t)).toBe('Unhealthy');
        expect(getAQILabel(250, t)).toBe('Very Unhealthy');
        expect(getAQILabel(350, t)).toBe('Hazardous');
    });

    it('maps wind direction degrees to 8-point compass labels', () => {
        const t = translations.en;
        expect(getWindDirectionLabel(0, t)).toBe('N');
        expect(getWindDirectionLabel(90, t)).toBe('E');
        expect(getWindDirectionLabel(180, t)).toBe('S');
        expect(getWindDirectionLabel(270, t)).toBe('W');
        expect(getWindDirectionLabel(355, t)).toBe('N');
    });

    it('returns localized moon phase names for all 4 languages', () => {
        expect(getMoonPhaseInfo(0.5, translations.en).name).toBe('Full Moon');
        expect(getMoonPhaseInfo(0.5, translations.zh).name).toBe('滿月 / 望');
        expect(getMoonPhaseInfo(0.5, translations['zh-CN']).name).toBe('满月 / 望');
        expect(getMoonPhaseInfo(0.5, translations.ja).name).toBe('満月');
    });

    it('maps WMO weather codes to icons, labels, and dynamic background classes', () => {
        expect(getWeatherCondition(0, 1, 'en')).toMatchObject({
            icon: 'Sun',
            bgClass: 'weather-bg-clear-day',
            label: 'Clear sky',
        });
        expect(getWeatherCondition(0, 0, 'en')).toMatchObject({
            icon: 'Moon',
            bgClass: 'weather-bg-clear-night',
        });
        expect(getWeatherCondition(95, 1, 'ja')).toMatchObject({
            icon: 'CloudLightning',
            bgClass: 'weather-bg-thunder',
            label: '雷雨',
        });
    });
});
