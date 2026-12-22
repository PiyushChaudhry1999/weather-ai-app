import axios from "axios";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Convert OpenWeather condition into icon names
const getWeatherIcon = (condition) => {
  const icons = {
    Clear: "sun",
    Clouds: "cloud-sun",
    Rain: "cloud-rain",
    Drizzle: "cloud-rain",
    Thunderstorm: "cloud-rain",
    Snow: "cloud",
    Mist: "cloud",
    Fog: "cloud",
    Haze: "cloud",
  };

  return icons[condition] || "cloud-sun";
};

// Convert Unix timestamp into readable time
const formatTime = (timestamp, timezone) => {
  return new Date((timestamp + timezone) * 1000).toLocaleTimeString("en-US", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Get city suggestions using Open-Meteo (free, no API key)
export const getCitySuggestions = async (query) => {
  const searchQuery = query.trim();

  if (searchQuery.length < 2) {
    return [];
  }

  try {
    const response = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: {
        name: searchQuery,
        count: 10,
        language: "en",
        format: "json",
      },
    });

    return response.data.results || [];
  } catch (error) {
    console.error("City suggestion error:", error);
    return [];
  }
};

// Get current weather
const getCurrentWeather = async (city) => {
  const response = await axios.get(`${BASE_URL}/weather`, {
    params: {
      q: city,
      appid: API_KEY,
      units: "metric",
    },
  });

  return response.data;
};

// Get five-day forecast
const getForecast = async (city) => {
  const response = await axios.get(`${BASE_URL}/forecast`, {
    params: {
      q: city,
      appid: API_KEY,
      units: "metric",
    },
  });

  return response.data;
};

// Main function: fetch and combine weather responses
export const getWeatherByCity = async (city) => {
  if (!API_KEY) {
    throw new Error("Weather API key is missing. Check your .env file.");
  }

  try {
    const [current, forecastData] = await Promise.all([getCurrentWeather(city), getForecast(city)]);

    const groupedForecast = {};

    forecastData.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];

      if (!groupedForecast[date]) {
        groupedForecast[date] = [];
      }

      groupedForecast[date].push(item);
    });

    const forecast = Object.values(groupedForecast)
      .slice(0, 5)
      .map((dayItems) => {
        const midday = dayItems.reduce((closest, item) => {
          const hour = Number(item.dt_txt.split(" ")[1].slice(0, 2));

          const closestHour = Number(closest.dt_txt.split(" ")[1].slice(0, 2));

          return Math.abs(hour - 12) < Math.abs(closestHour - 12) ? item : closest;
        });

        const date = new Date(midday.dt * 1000);

        return {
          day: date.toLocaleDateString("en-US", {
            weekday: "short",
            timeZone: "UTC",
          }),

          temp: Math.round(midday.main.temp),
          condition: midday.weather[0].main,
          icon: getWeatherIcon(midday.weather[0].main),
        };
      });

    return {
      name: current.name,
      country: current.sys.country,
      temperature: Math.round(current.main.temp),
      feelsLike: Math.round(current.main.feels_like),
      condition: current.weather[0].main,
      description: current.weather[0].description,
      humidity: current.main.humidity,
      windSpeed: Math.round(current.wind.speed * 3.6),
      pressure: current.main.pressure,
      visibility: current.visibility / 1000,
      sunrise: formatTime(current.sys.sunrise, current.timezone),
      sunset: formatTime(current.sys.sunset, current.timezone),
      icon: getWeatherIcon(current.weather[0].main),
      forecast,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error("City not found. Please enter a valid city.", { cause: error });
    }

    if (error.response?.status === 401) {
      throw new Error("Invalid API key or API key not activated.", { cause: error });
    }

    throw new Error(error.response?.data?.message || "Unable to fetch weather data.", { cause: error });
  }
};
