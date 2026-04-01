import { useState, useRef, useEffect } from 'react';
import { WiCloud } from 'react-icons/wi';
import { IoSearch, IoClose } from 'react-icons/io5';
import { formatCurrentDate, formatCurrentTime } from '../utils/formatters';
import { searchCities } from '../services/weatherApi';
import './Header.css';

const Header = ({ onCitySelect, currentCity }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [currentTime, setCurrentTime] = useState(formatCurrentTime());
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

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

            {results.length > 0 && (
              <div className="search-dropdown glass-card-strong">
                {results.map((city, i) => (
                  <button
                    key={`${city.lat}-${city.lon}-${i}`}
                    className="search-result"
                    onClick={() => handleSelect(city)}
                    id={`search-result-${i}`}
                  >
                    <span className="search-result-name">{city.name}</span>
                    <span className="search-result-detail">{city.state ? `${city.state}, ` : ''}{city.country}</span>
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
          <button className="search-trigger" onClick={() => setSearchOpen(true)} id="search-trigger">
            <IoSearch />
            <span>{currentCity || 'Search city'}</span>
          </button>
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
