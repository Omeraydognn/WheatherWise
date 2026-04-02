import { format, fromUnixTime } from 'date-fns';
import { tr } from 'date-fns/locale';

/**
 * Format temperature — returns '—' for null/undefined
 */
export const formatTemp = (temp) => {
  if (temp === null || temp === undefined || Number.isNaN(temp)) return '—';
  return `${Math.round(temp)}°`;
};

/**
 * Format temperature with unit
 */
export const formatTempFull = (temp) => {
  if (temp === null || temp === undefined || Number.isNaN(temp)) return '—';
  return `${Math.round(temp)}°C`;
};

/**
 * Format wind speed
 */
export const formatWind = (speed) => {
  if (speed === null || speed === undefined || Number.isNaN(speed)) return '—';
  return `${Math.round(speed)} km/h`;
};

/**
 * Convert wind degrees to direction
 */
export const formatWindDirection = (deg) => {
  if (deg === null || deg === undefined) return '—';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
};

/**
 * Format humidity
 */
export const formatHumidity = (humidity) => {
  if (humidity === null || humidity === undefined) return '—';
  return `${humidity}%`;
};

/**
 * Format pressure
 */
export const formatPressure = (pressure) => {
  if (pressure === null || pressure === undefined) return '—';
  return `${pressure} hPa`;
};

/**
 * Format visibility
 */
export const formatVisibility = (visibility) => {
  if (visibility === null || visibility === undefined) return '—';
  return `${(visibility / 1000).toFixed(1)} km`;
};

/**
 * Format unix timestamp to time string (HH:mm)
 */
export const formatTime = (timestamp, timezone = 0) => {
  if (!timestamp) return '—';
  try {
    const date = fromUnixTime(timestamp);
    return format(date, 'HH:mm', { locale: tr });
  } catch {
    return '—';
  }
};

/**
 * Format unix timestamp to hour (e.g., "3 PM")
 */
export const formatHour = (timestamp) => {
  if (!timestamp) return '—';
  try {
    const date = fromUnixTime(timestamp);
    return format(date, 'HH:mm', { locale: tr });
  } catch {
    return '—';
  }
};

/**
 * Format unix timestamp to day name (e.g., "Monday")
 */
export const formatDay = (timestamp) => {
  if (!timestamp) return '—';
  try {
    const date = fromUnixTime(timestamp);
    return format(date, 'EEEE', { locale: tr }); // Use full day name to avoid confusing short acronyms
  } catch {
    return '—';
  }
};

/**
 * Format unix timestamp to full date
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return '—';
  try {
    const date = fromUnixTime(timestamp);
    return format(date, 'EEEE, d MMM', { locale: tr });
  } catch {
    return '—';
  }
};

/**
 * Format current date for header
 */
export const formatCurrentDate = () => {
  return format(new Date(), 'EEEE, d MMMM', { locale: tr });
};

/**
 * Format current time for header
 */
export const formatCurrentTime = () => {
  return format(new Date(), 'HH:mm', { locale: tr });
};

/**
 * Safe number display
 */
export const safeDisplay = (value, suffix = '') => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${value}${suffix}`;
};
