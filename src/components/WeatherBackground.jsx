import { useEffect, useState } from 'react';
import './WeatherBackground.css';

const WeatherBackground = ({ weather = null }) => {
  const [elements, setElements] = useState([]);
  
  const condition = weather?.condition || '';
  const isNight = weather?.isDay === 0;
  const windSpeed = weather?.windSpeed || 0; // km/h

  // Physics mapping: Wind speed to CSS rotation slant (max 45 degrees)
  const slantDeg = isNight && condition === 'Clear sky' ? 0 : Math.min(windSpeed * 0.7, 45);
  // Horizontal drift factor
  const windX = windSpeed * 15; // px

  const condLower = condition.toLowerCase();

  // Determine weather type for particles
  let weatherType = 'clear';
  if (condLower.includes('rain') || condLower.includes('drizzle')) weatherType = 'rain';
  else if (condLower.includes('snow') || condLower.includes('sleet')) weatherType = 'snow';
  else if (condLower.includes('cloud') || condLower.includes('overcast') || condLower.includes('fog')) weatherType = 'clouds';
  else if (condLower.includes('thunder')) weatherType = 'thunder';

  // Determine Background Image
  let bgImageUrl = '';
  if (weatherType === 'rain' || weatherType === 'thunder') {
    bgImageUrl = 'https://plus.unsplash.com/premium_photo-1733436275328-bbb7da0fe4ae?q=80&w=2787&auto=format&fit=crop';
  } else if (weatherType === 'snow') {
    bgImageUrl = 'https://images.unsplash.com/photo-1465220183275-1faa863377e3?q=80&w=2148&auto=format&fit=crop';
  } else if (weatherType === 'clouds') {
    bgImageUrl = 'https://images.unsplash.com/photo-1532178910-7815d6919875?q=80&w=2570&auto=format&fit=crop';
  } else {
    // Clear / Sunny
    bgImageUrl = isNight
      ? 'https://images.unsplash.com/photo-1641895958846-19dab3471449?q=80&w=2670&auto=format&fit=crop'
      : 'https://images.unsplash.com/photo-1601345459799-245d61f56121?q=80&w=2670&auto=format&fit=crop';
  }

  useEffect(() => {
    let numElements = 0;
    
    if (weatherType === 'rain') numElements = 120 + Math.min(windSpeed * 2, 80); // More rain if windy
    else if (weatherType === 'snow') numElements = 150 + Math.min(windSpeed * 2, 50);
    else if (weatherType === 'clouds') numElements = 6;
    else if (weatherType === 'clear' && isNight) numElements = 120; // stars
    else if (weatherType === 'clear' && !isNight) numElements = 5; // sunbeams

    const newElements = Array.from({ length: numElements }).map((_, i) => {
      const baseEl = {
        id: i,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * -5}s`, // Negative delay so it runs immediately
      };

      if (weatherType === 'clear' && !isNight) {
        // Sunbeams
        return {
          ...baseEl,
          left: `${30 + Math.random() * 40}%`, // Cluster near center top
          width: `${15 + Math.random() * 20}vw`,
          height: '100vh',
          animationDuration: `${8 + Math.random() * 6}s`,
          baseAngle: `${-30 + (i * 15)}deg`,
        };
      } 
      
      if (weatherType === 'clouds') {
        // Drifting clouds
        return {
          ...baseEl,
          top: `${Math.random() * 40}%`,
          width: `${30 + Math.random() * 40}vw`,
          height: `${20 + Math.random() * 20}vw`,
          animationDuration: `${30 + Math.random() * 30}s`, // Slow drift
          cloudOpacity: 0.1 + Math.random() * 0.2,
        };
      }

      // Rain, Snow, Stars
      const sizeRandom = Math.random();
      return {
        ...baseEl,
        opacity: 0.3 + sizeRandom * 0.7,
        size: `${sizeRandom * 3 + 1}px`,
        animationDuration: weatherType === 'rain' 
          ? `${0.6 + Math.random() * 0.4}s` 
          : weatherType === 'snow' 
            ? `${2 + Math.random() * 3}s` 
            : `${1 + Math.random() * 3}s`, // stars
      };
    });

    setElements(newElements);
  }, [weatherType, isNight, windSpeed]);

  return (
    <div 
      className="weather-background-container"
      style={{
        // Inject global wind physics into CSS Variables
        '--wind-slant': `${slantDeg}deg`,
        '--wind-x': `${windX}px`,
      }}
    >
      <div 
        className="wb-photo" 
        style={{ backgroundImage: `url(${bgImageUrl})` }}
      />
      
      <div className="wb-vignette" />

      {elements.length > 0 && (
        <div className="wb-layer wb-particles">
          {elements.map(el => {
            
            // Map simple state names to class names
            const particleClass = weatherType === 'clear' 
              ? (isNight ? 'star' : 'sunbeam') 
              : weatherType === 'clouds' ? 'cloud' : weatherType;

            return (
              <div
                key={el.id}
                className={`wb-particle wb-${particleClass}`}
                style={{
                  left: el.left,
                  top: el.top,
                  width: particleClass === 'rain' ? '1.5px' : el.width || el.size,
                  height: particleClass === 'rain' ? '25px' : el.height || el.size,
                  animationDuration: el.animationDuration,
                  animationDelay: el.animationDelay,
                  opacity: el.opacity,
                  '--base-angle': el.baseAngle,
                  '--cloud-opacity': el.cloudOpacity,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WeatherBackground;
