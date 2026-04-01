import { FaWind } from 'react-icons/fa6';
import { formatWind, formatWindDirection } from '../utils/formatters';
import './WindCard.css';

const WindCard = ({ speed, deg, gust }) => {
  return (
    <div className="wind-card glass-card animate-fadeInUp delay-2" id="wind-card">
      <div className="wind-card-header">
        <span className="wind-card-title"><FaWind style={{marginRight: '8px'}} /> Wind Status</span>
      </div>
      <div className="wind-card-body">
        <div className="wind-speed">
          <span className="wind-speed-value">{formatWind(speed)}</span>
        </div>
        <div className="wind-details">
          <div className="wind-detail-item">
            <span className="wind-detail-label">Direction</span>
            <span className="wind-detail-value">{formatWindDirection(deg)}</span>
          </div>
          {gust !== null && (
            <div className="wind-detail-item">
              <span className="wind-detail-label">Gusts</span>
              <span className="wind-detail-value">{formatWind(gust)}</span>
            </div>
          )}
        </div>
        {/* Wind direction compass */}
        <div className="wind-compass">
          <svg viewBox="0 0 100 100" className="wind-compass-svg">
            <circle cx="50" cy="50" r="40" className="compass-ring" />
            <text x="50" y="16" className="compass-label">N</text>
            <text x="88" y="54" className="compass-label">E</text>
            <text x="50" y="94" className="compass-label">S</text>
            <text x="12" y="54" className="compass-label">W</text>
            {deg !== null && (
              <g transform={`rotate(${deg}, 50, 50)`}>
                <line x1="50" y1="50" x2="50" y2="22" className="compass-needle" />
                <polygon points="50,18 46,28 54,28" className="compass-arrow" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default WindCard;
