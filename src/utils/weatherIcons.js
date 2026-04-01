/**
 * Get weather condition emoji from OpenWeatherMap icon code
 */
export const getWeatherEmoji = (icon) => {
  if (!icon) return '🌡️';
  const map = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  };
  return map[icon] || '🌡️';
};

/**
 * Get OpenWeatherMap icon URL
 */
export const getWeatherIconUrl = (icon, size = 2) => {
  if (!icon) return '';
  return `https://openweathermap.org/img/wn/${icon}@${size}x.png`;
};

/**
 * Get weather condition for background selection
 */
export const getWeatherType = (conditionId) => {
  if (!conditionId) return 'sunny';
  if (conditionId >= 200 && conditionId < 300) return 'rainy'; // Thunderstorm
  if (conditionId >= 300 && conditionId < 400) return 'rainy'; // Drizzle
  if (conditionId >= 500 && conditionId < 600) return 'rainy'; // Rain
  if (conditionId >= 600 && conditionId < 700) return 'snow';  // Snow
  if (conditionId >= 700 && conditionId < 800) return 'cloudy'; // Atmosphere
  if (conditionId === 800) return 'sunny';                      // Clear
  if (conditionId > 800) return 'cloudy';                       // Clouds
  return 'sunny';
};

/**
 * Get sky gradient based on weather type and time
 */
export const getSkyGradient = (conditionId, sunrise, sunset, timezone = 0) => {
  const now = Math.floor(Date.now() / 1000);
  const localNow = now + timezone;
  const localSunrise = sunrise ? sunrise + timezone : null;
  const localSunset = sunset ? sunset + timezone : null;

  // Check if it's night
  if (localSunrise && localSunset) {
    if (localNow < localSunrise - 1800 || localNow > localSunset + 1800) {
      return 'var(--sky-night)';
    }
    // Sunset/sunrise period
    if (Math.abs(localNow - localSunrise) < 3600 || Math.abs(localNow - localSunset) < 3600) {
      return 'var(--sky-sunset)';
    }
  }

  const type = getWeatherType(conditionId);
  const gradients = {
    sunny: 'var(--sky-sunny)',
    cloudy: 'var(--sky-cloudy)',
    rainy: 'var(--sky-rainy)',
    snow: 'var(--sky-snow)',
  };
  return gradients[type] || 'var(--sky-sunny)';
};
