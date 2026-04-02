import { FaCalendarDays } from 'react-icons/fa6';
import { formatTemp, formatDay } from '../utils/formatters';
import { AreaChart, Area, XAxis, ResponsiveContainer } from 'recharts';
import './WeeklyForecast.css';

const getIconUrl = (icon) => {
  if (!icon) return '';
  if (icon.startsWith('//')) return `https:${icon}`;
  if (icon.startsWith('http')) return icon;
  return icon;
};

const WeeklyForecast = ({ daily }) => {
  if (!daily || daily.length === 0) return null;

  const chartData = daily.map((day) => ({
    name: formatDay(day.dt),
    temp: day.tempMax,
    tempMin: day.tempMin,
  }));

  return (
    <div className="weekly glass-card-static animate-fadeInUp delay-4" id="weekly-forecast">
      <div className="weekly-header">
        <span className="weekly-title"><FaCalendarDays style={{marginRight: '8px'}} /> 7-Day Forecast</span>
      </div>

      {/* Temperature trend chart */}
      <div className="weekly-chart">
        <ResponsiveContainer width="100%" height={60}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="temp"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth={2}
              fill="url(#tempGradient)"
              dot={false}
            />
            <XAxis dataKey="name" hide />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Daily items */}
      <div className="weekly-days">
        {daily.map((day, i) => (
          <div className="weekly-day" key={day.date || i}>
            <span className="weekly-day-name">
              {i === 0 ? 'Today' : formatDay(day.dt)}
            </span>
            <img
              src={getIconUrl(day.icon)}
              alt={day.condition}
              className="weekly-day-icon-img"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://openweathermap.org/img/wn/03d@2x.png'; }}
            />
            <div className="weekly-day-temps">
              <span className="weekly-day-high">{formatTemp(day.tempMax)}</span>
              <span className="weekly-day-low">{formatTemp(day.tempMin)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeeklyForecast;
