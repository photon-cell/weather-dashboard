import {
  Sun,
  Cloud,
  CloudRain,
  CloudSun,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from "lucide-react";

function getWeatherIcon(id) {
  if (id >= 200 && id < 300) return CloudLightning;
  if (id >= 300 && id < 600) return CloudRain;
  if (id >= 600 && id < 700) return CloudSnow;
  if (id >= 700 && id < 800) return CloudFog;
  if (id === 800) return Sun;
  if (id > 800) return CloudSun;

  return Cloud;
}

function Forecast({ forecast }) {
  if (!forecast?.list) return null;

  // Group forecast entries by date
  const dailyForecast = Object.values(
    forecast.list.reduce((days, item) => {
      const date = item.dt_txt.split(" ")[0];

      if (!days[date]) {
        days[date] = item;
      }

      return days;
    }, {})
  ).slice(0, 5);

  return (
    <section className="forecast-section">
      <h2>5-Day Forecast</h2>

      <div className="forecast-grid">
        {dailyForecast.map((item) => {
          const Icon = getWeatherIcon(item.weather[0].id);

          return (
            <div className="forecast-card" key={item.dt}>
              <p>
                {new Date(item.dt * 1000).toLocaleDateString("en-US", {
                  weekday: "short",
                })}
              </p>

              <Icon size={32} />

              <h3>{Math.round(item.main.temp)}°C</h3>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Forecast;