import { FaSun } from 'react-icons/fa6';
import { formatTime } from '../utils/formatters';
import './SunCard.css';

const SunCard = ({ sunrise, sunset, timezone }) => {
  const sunriseTime = formatTime(sunrise, timezone);
  const sunsetTime = formatTime(sunset, timezone);

  // Calculate sun position on arc (0 = sunrise, 1 = sunset)
  const now = Math.floor(Date.now() / 1000);
  let sunPosition = 0.5;

  if (sunrise && sunset) {
    if (now < sunrise) sunPosition = 0;
    else if (now > sunset) sunPosition = 1;
    else sunPosition = (now - sunrise) / (sunset - sunrise);
  }

  // Calculate position on the arc
  const angle = Math.PI * (1 - sunPosition); // 180 to 0 degrees
  const cx = 50 + 40 * Math.cos(angle);
  const cy = 50 - 40 * Math.sin(angle);

  return (
    <div className="sun-card glass-card animate-fadeInUp delay-3" id="sun-card">
      <div className="sun-card-header">
        <span className="sun-card-title"><FaSun style={{marginRight: '8px'}} /> Sunrise & Sunset</span>
      </div>
      <div className="sun-card-body">
        <div className="sun-arc-container">
          <svg viewBox="0 0 100 60" className="sun-arc-svg">
            {/* Dashed horizon line */}
            <line x1="5" y1="50" x2="95" y2="50" className="sun-horizon" />

            {/* Arc path */}
            <path
              d="M 10,50 Q 50,-5 90,50"
              className="sun-arc-path"
            />

            {/* Dashed arc (remaining) */}
            <path
              d="M 10,50 Q 50,-5 90,50"
              className="sun-arc-dashed"
            />

            {/* Sun dot */}
            {sunPosition >= 0 && sunPosition <= 1 && (
              <>
                <circle cx={cx} cy={cy} r="6" className="sun-dot-glow" />
                <circle cx={cx} cy={cy} r="4" className="sun-dot" />
              </>
            )}
          </svg>
        </div>

        <div className="sun-times">
          <div className="sun-time-item">
            <span className="sun-time-label">Sunrise</span>
            <span className="sun-time-value">{sunriseTime}</span>
          </div>
          <div className="sun-time-item">
            <span className="sun-time-label">Sunset</span>
            <span className="sun-time-value">{sunsetTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SunCard;
