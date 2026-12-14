# Breezy Web (微風天氣) 🌤️

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0061a4?style=flat-square&logo=github)](https://sos19941015.github.io/breezy-web/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](./LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)

A modern, responsive weather Progressive Web App (PWA) inspired by **[Breezy Weather](https://github.com/breezy-weather/breezy-weather)**, built with React, Vite, and Material 3 design principles.

一款以 Material 3 設計規範打造、深受 **[Breezy Weather](https://github.com/breezy-weather/breezy-weather)** 啟發的現代化天氣漸進式網頁應用程式（PWA），支援離線安裝、跨時區精準預報與多語系切換。

---

## ✨ Features (功能亮點)

### 🎨 Design & Personalization (介面與個人化)
- **Material 3 Theme System**: Supports **Auto / Light / Dark** manual theme switching with tonal color tokens (`--md-sys-color-*`).
- **Dynamic Weather Backgrounds**: Adaptive gradients and animated weather effects (clear day/night, clouds, rain, snow, thunder) that respect `prefers-reduced-motion`.
- **Customizable Units**: Switch seamlessly between `°C / °F` and `km/h` / `m/s` / `mph`, persisted in `localStorage`.
- **PWA Support**: Installable on desktop and mobile with an in-app install button and Workbox `NetworkFirst` API caching for offline viewing.

### 📊 Weather & Astronomy Data (氣象與天文資訊)
- **48-Hour Hourly Forecast**: Timezone-accurate hourly temperature, day/night icons, and precipitation probability with smooth drag/button scrolling.
- **7-Day Daily Forecast**: Material 3 temperature range bars showing weekly trends at a glance, plus expandable rows for daily rainfall total, max UV, and sunrise/sunset.
- **Comprehensive Metrics**:
  - Wind speed, gusts, and animated compass direction.
  - Humidity with dew point, UV index, feels-like temperature, visibility, and atmospheric pressure.
  - **Air Quality (US EPA AQI)** with color-coded `PM2.5`, `PM10`, `NO2`, and `SO2` breakdown.
  - **Sun & Moon Cycles**: Real-time target-city clock, sunrise/sunset progress, and UTC-accurate moonrise/moonset & localized moon phases via SunCalc.

### 📍 Smart Location & Navigation (定位與搜尋)
- **Instant Startup**: Loads the last viewed location from cache immediately while supporting GPS and IP geolocation fallback.
- **Debounced City Search**: Instant autocomplete suggestions powered by OpenStreetMap Nominatim.
- **Interactive Map Picker**: Lazy-loaded Leaflet map modal for pinpointing any coordinate worldwide.
- **Favorites & External Sources**: Save frequent locations with region/country labels, and jump to AccuWeather, The Weather Channel, MSN Weather, Google Weather, or Windy.com for the same coordinates.
- **Multi-language**: Full localization in **繁體中文**, **English**, **日本語**, and **简体中文**.

---

## 🛠️ Tech Stack (技術棧)

| Category | Tools |
| :--- | :--- |
| **Framework** | [React 18](https://react.dev/) (Hooks, Lazy/Suspense) |
| **Build & PWA** | [Vite 5](https://vitejs.dev/), [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) |
| **Map & Astronomy** | [Leaflet](https://leafletjs.com/), [SunCalc](https://github.com/mourner/suncalc) |
| **Icons & Styling** | [Lucide React](https://lucide.dev/) (tree-shaken), Vanilla CSS + Material 3 CSS Variables |
| **APIs** | [Open-Meteo](https://open-meteo.com/) (Weather & Air Quality), [Nominatim](https://nominatim.openstreetmap.org/) (Geocoding), [ipapi](https://ipapi.co/) (IP Fallback) |
| **Quality & CI** | [ESLint 9](https://eslint.org/), [Vitest](https://vitest.dev/), GitHub Actions → GitHub Pages |

---

## 📁 Project Structure (專案結構)

```text
src/
├── api/
│   └── weather.js            # Open-Meteo, Nominatim & IP API services (with AbortSignal)
├── components/
│   ├── details/              # Modular metric cards (Wind, AQI, Astronomy, MetricCard)
│   ├── About.jsx
│   ├── CurrentWeather.jsx
│   ├── DailyForecast.jsx     # 7-day forecast with M3 range bars & expandable details
│   ├── Favorites.jsx
│   ├── HourlyForecast.jsx
│   ├── MapPicker.jsx         # Lazy-loaded Leaflet coordinate picker
│   ├── WeatherDetails.jsx
│   ├── WeatherEffects.jsx
│   └── WeatherIcon.jsx       # Tree-shakeable weather icon map
├── hooks/
│   ├── usePreferences.js     # Theme, language, temperature & wind units
│   ├── usePWAInstall.js      # PWA install prompt state
│   └── useWeather.js         # Weather fetching, caching, race-condition guard & favorites
├── utils/
│   ├── weatherUtils.js       # Unit conversions, timezone-safe helpers, AQI & moon math
│   └── weatherUtils.test.js  # Vitest unit tests
├── i18n.js                   # Translations (zh, en, ja, zh-CN)
├── index.css                 # Material 3 design tokens & responsive styles
├── App.jsx
└── main.jsx                  # App entry & PWA Service Worker registration
```

---

## 🚀 Development (開發與指令)

```bash
# 1. Clone & install
git clone https://github.com/sos19941015/breezy-web.git
cd breezy-web
npm ci

# 2. Start local dev server (with PWA dev preview)
npm run dev

# 3. Lint & run unit tests
npm run lint
npm test

# 4. Production build & preview
npm run build
npm run preview
```

---

## 📜 Credits & License

- **Design Inspiration**: [Breezy Weather](https://github.com/breezy-weather/breezy-weather)
- **Weather & Air Quality Data**: [Open-Meteo](https://open-meteo.com/)
- **Map & Geocoding**: [OpenStreetMap](https://www.openstreetmap.org/) / Nominatim
- **License**: [MIT License](./LICENSE) — Made with ❤️ by **Rex**.
