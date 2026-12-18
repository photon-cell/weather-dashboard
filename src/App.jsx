import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import SearchBar from "./SearchBar";
import CurrentWeather from "./CurrentWeather";
import Forecast from "./Forecast";
import {
  getCurrentWeather,
  getForecast,
  getWeatherByCoords,
  getForecastByCoords,
} from "./services/weatherService";
import "./App.css";

const locationErrorMessages = {
  insecure: "Location requires HTTPS. Open this site over HTTPS and try again.",
  unsupported: "This browser does not support location detection.",
  embedded: "Location is unavailable in this preview.",
  denied: "Location access was denied. Allow it in your browser's site settings and try My Location again.",
  timeout: "Finding your location took too long. Try My Location again.",
  unavailable: "We couldn't find your location. Check that location services are on and try again.",
};

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");

  const handleSearch = useCallback(async (city) => {
    try {
      setLoading(true);
      setError("");
      setLocationError("");

      const [weatherData, forecastData] = await Promise.all([
        getCurrentWeather(city),
        getForecast(city),
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleLocation() {
    setError("");
    setLocationError("");
    const isEmbedded = window.self !== window.top;

    if (!window.isSecureContext) {
      setLocationError(
        isEmbedded && window.location.protocol === "https:" ? "embedded" : "insecure"
      );
      return;
    }

    if (!navigator.geolocation) {
      setLocationError(isEmbedded ? "embedded" : "unsupported");
      return;
    }

    try {
      setLoading(true);

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
      }).catch((err) => {
        if (err.code === 1) {
          setLocationError(isEmbedded ? "embedded" : "denied");
        } else {
          setLocationError(err.code === 3 ? "timeout" : "unavailable");
        }
        return null;
      });

      if (!position) return;

      const { latitude, longitude } = position.coords;

      const [weatherData, forecastData] = await Promise.all([
        getWeatherByCoords(latitude, longitude),
        getForecastByCoords(latitude, longitude),
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err.message || "Unable to load weather for your location.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialWeather() {
      try {
        const [weatherData, forecastData] = await Promise.all([
          getCurrentWeather("Kathmandu"),
          getForecast("Kathmandu"),
        ]);

        if (!cancelled) {
          setWeather(weatherData);
          setForecast(forecastData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInitialWeather();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app">
      <Navbar onLocationClick={handleLocation} loading={loading} />

      <main className="dashboard">
        <h1>Weather Dashboard</h1>
        <p>Your weather, at a glance.</p>

        <SearchBar onSearch={handleSearch} loading={loading} />

        <div className="location-feedback" role="status">
          {locationError && (
            <p>
              {locationErrorMessages[locationError]}{" "}
              {locationError === "embedded" && (
                <>
                  <a href={window.location.href} target="_blank" rel="noopener noreferrer">
                    Open the dashboard in a new tab
                  </a>{" "}
                  and try My Location there.{" "}
                </>
              )}
              You can also search by city.
            </p>
          )}
        </div>

        {error && <p className="error-message">{error}</p>}
        {loading && <p className="loading-message">Loading weather...</p>}

        <CurrentWeather weather={weather} />
        <Forecast forecast={forecast} />
      </main>
    </div>
  );
}

export default App;
