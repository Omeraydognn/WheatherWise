import axios from 'axios';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const AQI_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/**
 * Safely extract a value, returning null if missing
 */
const safe = (val, fallback = null) => {
  return val === undefined || val === null || Number.isNaN(val) ? fallback : val;
};

/**
 * Map WMO weather codes to condition string and OpenWeatherMap icon code
 */
const getWMOMapping = (code, isDay = 1) => {
  const d = isDay ? 'd' : 'n';
  
  // Map WMO codes to OpenWeatherMap icon codes
  const owmIconCode = {
    0: `01${d}`, 1: `02${d}`, 2: `03${d}`, 3: `04${d}`,
    45: `50${d}`, 48: `50${d}`,
    51: `09${d}`, 53: `09${d}`, 55: `09${d}`, 56: `09${d}`, 57: `09${d}`,
    61: `10${d}`, 63: `10${d}`, 65: `10${d}`, 66: `13${d}`, 67: `13${d}`,
    71: `13${d}`, 73: `13${d}`, 75: `13${d}`, 77: `13${d}`,
    80: `09${d}`, 81: `09${d}`, 82: `09${d}`, 85: `13${d}`, 86: `13${d}`,
    95: `11${d}`, 96: `11${d}`, 99: `11${d}`,
  };

  const textMapping = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Depositing rime fog',
    51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
    56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
    61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
    66: 'Light freezing rain', 67: 'Heavy freezing rain',
    71: 'Slight snow fall', 73: 'Moderate snow fall', 75: 'Heavy snow fall', 77: 'Snow grains',
    80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
    85: 'Slight snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail',
  };

  const iconCode = owmIconCode[code] || `03${d}`;
  const text = textMapping[code] || 'Unknown';

  return {
    text,
    icon: iconCode,
    iconUrl: `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  };
};

/**
 * Normalizer for Open-Meteo Current Data
 */
const normalizeCurrent = (data, geoData) => {
  const c = data.current;
  const wmo = getWMOMapping(c.weather_code, c.is_day);
  const now = Math.floor(Date.now() / 1000);

  return {
    temp: safe(Math.round(c.temperature_2m)),
    feelsLike: safe(Math.round(c.apparent_temperature)),
    tempMin: null, // set from daily
    tempMax: null, // set from daily
    humidity: safe(c.relative_humidity_2m),
    pressure: safe(Math.round(c.surface_pressure)),
    visibility: safe(c.visibility, 10000), 
    windSpeed: safe(Math.round(c.wind_speed_10m)),
    windDeg: safe(c.wind_direction_10m),
    windGust: safe(c.wind_gusts_10m ? Math.round(c.wind_gusts_10m) : null),
    clouds: safe(c.cloud_cover),
    condition: wmo.text,
    description: wmo.text,
    icon: wmo.iconUrl,
    conditionCode: c.weather_code,
    uv: null, // set from daily
    sunrise: null, // set from daily
    sunset: null, // set from daily
    isDay: c.is_day,
    dt: now,
    timezone: data.timezone,
    city: geoData.name,
    country: geoData.country,
    region: geoData.admin1 || '',
    coord: { lat: geoData.lat, lon: geoData.lon },
  };
};

/**
 * Normalizer for Open-Meteo Forecast Data
 */
const normalizeForecast = (data) => {
  const daily = [];
  const hourly = [];
  
  const d = data.daily;
  if (d && d.time) {
    for (let i = 0; i < d.time.length; i++) {
      const wmo = getWMOMapping(d.weather_code[i], 1);
      daily.push({
        date: d.time[i],
        dt: Math.floor(new Date(d.time[i]).getTime() / 1000),
        tempMax: safe(Math.round(d.temperature_2m_max[i])),
        tempMin: safe(Math.round(d.temperature_2m_min[i])),
        condition: wmo.text,
        icon: wmo.iconUrl,
        pop: safe(d.precipitation_probability_max[i], 0),
        humidity: 50, // default, not in daily
        windSpeed: safe(Math.round(d.wind_speed_10m_max[i]), 0),
        uv: safe(d.uv_index_max[i]),
        sunrise: d.sunrise[i],
        sunset: d.sunset[i],
      });
    }
  }

  const h = data.hourly;
  if (h && h.time) {
    const now = Date.now();
    for (let i = 0; i < h.time.length; i++) {
      const timeMs = new Date(h.time[i] + 'Z').getTime() - (data.utc_offset_seconds * 1000);
      if (timeMs >= now - 3600000 && hourly.length < 24) {
        const wmo = getWMOMapping(h.weather_code[i], h.is_day ? h.is_day[i] : 1);
        hourly.push({
          dt: Math.floor(timeMs / 1000),
          temp: safe(Math.round(h.temperature_2m[i])),
          feelsLike: safe(Math.round(h.apparent_temperature[i])),
          humidity: safe(h.relative_humidity_2m[i]),
          windSpeed: safe(Math.round(h.wind_speed_10m[i])),
          condition: wmo.text,
          description: wmo.text,
          icon: wmo.iconUrl,
          pop: safe(h.precipitation_probability[i], 0),
          uv: safe(h.uv_index[i], 0),
        });
      }
    }
  }

  return { daily, hourly };
};

/**
 * Parse sunrise/sunset time string to unix timestamp
 */
const parseISOToUnix = (isoStr) => {
  if (!isoStr) return null;
  return Math.floor(new Date(isoStr).getTime() / 1000);
};

/**
 * Reverse geocode coordinates to City Name using BigDataCloud's free API
 */
const fetchLocationName = async (lat, lon) => {
  try {
    const res = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client`, {
      params: { latitude: lat, longitude: lon, localityLanguage: 'en' }
    });
    return res.data.city || res.data.locality || res.data.principalSubdivision || 'Unknown Location';
  } catch (error) {
    console.warn('Reverse geocoding failed:', error);
    return 'Unknown Location';
  }
};

