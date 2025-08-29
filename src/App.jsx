import React, { useState } from "react"


export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeather = async () => {
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Get city coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results) {
        setError("City not found. Try again.");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Fetch weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: name,
        country: country,
        ...weatherData.current_weather,
      });
    } catch (err) {
      setError("Failed to fetch weather data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-white text-black">
      <div className="flex flex-col items-center justify-center max-w-md w-full p-6 text-center mx-auto">
        <h1 className="text-3xl font-extrabold font-mono mb-6 tracking-wide">
          🌤️ Weather Now
        </h1>

        <div className="flex gap-2 mb-4 w-full justify-center">
          <input
            type="text"
            placeholder="Enter city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="p-2 rounded text-black w-2/3"
          />
          <button
            onClick={getWeather}
            className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded font-semibold"
          >
            Search
          </button>
        </div>

        {loading && <p className="text-lg">Loading...</p>}
        {error && <p className="text-red-200">{error}</p>}

        {weather && (
          <div className="bg-white text-black rounded-lg shadow-md p-6 w-full max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-2">
              {weather.city}, {weather.country}
            </h2>
            <p className="text-lg">🌡️ Temperature: {weather.temperature} °C</p>
            <p>💨 Windspeed: {weather.windspeed} km/h</p>
            <p>🧭 Wind Direction: {weather.winddirection}°</p>
            <p>
              ⏰ Time: {new Date(weather.time).toLocaleString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
