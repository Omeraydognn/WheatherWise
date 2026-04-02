import { useEffect } from 'react';
import { FaTimes, FaInfoCircle } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import './DetailModal.css';

const DETAIL_INFO = {
  'Feels Like': {
    title: 'Feels Like Temperature',
    description: 'The apparent temperature combines air temperature with humidity and wind chill to reflect how the weather actually feels on your skin. High humidity makes warm air feel hotter, while wind makes cold air feel even colder.',
    unit: '°C',
    dataKey: 'feelsLike',
    color: '#ff6b6b',
  },
  'Humidity': {
    title: 'Relative Humidity',
    description: 'Relative humidity measures how much moisture the air holds compared to its maximum capacity at a given temperature. Above 70% feels muggy and promotes mold growth; below 30% can dry out skin and airways.',
    unit: '%',
    dataKey: 'humidity',
    color: '#74b9ff',
  },
  'Rain Prob.': {
    title: 'Precipitation Probability',
    description: 'The probability of precipitation (PoP) indicates the likelihood of measurable rain or snow at your location within the forecast period. Higher values mean a greater chance of getting wet.',
    unit: '%',
    dataKey: 'pop',
    color: '#0984e3',
  },
  'UV Index': {
    title: 'UV Index',
    description: 'The UV Index measures the intensity of ultraviolet radiation from the sun. Values 0-2 are low risk, 3-5 moderate (wear sunscreen), 6-7 high, 8-10 very high, and 11+ extreme (avoid midday sun).',
    unit: '',
    dataKey: 'uv',
    color: '#fdcb6e',
  },
  'Air Quality': {
    title: 'Air Quality Index (AQI)',
    description: 'The US AQI scale measures ground-level air pollution. 0-50 is good, 51-100 moderate, 101-150 unhealthy for sensitive groups, 151-200 unhealthy, 201-300 very unhealthy, and 301+ hazardous.',
    unit: '',
    dataKey: null,
    color: '#00b894',
  },
  'Pressure': {
    title: 'Atmospheric Pressure',
    description: 'Atmospheric pressure is the force exerted by air above. Rising pressure generally means fair weather; falling pressure often signals storms. Rapid changes can trigger headaches in sensitive individuals.',
    unit: ' hPa',
    dataKey: null,
    color: '#a29bfe',
  },
  'Visibility': {
    title: 'Visibility Distance',
    description: 'Visibility measures how far you can clearly see. Above 10 km is excellent; 5-10 km is good; below 1 km indicates fog, mist, or heavy precipitation that can affect driving and outdoor activities.',
    unit: ' km',
    dataKey: null,
    color: '#dfe6e9',
  },
  'Clouds': {
    title: 'Cloud Coverage',
    description: 'Cloud coverage indicates what percentage of the sky is covered by clouds. 0% is a clear sky, 25-50% partly cloudy, 50-75% mostly cloudy, and 75-100% overcast. Higher coverage reduces UV exposure.',
    unit: '%',
    dataKey: null,
    color: '#b2bec3',
  },
};

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="detail-modal-tooltip">
        <span className="detail-modal-tooltip-time">{label}</span>
        <span className="detail-modal-tooltip-value">{payload[0].value}{unit}</span>
      </div>
    );
  }
  return null;
};

