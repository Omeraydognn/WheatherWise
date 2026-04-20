import { useState, useEffect, useCallback } from 'react';
import { fetchWeatherByCity, fetchWeatherByCoords } from '../services/weatherApi';
import { getRecommendations } from '../services/recommendationEngine';

const DEFAULT_CITY = 'Istanbul';

export function useWeather() {
  const [weatherData, setWeatherData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recsLoading, setRecsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Local Storage for Events
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('weatherwise_events');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });
  
  // Local Storage for Cities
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
      const recs = await getRecommendations(data.current, data.hourly, data.airQuality, events);
      setRecommendations(recs);
      setRecsLoading(false);
    }
  }, [events]);



  // Handle city selection from search
  const handleCitySelect = (city) => {
    if (city.lat && city.lon) {
      loadWeather({ lat: city.lat, lon: city.lon, name: city.name });
    } else {
      loadWeather(city.name);
    }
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

  return {
    weatherData,
    recommendations,
    loading,
    recsLoading,
    error,
    events,
    savedCities,
    DEFAULT_CITY,
    loadWeather,
    handleCitySelect,
    handleAddSavedCity,
    handleRemoveSavedCity,
    handleAddEvent,
    handleRemoveEvent,
  };
}
