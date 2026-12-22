import { useState, useEffect } from "react";
import { Search, MapPin } from "lucide-react";

import { getCitySuggestions } from "../services/weatherService";

function SearchBar({ city, setCity, onSearch, loading }) {
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Fetch city suggestions
  useEffect(() => {
    if (!hasTyped || city.trim().length < 2) {
      return;
    }

    let isActive = true;

    const timer = setTimeout(async () => {
      setSuggestionLoading(true);

      try {
        const results = await getCitySuggestions(city);

        if (isActive) {
          setSuggestions(results);
          setShowSuggestions(true);
          setActiveIndex(-1);
        }
      } catch {
        if (isActive) {
          setSuggestions([]);
        }
      } finally {
        if (isActive) {
          setSuggestionLoading(false);
        }
      }
    }, 300);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [city, hasTyped]);

  // Select a city
  const handleSelectCity = (selectedCity) => {
    const searchValue = `${selectedCity.name},${selectedCity.country}`;

    setCity(searchValue);
    setSuggestions([]);
    setShowSuggestions(false);
    setHasTyped(false);
    setActiveIndex(-1);

    onSearch(searchValue);
  };

  // Keyboard navigation
  const handleKeyDown = (event) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (event.key === "Escape") {
        setShowSuggestions(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((previousIndex) => (previousIndex < suggestions.length - 1 ? previousIndex + 1 : 0));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previousIndex) => (previousIndex > 0 ? previousIndex - 1 : suggestions.length - 1));
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      handleSelectCity(suggestions[activeIndex]);
    }

    if (event.key === "Escape") {
      setShowSuggestions(false);
      setActiveIndex(-1);
    }
  };

  // Manual search
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!city.trim() || loading) return;

    if (showSuggestions && activeIndex >= 0) {
      handleSelectCity(suggestions[activeIndex]);
      return;
    }

    setSuggestions([]);
    setShowSuggestions(false);
    setHasTyped(false);
    setActiveIndex(-1);

    onSearch(city.trim());
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <MapPin size={20} className="search-location-icon" />

      <input
        type="text"
        placeholder="Search any city..."
        value={city}
        onChange={(event) => {
          setCity(event.target.value);
          setHasTyped(true);
          setShowSuggestions(true);
          setSuggestions([]);
          setActiveIndex(-1);
        }}
        onFocus={() => {
          if (hasTyped) {
            setShowSuggestions(true);
          }
        }}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />

      <button type="submit" disabled={loading}>
        <Search size={18} />
        {loading ? "Searching..." : "Search"}
      </button>

      {showSuggestions && hasTyped && city.trim().length >= 2 && (
        <div className="city-suggestions">
          {suggestionLoading ? (
            <div className="suggestion-message">Finding cities...</div>
          ) : suggestions.length > 0 ? (
            suggestions.map((item, index) => (
              <button type="button" className={`suggestion-item ${activeIndex === index ? "active" : ""}`} key={item.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => handleSelectCity(item)}>
                <MapPin size={17} />

                <div>
                  <strong>{item.name}</strong>

                  <span>{[item.admin1, item.country].filter(Boolean).join(", ")}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="suggestion-message">No matching cities found.</div>
          )}
        </div>
      )}
    </form>
  );
}

export default SearchBar;
