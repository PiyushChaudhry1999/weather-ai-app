import { Sun, Cloud, CloudRain, CloudSun } from "lucide-react";

const icons = {
  sun: Sun,
  cloud: Cloud,
  "cloud-rain": CloudRain,
  "cloud-sun": CloudSun,
};

function Forecast({ forecast }) {
  return (
    <section className="forecast-section">
      <h2>5-Day Forecast</h2>

      <div className="forecast-grid">
        {forecast.map((day) => {
          const Icon = icons[day.icon] || CloudSun;

          return (
            <div className="forecast-card" key={day.day}>
              <p>{day.day}</p>

              <Icon size={35} />

              <h3>{day.temp}°C</h3>

              <span>{day.condition}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Forecast;