const DetailModal = ({ detail, hourly, weather, airQuality, onClose }) => {
  const info = DETAIL_INFO[detail?.label] || {};

  // Prevent scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!detail) return null;

  // Build chart data from hourly forecast
  let chartData = [];
  if (info.dataKey && hourly && hourly.length > 0) {
    chartData = hourly.slice(0, 24).map((h) => ({
      time: `${new Date(h.dt * 1000).getHours()}:00`,
      value: h[info.dataKey] ?? 0,
    }));
  }

  // Calculate stats
  let stats = null;
  if (chartData.length > 0) {
    const values = chartData.map(d => d.value);
    stats = {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      current: values[0],
    };
  }

  // Build daily summary text
  const buildSummary = () => {
    const label = detail.label;
    const val = detail.value;

    if (label === 'Humidity') {
      const h = weather.humidity;
      if (h > 70) return `Humidity is currently high at ${val}. You may feel the air is heavy and muggy. Indoor dehumidification is recommended.`;
      if (h > 40) return `Humidity is at a comfortable ${val}. Conditions are pleasant for most outdoor activities.`;
      return `Humidity is low at ${val}. Consider using a moisturizer and staying hydrated to avoid dry skin.`;
    }
    if (label === 'UV Index') {
      const uv = parseFloat(val);
      if (uv >= 8) return `UV Index is very high at ${val}. Avoid direct sun exposure between 11:00-15:00. Apply SPF 50+ sunscreen and wear a hat.`;
      if (uv >= 6) return `UV Index is high at ${val}. Sunscreen (SPF 30+) is strongly recommended. Seek shade during peak hours.`;
      if (uv >= 3) return `UV Index is moderate at ${val}. Sunscreen is recommended for extended outdoor activities beyond 30 minutes.`;
      return `UV Index is low at ${val}. Sun protection is not essential, but sunscreen is still a good habit.`;
    }
    if (label === 'Rain Prob.') {
      const pop = parseInt(val);
      if (pop >= 60) return `High chance of precipitation at ${val}. Carry an umbrella and wear waterproof footwear.`;
      if (pop >= 30) return `Moderate rain probability at ${val}. An umbrella is recommended as a precaution.`;
      return `Low rain probability at ${val}. Dry conditions are expected for most of the day.`;
    }
    if (label === 'Feels Like') {
      return `The apparent temperature is ${val}, combining wind chill and humidity effects. ${weather.feelsLike < weather.temp ? 'Wind is making it feel colder than the actual temperature.' : 'Humidity is making it feel warmer than the actual temperature.'}`;
    }
    if (label === 'Air Quality') {
      if (!airQuality) return 'Air quality data is not available.';
      return `Air quality is ${airQuality.label} with a US AQI of ${airQuality.index}. PM2.5: ${airQuality.pm25 ?? '—'} µg/m³, PM10: ${airQuality.pm10 ?? '—'} µg/m³.`;
    }
    if (label === 'Pressure') {
      return `Atmospheric pressure is currently ${val}. ${weather.pressure > 1015 ? 'High pressure indicates stable, fair weather ahead.' : 'Lower pressure may signal incoming weather changes or precipitation.'}`;
    }
    if (label === 'Visibility') {
      const vis = weather.visibility / 1000;
      if (vis >= 10) return `Excellent visibility at ${val}. Crystal clear conditions for all outdoor activities.`;
      if (vis >= 5) return `Good visibility at ${val}. No significant obstructions to sight.`;
      return `Reduced visibility at ${val}. Be cautious while driving and watch for fog or mist.`;
    }
    if (label === 'Clouds') {
      const c = weather.clouds;
      if (c >= 75) return `Overcast skies with ${val} cloud coverage. Sunlight will be limited today, reducing UV exposure.`;
      if (c >= 40) return `Partly cloudy at ${val}. Expect intermittent sunshine throughout the day.`;
      return `Clear skies with only ${val} cloud coverage. Full sun exposure — sunscreen may be needed.`;
    }
    return `Current reading: ${val}.`;
  };

  return (
    <div className="detail-modal-overlay" onClick={onClose}>
      <div className="detail-modal glass-card-strong animate-scaleIn" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="detail-modal-header">
          <div className="detail-modal-header-left">
            <span className="detail-modal-icon" style={{ color: info.color }}>{detail.icon}</span>
            <span className="detail-modal-name">{info.title || detail.label}</span>
          </div>
          <button className="detail-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* Current Value */}
        <div className="detail-modal-current">
          <span className="detail-modal-current-value">{detail.value}</span>
          <span className="detail-modal-current-label">Current</span>
        </div>

        {/* Hourly Chart */}
        {chartData.length > 0 && (
          <div className="detail-modal-chart">
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`grad-${detail.label}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={info.color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={info.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  interval={3}
                />
                <YAxis
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip unit={info.unit} />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={info.color}
                  strokeWidth={2}
                  fill={`url(#grad-${detail.label})`}
                  dot={false}
                  activeDot={{ r: 4, fill: info.color, stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div className="detail-modal-stats">
            <div className="detail-modal-stat">
              <span className="detail-modal-stat-label">Min</span>
              <span className="detail-modal-stat-value">{stats.min}{info.unit}</span>
            </div>
            <div className="detail-modal-stat">
              <span className="detail-modal-stat-label">Avg</span>
              <span className="detail-modal-stat-value">{stats.avg}{info.unit}</span>
            </div>
            <div className="detail-modal-stat">
              <span className="detail-modal-stat-label">Max</span>
              <span className="detail-modal-stat-value">{stats.max}{info.unit}</span>
            </div>
          </div>
        )}

        {/* Daily Summary */}
        <div className="detail-modal-summary">
          <h4 className="detail-modal-summary-title">Daily Summary</h4>
          <p className="detail-modal-summary-text">{buildSummary()}</p>
        </div>

        {/* About Section */}
        <div className="detail-modal-about">
          <div className="detail-modal-about-header">
            <FaInfoCircle />
            <span>About {detail.label}</span>
          </div>
          <p className="detail-modal-about-text">{info.description}</p>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;
