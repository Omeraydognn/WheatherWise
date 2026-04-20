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
import WeatherChatbot from './components/WeatherChatbot';

import { useWeather } from './hooks/useWeather';
import { motion } from 'framer-motion';
import './App.css';

function App() {
  const {
    weatherData,
    recommendations,
    loading,
    recsLoading,
    error,
    events,
    savedCities,
    DEFAULT_CITY,
    loadWeather,
    handleAskAI,
    handleCitySelect,
    handleAddSavedCity,
    handleRemoveSavedCity,
    handleAddEvent,
    handleRemoveEvent,
  } = useWeather();

  const current = weatherData?.current;

  return (
    <div className="app">
      {/* Animated Weather Background */}
      <WeatherBackground weather={current} />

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
              <p className="error-hint">Please check your network connection or try a different city name.</p>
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
          <motion.main 
          className="main-content"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.15 }
            }
          }}
        >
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

            <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
              {/* AI Recommendations */}
            <RecommendationPanel
              recommendations={recommendations}
              loading={recsLoading}
              onAskAI={handleAskAI}
            />
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
              {/* Hourly Forecast */}
            <HourlyForecast hourly={weatherData?.hourly} />
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
              {/* Weekly Forecast */}
            <WeeklyForecast daily={weatherData?.daily} />
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
              {/* Weather Details */}
            <WeatherDetails 
              weather={current} 
              hourly={weatherData?.hourly} 
              airQuality={weatherData?.airQuality} 
            />
            </motion.div>



            <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
              {/* Share Panel */}
            <SharePanel weather={current} recommendations={recommendations} />
            </motion.div>

            {/* Footer */}
            <footer className="app-footer">
              <p>WeatherWise • Built for the Hackathon</p>
            </footer>
          </motion.main>
        ) : null}

        {/* Global AI Agent Chatbot & Planner */}
        <WeatherChatbot 
          weather={current} 
          events={events} 
          onAddEvent={handleAddEvent}
          onRemoveEvent={handleRemoveEvent}
        />
      </div>
    </div>
  );
}

export default App;
