import { useState } from 'react';
import { 
  FaTemperatureHalf, 
  FaDroplet, 
  FaUmbrella, 
  FaSun, 
  FaLeaf, 
  FaGaugeHigh, 
  FaEye, 
  FaCloud 
} from 'react-icons/fa6';
import { formatHumidity, formatPressure, formatVisibility, formatTemp, safeDisplay } from '../utils/formatters';
import DetailModal from './DetailModal';
import './WeatherDetails.css';

const WeatherDetails = ({ weather, hourly, airQuality }) => {
  const [selectedDetail, setSelectedDetail] = useState(null);

  if (!weather) return null;

  const currentPop = hourly && hourly.length > 0 ? hourly[0].pop : null;
  const currentUv = hourly && hourly.length > 0 ? hourly[0].uv : weather.uv;

  const details = [
    { label: 'Feels Like', value: formatTemp(weather.feelsLike), icon: <FaTemperatureHalf />, show: weather.feelsLike !== null },
    { label: 'Humidity', value: formatHumidity(weather.humidity), icon: <FaDroplet />, show: weather.humidity !== null },
    { label: 'Rain Prob.', value: safeDisplay(currentPop, '%'), icon: <FaUmbrella />, show: currentPop !== null },
    { label: 'UV Index', value: safeDisplay(currentUv, ''), icon: <FaSun />, show: currentUv !== null },
    { label: 'Air Quality', value: airQuality ? `${airQuality.label}` : null, icon: <FaLeaf />, show: !!airQuality },
    { label: 'Pressure', value: formatPressure(weather.pressure), icon: <FaGaugeHigh />, show: weather.pressure !== null },
    { label: 'Visibility', value: formatVisibility(weather.visibility), icon: <FaEye />, show: weather.visibility !== null },
    { label: 'Clouds', value: safeDisplay(weather.clouds, '%'), icon: <FaCloud />, show: weather.clouds !== null },
  ].filter((d) => d.show);

  if (details.length === 0) return null;

  return (
    <>
      <div className="details animate-fadeInUp delay-5" id="weather-details">
        <div className="details-header">
          <span className="details-title">Weather Details</span>
        </div>
        <div className="details-grid">
          {details.map((detail) => (
            <div
              className="detail-item glass-card"
              key={detail.label}
              onClick={() => setSelectedDetail(detail)}
            >
              <span className="detail-icon">{detail.icon}</span>
              <div className="detail-content">
                <span className="detail-label">{detail.label}</span>
                <span className="detail-value">{detail.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedDetail && (
        <DetailModal
          detail={selectedDetail}
          hourly={hourly}
          weather={weather}
          airQuality={airQuality}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </>
  );
};

export default WeatherDetails;
