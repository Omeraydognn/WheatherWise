import { useEffect, useState } from 'react';
import './WeatherBackground.css';

const WeatherBackground = ({ condition = '', isDay = 1 }) => {
  const [elements, setElements] = useState([]);
  
  const condLower = condition.toLowerCase();
  const isNight = isDay === 0;

  // Determine weather type for particles
  let weatherType = 'clear';
  if (condLower.includes('rain') || condLower.includes('drizzle')) weatherType = 'rain';
  else if (condLower.includes('snow') || condLower.includes('sleet')) weatherType = 'snow';
  else if (condLower.includes('cloud') || condLower.includes('overcast') || condLower.includes('fog')) weatherType = 'clouds';
  else if (condLower.includes('thunder')) weatherType = 'thunder';

  // Determine Background Image
  let bgImageUrl = '';
  if (weatherType === 'rain' || weatherType === 'thunder') {
    bgImageUrl = 'https://plus.unsplash.com/premium_photo-1733436275328-bbb7da0fe4ae?q=80&w=2787&auto=format&fit=crop'; // Rain Drops on Glass
  } else if (weatherType === 'snow') {
    bgImageUrl = 'https://images.unsplash.com/photo-1465220183275-1faa863377e3?q=80&w=2148&auto=format&fit=crop'; // Snowy Mountains
  } else if (weatherType === 'clouds') {
    bgImageUrl = 'https://images.unsplash.com/photo-1532178910-7815d6919875?q=80&w=2570&auto=format&fit=crop'; // Dramatic Dark Clouds
  } else {
    // Clear / Sunny
    bgImageUrl = isNight
      ? 'https://images.unsplash.com/photo-1641895958846-19dab3471449?q=80&w=2670&auto=format&fit=crop' // Starry Night Sky
      : 'https://images.unsplash.com/photo-1601345459799-245d61f56121?q=80&w=2670&auto=format&fit=crop'; // Clear Blue Sky
  }

  // Generate random particles for rain/snow/stars
  useEffect(() => {
    let numElements = 0;
    if (weatherType === 'rain') numElements = 150;
    else if (weatherType === 'snow') numElements = 200;
    else if (weatherType === 'clear' && isNight) numElements = 120; // stars

    const newElements = Array.from({ length: numElements }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      animationDuration: `${0.5 + Math.random() * 1.5}s`,
      animationDelay: `${Math.random() * 2}s`,
      opacity: Math.random() * 0.8 + 0.2,
      size: `${Math.random() * 3 + 1}px`
    }));

    setElements(newElements);
  }, [weatherType, isNight]);

  return (
    <div className="weather-background-container">
      {/* High-Res Photographic Background */}
      <div 
        className="wb-photo" 
        style={{ backgroundImage: `url(${bgImageUrl})` }}
      />
      
      {/* Vignette Overlay for UI Contrast */}
      <div className="wb-vignette" />

      {/* Rain / Snow / Stars particles */}
      {elements.length > 0 && (
        <div className="wb-layer wb-particles">
          {elements.map(el => (
            <div
              key={el.id}
              className={`wb-particle wb-${weatherType === 'clear' ? 'star' : weatherType}`}
              style={{
                left: el.left,
                width: weatherType === 'rain' ? '1px' : el.size,
                height: weatherType === 'rain' ? '25px' : el.size,
                animationDuration: weatherType === 'snow' ? `${parseFloat(el.animationDuration) * 3}s` : el.animationDuration,
                animationDelay: el.animationDelay,
                opacity: el.opacity,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WeatherBackground;
