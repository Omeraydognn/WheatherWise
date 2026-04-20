import { FaClock, FaDroplet } from 'react-icons/fa6';
import { formatTemp, formatTime } from '../utils/formatters';
import { motion } from 'framer-motion';
import './HourlyForecast.css';

const getIconUrl = (icon) => {
  if (!icon) return '';
  if (icon.startsWith('//')) return `https:${icon}`;
  if (icon.startsWith('http')) return icon;
  return icon;
};

const HourlyForecast = ({ hourly }) => {
  if (!hourly || hourly.length === 0) return null;

  return (
    <div className="hourly-forecast glass-card animate-fadeInUp delay-3" id="hourly-forecast">
      <div className="hourly-header">
        <span className="hourly-title"><FaClock style={{marginRight: '8px'}} /> 24-Hour Forecast</span>
      </div>
      <motion.div className="hourly-scroll-container"
       variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
      initial="hidden"
      animate="show"
      >
        {hourly.map((hour, index) => (
          <motion.div 
            className="hourly-item" 
            key={hour.dt}
            variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
            whileHover={{ scale: 1.05 }}
          >
            <span className="hourly-time">
              {index === 0 ? 'Now' : formatTime(hour.dt)}
            </span>
            <img
              src={getIconUrl(hour.icon)}
              alt={hour.condition}
              className="hourly-icon-img"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://openweathermap.org/img/wn/03d@2x.png'; }}
            />
            <span className="hourly-temp">{formatTemp(hour.temp)}</span>
            <span className="hourly-pop">
              <span className="pop-drop"><FaDroplet size={10} color="#87ceeb" /></span> {hour.pop}%
            </span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default HourlyForecast;