/**
 * Main Fetch Data by Coordinates
 */
export const fetchWeatherByCoords = async (lat, lon, cityName = 'Current Location') => {
  try {
    let finalCityName = cityName;
    if (cityName === 'Current Location') {
      const resolvedName = await fetchLocationName(lat, lon);
      finalCityName = resolvedName;
    }

    // 1. Fetch main weather data
    const weatherRes = await axios.get(WEATHER_URL, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility',
        hourly: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index,is_day',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'auto'
      }
    });

    // 2. Fetch air quality data
    let airQuality = null;
    try {
      const aqiRes = await axios.get(AQI_URL, {
        params: { latitude: lat, longitude: lon, current: 'pm10,pm2_5,us_aqi', timezone: 'auto' }
      });
      if (aqiRes.data && aqiRes.data.current) {
        const aq = aqiRes.data.current;
        const usAqi = safe(aq.us_aqi);
        let label = 'Unknown';
        if (usAqi <= 50) label = 'Good';
        else if (usAqi <= 100) label = 'Moderate';
        else if (usAqi <= 150) label = 'Unhealthy (Sensitive)';
        else if (usAqi <= 200) label = 'Unhealthy';
        else if (usAqi > 200) label = 'Hazardous';

        airQuality = {
          index: usAqi,
          label,
          pm25: safe(aq.pm2_5),
          pm10: safe(aq.pm10),
        };
      }
    } catch (e) {
      console.warn('AQI fetch failed, skipping', e);
    }

    const current = normalizeCurrent(weatherRes.data, { name: finalCityName, lat, lon });
    const { daily, hourly } = normalizeForecast(weatherRes.data);

    // Merge daily data into current
    if (daily.length > 0) {
      current.tempMin = daily[0].tempMin;
      current.tempMax = daily[0].tempMax;
      current.uv = daily[0].uv;
      current.sunrise = parseISOToUnix(daily[0].sunrise);
      current.sunset = parseISOToUnix(daily[0].sunset);
    }

    return {
      current,
      hourly,
      daily,
      airQuality,
      error: null,
    };
  } catch (error) {
    console.error('Open-Meteo Weather API error:', error);
    return {
      current: null, hourly: [], daily: [], airQuality: null,
      error: 'Failed to fetch real weather data from Open-Meteo.',
    };
  }
};

/**
 * Fetch weather data by City Name (First Geocodes, then fetches coords)
 */
export const fetchWeatherByCity = async (city) => {
  try {
    const geoRes = await axios.get(GEO_URL, { params: { name: city, count: 1, language: 'en', format: 'json' } });
    const results = geoRes.data.results;
    if (!results || results.length === 0) {
      throw new Error('City not found');
    }
    
    const location = results[0];
    const cityName = `${location.name}${location.country ? ', ' + location.country : ''}`;
    
    return await fetchWeatherByCoords(location.latitude, location.longitude, cityName);
  } catch (error) {
    console.error('Geo API error:', error);
    return {
      current: null, hourly: [], daily: [], airQuality: null,
      error: 'City not found or Geocoding failed.',
    };
  }
};

/**
 * Search cities for autocomplete
 */
export const searchCities = async (query) => {
  if (!query || query.length < 2) return [];
  try {
    const res = await axios.get(GEO_URL, {
      params: { name: query, count: 5, language: 'en', format: 'json' }
    });
    return (res.data.results || []).map((c) => ({
      name: c.name,
      country: c.country || '',
      state: c.admin1 || '',
      lat: c.latitude,
      lon: c.longitude,
      label: `${c.name}${c.admin1 ? ', ' + c.admin1 : ''}, ${c.country || ''}`
    }));
  } catch (error) {
    console.error('Search API error:', error);
    return [];
  }
};

export const fetchAirQuality = async () => null; // handled directly inside fetchWeatherByCoords
