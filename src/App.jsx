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

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleSearch = useCallback(async (city) => {
    try {
      setLoading(true);
      setError("");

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
    if (!navigator.geolocation) {
      setError("Your browser does not support location detection.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const { latitude, longitude } = position.coords;

      const [weatherData, forecastData] = await Promise.all([
        getWeatherByCoords(latitude, longitude),
        getForecastByCoords(latitude, longitude),
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(
        err.code === 1
          ? "Location permission denied. Please allow location access."
          : err.message || "Unable to detect your location."
      );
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

        {error && <p className="error-message">{error}</p>}
        {loading && <p className="loading-message">Loading weather...</p>}

        <CurrentWeather weather={weather} />
        <Forecast forecast={forecast} />
      </main>
    </div>
  );
}

export default App;