import {
    Sun,
    Moon,
    CloudSun,
    CloudMoon,
    Cloud,
    CloudFog,
    CloudDrizzle,
    CloudRain,
    CloudSnow,
    CloudLightning,
} from 'lucide-react';

const WEATHER_ICON_MAP = {
    Sun,
    Moon,
    CloudSun,
    CloudMoon,
    Cloud,
    CloudFog,
    CloudDrizzle,
    CloudRain,
    CloudSnow,
    CloudLightning,
};

export default function WeatherIcon({ name, size = 24, color, ...props }) {
    const Icon = WEATHER_ICON_MAP[name] || Cloud;
    return <Icon size={size} color={color} {...props} />;
}
