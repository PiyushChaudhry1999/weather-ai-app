import { useState, useEffect } from "react";

import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import Forecast from "./components/Forecast";
import AIAssistant from "./components/AIAssistant";

import { getWeatherByCity } from "./services/weatherService";

import "./App.css";

function App() {
  const [city, setCity] = useState("Bareilly");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch weather for a selected city
  const handleSearch = async (searchedCity) => {
    if (!searchedCity.trim()) return;

    try {
      setLoading(true);
      setError("");

      const data = await getWeatherByCity(searchedCity);

      setWeather(data);
      setCity(data.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load default city when application starts
  useEffect(() => {
    let isActive = true;

    const loadDefaultCity = async () => {
      try {
        const data = await getWeatherByCity("Bareilly");

        if (isActive) {
          setWeather(data);
          setCity(data.name);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadDefaultCity();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <div className="app">
      <div className="container">
        <Header />

        <div className="welcome-section">
          <h1>Weather Dashboard</h1>

          <p>Your personal weather companion, powered by AI.</p>
        </div>

        <SearchBar city={city} setCity={setCity} onSearch={handleSearch} loading={loading} />

        {error && <div className="error-message">{error}</div>}

        {loading && <div className="loading-message">Fetching weather information...</div>}

        {weather && (
          <>
            <CurrentWeather weather={weather} />

            <WeatherDetails weather={weather} />

            <Forecast forecast={weather.forecast} />

            <AIAssistant weather={weather} />
          </>
        )}

        <footer>
          <p>WeatherAI © 2026 | Built with React.js</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
