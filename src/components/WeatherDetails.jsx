import { Droplets, Wind, Eye, Gauge, Sunrise, Sunset } from "lucide-react";

function WeatherDetails({ weather }) {
  const details = [
    {
      label: "Humidity",
      value: `${weather.humidity}%`,
      icon: Droplets,
    },
    {
      label: "Wind Speed",
      value: `${weather.windSpeed} km/h`,
      icon: Wind,
    },
    {
      label: "Visibility",
      value: `${weather.visibility} km`,
      icon: Eye,
    },
    {
      label: "Pressure",
      value: `${weather.pressure} hPa`,
      icon: Gauge,
    },
    {
      label: "Sunrise",
      value: weather.sunrise,
      icon: Sunrise,
    },
    {
      label: "Sunset",
      value: weather.sunset,
      icon: Sunset,
    },
  ];

  return (
    <section className="details-section">
      <h2>Weather Details</h2>

      <div className="details-grid">
        {details.map((item) => {
          const Icon = item.icon;

          return (
            <div className="detail-card" key={item.label}>
              <div className="detail-icon">
                <Icon size={22} />
              </div>

              <div>
                <p>{item.label}</p>
                <h3>{item.value}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default WeatherDetails;
