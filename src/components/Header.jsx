import { useState, useRef, useEffect } from 'react';
import { WiCloud } from 'react-icons/wi';
import { IoSearch, IoClose, IoBookmark, IoBookmarkOutline } from 'react-icons/io5';
import { formatCurrentDate, formatCurrentTime } from '../utils/formatters';
import { searchCities } from '../services/weatherApi';
import './Header.css';

const Header = ({ onCitySelect, currentWeather, savedCities, onAddSavedCity, onRemoveSavedCity }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [currentTime, setCurrentTime] = useState(formatCurrentTime());
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  const isSaved = currentWeather && savedCities?.some(c => c.name === currentWeather.city);

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(formatCurrentTime()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Focus input when search opens
  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (value) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      const cities = await searchCities(value);
      setResults(cities);
      setSearching(false);
    }, 400);
  };

  const handleSelect = (city) => {
    onCitySelect(city);
    setSearchOpen(false);
    setQuery('');
    setResults([]);
  };

  return (
    <header className="header glass-card-static" id="header">
      <div className="header-left">
        <WiCloud className="header-logo-icon" />
        <span className="header-brand">WeatherWise</span>
      </div>

      <div className="header-center">
        {searchOpen ? (
          <div className="search-container animate-scaleIn">
            <IoSearch className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search city..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              id="city-search-input"
            />
            <button className="search-close" onClick={() => { setSearchOpen(false); setQuery(''); setResults([]); }}>
              <IoClose />
            </button>

            {query.trim().length >= 2 && results.length > 0 && (
              <div className="search-dropdown glass-card-strong">
                {results.map((city, i) => (
                  <button
                    key={`${city.lat}-${city.lon}-${i}`}
                    className="search-result"
                    onClick={() => handleSelect(city)}
                    id={`search-result-${i}`}
                  >
                    <div className="search-result-info">
                      <span className="search-result-name">{city.name}</span>
                      <span className="search-result-detail">{city.state ? `${city.state}, ` : ''}{city.country}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {query.trim().length < 2 && savedCities && savedCities.length > 0 && (
              <div className="search-dropdown glass-card-strong">
                <div className="search-dropdown-title">Saved Locations</div>
                {savedCities.map((city, i) => (
                  <button
                    key={`saved-${city.lat}-${city.lon}-${i}`}
                    className="search-result"
                    onClick={() => handleSelect(city)}
                  >
                    <div className="search-result-info">
                      <span className="search-result-name">{city.name}</span>
                      <span className="search-result-detail">{city.country}</span>
                    </div>
                    <div className="save-icon-wrapper" onClick={(e) => { e.stopPropagation(); onRemoveSavedCity(city); }}>
                      <IoBookmark className="save-icon active" />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {searching && (
              <div className="search-dropdown glass-card-strong">
                <div className="search-loading">Searching...</div>
              </div>
            )}
          </div>
        ) : (
          <div className="current-location-group">
            <button className="search-trigger" onClick={() => setSearchOpen(true)} id="search-trigger">
              <IoSearch />
              <span>{currentWeather?.city || 'Search city'}</span>
            </button>
            {currentWeather && (
              <button 
                className={`save-location-btn ${isSaved ? 'active' : ''}`}
                onClick={() => {
                  if (isSaved) {
                    onRemoveSavedCity({ name: currentWeather.city, lat: currentWeather.coord.lat, lon: currentWeather.coord.lon });
                  } else {
                    onAddSavedCity({ name: currentWeather.city, country: currentWeather.country, lat: currentWeather.coord.lat, lon: currentWeather.coord.lon });
                  }
                }}
                title={isSaved ? "Remove from saved" : "Save location"}
              >
                {isSaved ? <IoBookmark /> : <IoBookmarkOutline />}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="header-right">
        <div className="header-datetime">
          <span className="header-date">{formatCurrentDate()}</span>
          <span className="header-time">{currentTime}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
