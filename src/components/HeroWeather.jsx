import { formatTemp } from '../utils/formatters';
import { IoLocationSharp } from 'react-icons/io5';
import { motion } from 'framer-motion';
import './HeroWeather.css';

const getIconUrl = (icon) => {
  if (!icon) return '';
  // WeatherAPI icons come as "//cdn.weatherapi.com/..." 
  if (icon.startsWith('//')) return `https:${icon}`;
  if (icon.startsWith('http')) return icon;
  return icon;
};

const HeroWeather = ({ weather, recommendation }) => {
  if (!weather) return null;

  const summaryRec = recommendation?.find(r => r.category === 'Summary');
  const fallbackRec = recommendation && recommendation.length > 0 ? recommendation[0].advice : 'Loading smart advice...';
  const mainRec = summaryRec ? summaryRec.advice : fallbackRec;

  return (
    <motion.section 
      className="hero" 
      id="hero-weather"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="hero-main">
        <div className="hero-left">
          <motion.h1 
            className="hero-temp"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: 'spring' }}
          >
            {formatTemp(weather.temp)}
          </motion.h1>

          <motion.div 
            className="hero-condition"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <img
              src={getIconUrl(weather.icon)}
              alt={weather.description || 'Weather'}
              className="hero-condition-icon"
            />
            <div>
              <h2 className="hero-condition-text">
                {weather.condition || '—'}
              </h2>
              <p className="hero-description">
                {weather.description || '—'}
              </p>
            </div>
          </motion.div>

          <motion.p 
            className="hero-advice"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            {mainRec}
          </motion.p>

          <div className="hero-meta">
            <div className="hero-location">
              <IoLocationSharp />
              <span>{weather.city || '—'}{weather.country ? `, ${weather.country}` : ''}</span>
            </div>

            {weather.feelsLike !== null && (
              <div className="hero-feels-like">
                Feels like {formatTemp(weather.feelsLike)}
              </div>
            )}

            {weather.tempMin !== null && weather.tempMax !== null && (
              <div className="hero-minmax">
                H: {formatTemp(weather.tempMax)} &nbsp; L: {formatTemp(weather.tempMin)}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default HeroWeather;
