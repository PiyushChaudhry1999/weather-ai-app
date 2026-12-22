import { CloudSun, Sun, Cloud, CloudRain } from "lucide-react";

const weatherIcons = {
  "cloud-sun": CloudSun,
  sun: Sun,
  cloud: Cloud,
  "cloud-rain": CloudRain,
};

function CurrentWeather({ weather }) {
  const WeatherIcon = weatherIcons[weather.icon] || CloudSun;

  return (
    <section className="current-weather">
      <div className="weather-location">
        <div>
          <p className="section-label">CURRENT WEATHER</p>
          <h2>
            {weather.name}, {weather.country}
          </h2>
          <p className="weather-description">{weather.description}</p>
        </div>

        <span className="weather-date">Live weather dashboard</span>
      </div>

      <div className="temperature-section">
        <div className="temperature">
          <h1>{weather.temperature}°</h1>
          <p>{weather.condition}</p>
        </div>

        <div className="main-weather-icon">
          <WeatherIcon size={105} strokeWidth={1.3} />
        </div>
      </div>

      <div className="feels-like">Feels like {weather.feelsLike}°C</div>
    </section>
  );
}

export default CurrentWeather;
