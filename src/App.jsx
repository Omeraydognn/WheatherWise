import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import HeroWeather from './components/HeroWeather';
import WindCard from './components/WindCard';
import SunCard from './components/SunCard';
import WeeklyForecast from './components/WeeklyForecast';
import RecommendationPanel from './components/RecommendationPanel';
import HourlyForecast from './components/HourlyForecast';
import WeatherDetails from './components/WeatherDetails';
import SharePanel from './components/SharePanel';
import LoadingSkeleton from './components/LoadingSkeleton';
import WeatherBackground from './components/WeatherBackground';
import CalendarPanel from './components/CalendarPanel';
import { fetchWeatherByCity, fetchWeatherByCoords } from './services/weatherApi';
import { getRecommendations } from './services/recommendationEngine';

import './App.css';

const DEFAULT_CITY = 'Istanbul';

function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recsLoading, setRecsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('weatherwise_events');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });
  
  const [savedCities, setSavedCities] = useState(() => {
    const saved = localStorage.getItem('weatherwise_saved_cities');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('weatherwise_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('weatherwise_saved_cities', JSON.stringify(savedCities));
  }, [savedCities]);

  const handleAddSavedCity = (city) => {
    setSavedCities(prev => {
      // Avoid duplicates
      if (prev.some(c => c.name === city.name && c.lat === city.lat && c.lon === city.lon)) return prev;
      return [...prev, city];
    });
  };

  const handleRemoveSavedCity = (city) => {
    setSavedCities(prev => prev.filter(c => !(c.name === city.name && c.lat === city.lat && c.lon === city.lon)));
  };

  const handleAddEvent = (evt) => {
    setEvents(prev => [...prev, { ...evt, id: Date.now() }]);
  };

  const handleRemoveEvent = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // Load weather data
  const loadWeather = useCallback(async (cityOrCoords) => {
    setLoading(true);
    setError(null);
    setRecommendations([]);

    let data;
    if (typeof cityOrCoords === 'string') {
      data = await fetchWeatherByCity(cityOrCoords);
    } else {
      data = await fetchWeatherByCoords(cityOrCoords.lat, cityOrCoords.lon, cityOrCoords.name);
    }

    if (data.error) {
      setError(data.error);
      setLoading(false);
      return;
    }

    setWeatherData(data);
    setLoading(false);
    // Fetch AI recommendations
    if (data.current) {
      setRecsLoading(true);
      const recs = await getRecommendations(data.current, data.hourly, data.airQuality, null, events);
      setRecommendations(recs);
      setRecsLoading(false);
    }
  }, [events]);

  // Handle custom Chat Context for AI
  const handleAskAI = async (userContextText) => {
    if (!weatherData?.current) return;
    setRecsLoading(true);
    const recs = await getRecommendations(
      weatherData.current, 
      weatherData.hourly, 
      weatherData.airQuality, 
      userContextText,
      events
    );
    setRecommendations(recs);
    setRecsLoading(false);
  };

  // Initial load — try geolocation, fallback to default city
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          loadWeather({ lat: position.coords.latitude, lon: position.coords.longitude });
        },
        () => {
          loadWeather(DEFAULT_CITY);
        },
        { timeout: 5000 }
      );
    } else {
      loadWeather(DEFAULT_CITY);
    }
  }, [loadWeather]);

  // Handle city selection from search
  const handleCitySelect = (city) => {
    if (city.lat && city.lon) {
      loadWeather({ lat: city.lat, lon: city.lon, name: city.name });
    } else {
      loadWeather(city.name);
    }
  };

  const current = weatherData?.current;

  return (
    <div className="app">
      {/* Animated Weather Background */}
      <WeatherBackground 
        condition={current?.condition} 
        isDay={current?.isDay} 
      />

      {/* Main container */}
      <div className="app-container">
        <Header
          onCitySelect={handleCitySelect}
          currentWeather={current}
          savedCities={savedCities}
          onAddSavedCity={handleAddSavedCity}
          onRemoveSavedCity={handleRemoveSavedCity}
        />

        {error && (
          <div className="error-container glass-card-static animate-fadeIn" id="error-message">
            <div className="error-icon">⚠️</div>
            <div className="error-text">
              <p className="error-title">Oops! Something went wrong</p>
              <p className="error-detail">{error}</p>
            </div>
            <button
              className="error-retry"
              onClick={() => loadWeather(DEFAULT_CITY)}
              id="retry-button"
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <LoadingSkeleton />
        ) : current ? (
          <main className="main-content">
            {/* Hero + Side cards */}
            <div className="hero-section">
              <div className="hero-primary">
                <HeroWeather weather={current} recommendation={recommendations} />
              </div>
              <div className="hero-sidebar">
                <WindCard
                  speed={current.windSpeed}
                  deg={current.windDeg}
                  gust={current.windGust}
                />
                <SunCard
                  sunrise={current.sunrise}
                  sunset={current.sunset}
                  timezone={current.timezone}
                />
              </div>
            </div>

            {/* AI Recommendations */}
            <RecommendationPanel
              recommendations={recommendations}
              loading={recsLoading}
              onAskAI={handleAskAI}
            />

            {/* Hourly Forecast */}
            <HourlyForecast hourly={weatherData?.hourly} />

            {/* Weekly Forecast */}
            <WeeklyForecast daily={weatherData?.daily} />

            {/* Weather Details */}
            <WeatherDetails 
              weather={current} 
              hourly={weatherData?.hourly} 
              airQuality={weatherData?.airQuality} 
            />

            {/* Dynamic Event Planner */}
            <CalendarPanel 
              events={events} 
              onAddEvent={handleAddEvent} 
              onRemoveEvent={handleRemoveEvent} 
            />

            {/* Share Panel */}
            <SharePanel weather={current} recommendations={recommendations} />

            {/* Footer */}
            <footer className="app-footer">
              <p>WeatherWise • Powered by OpenWeatherMap</p>
            </footer>
          </main>
        ) : null}
      </div>
    </div>
  );
}

export default App;
