import {
  Sun, Moon, Cloud, CloudSun, CloudMoon,
  CloudRain, CloudSnow, CloudLightning, CloudFog,
  MapPin, Droplets, Wind, Eye, Gauge
} from "lucide-react";

// Selects the correct weather icon
function getWeatherIcon(conditionId, isNight) {
  if (conditionId >= 200 && conditionId < 300) return <CloudLightning size={90} />;
  if (conditionId >= 300 && conditionId < 600) return <CloudRain size={90} />;
  if (conditionId >= 600 && conditionId < 700) return <CloudSnow size={90} />;
  if (conditionId >= 700 && conditionId < 800) return <CloudFog size={90} />;
  if (conditionId === 800) return isNight ? <Moon size={90} /> : <Sun size={90} />;
  if (conditionId > 800) return isNight ? <CloudMoon size={90} /> : <CloudSun size={90} />;

  return <Cloud size={90} />;
}

function CurrentWeather({ weather }) {
  if (!weather) return null;

  const date = new Date(weather.dt * 1000);
  const conditionId = weather.weather[0].id;
  const isNight = weather.weather[0].icon.endsWith("n");

  const weatherIcon = getWeatherIcon(conditionId, isNight);

  return (
    <section className="weather-card">
      <div className="weather-top">
        <div>
          <p className="weather-location">
            <MapPin size={16} />
            {weather.name},{" "}
            {weather.sys.country === "NP" ? "Nepal" : weather.sys.country}
          </p>

          <h2>
            {date.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h2>

          <p className="weather-condition">
            {weather.weather[0].description}
          </p>
        </div>

        <div className="weather-icon">
          {weatherIcon}
        </div>
      </div>

      <div className="temperature">
        <h1>{Math.round(weather.main.temp)}°C</h1>
        <p>Feels like {Math.round(weather.main.feels_like)}°C</p>
      </div>

      <div className="weather-stats">
        <div>
          <Droplets />
          <p>Humidity</p>
          <h3>{weather.main.humidity}%</h3>
        </div>

        <div>
          <Wind />
          <p>Wind Speed</p>
          <h3>{(weather.wind.speed * 3.6).toFixed(1)} km/h</h3>
        </div>

        <div>
          <Eye />
          <p>Visibility</p>
          <h3>{(weather.visibility / 1000).toFixed(1)} km</h3>
        </div>

        <div>
          <Gauge />
          <p>Pressure</p>
          <h3>{weather.main.pressure} hPa</h3>
        </div>
      </div>
    </section>
  );
}

export default CurrentWeather;