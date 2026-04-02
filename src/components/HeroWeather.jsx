import { formatTemp, safeDisplay } from '../utils/formatters';
import { IoLocationSharp } from 'react-icons/io5';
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
    <section className="hero animate-fadeInUp" id="hero-weather">
      <div className="hero-main">
        <div className="hero-left">
          <h1 className="hero-temp">{formatTemp(weather.temp)}</h1>

          <div className="hero-condition">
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
          </div>

          <p className="hero-advice">{mainRec}</p>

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
    </section>
  );
};

export default HeroWeather;
