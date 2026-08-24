const form = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const dashboard = document.querySelector("#dashboard");
const statusMessage = document.querySelector("#status-message");
const submitButton = form.querySelector("button");

const locationRegion = document.querySelector("#location-region");
const locationName = document.querySelector("#location-name");
const updatedTime = document.querySelector("#updated-time");
const temperatureValue = document.querySelector("#temperature-value");
const temperatureUnit = document.querySelector("#temperature-unit");
const humidityValue = document.querySelector("#humidity-value");
const windValue = document.querySelector("#wind-value");
const conditionValue = document.querySelector("#condition-value");
const detailsList = document.querySelector("#details-list");

const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

const weatherCodeLabels = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Heavy freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Severe thunderstorm with hail",
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) {
    showStatus("Please enter a city name.", true);
    return;
  }

  await loadWeather(city);
});

async function loadWeather(city) {
  setLoading(true);
  showStatus(`Searching weather for "${city}"...`);

  try {
    const location = await fetchLocation(city);
    showStatus(`Fetching live weather for ${location.name}...`);

    const weather = await fetchWeather(location);
    renderWeather(location, weather);
    showStatus(`Showing latest available weather for ${location.name}.`);
  } catch (error) {
    dashboard.hidden = true;
    showStatus(error.message || "Unable to load weather data.", true);
  } finally {
    setLoading(false);
  }
}

async function fetchLocation(city) {
  const url = new URL(GEOCODING_API);
  url.search = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json",
  });

  const data = await fetchJson(url, "Could not reach the location service.");

  if (!data.results || data.results.length === 0) {
    throw new Error(`No location found for "${city}". Try a nearby city name.`);
  }

  return data.results[0];
}

async function fetchWeather(location) {
  const url = new URL(FORECAST_API);
  url.search = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
    wind_speed_unit: "kmh",
    timezone: "auto",
  });

  const data = await fetchJson(url, "Could not reach the weather service.");

  if (!data.current || !data.current_units) {
    throw new Error("The weather response did not include current conditions.");
  }

  return data;
}

async function fetchJson(url, networkErrorMessage) {
  let response;

  try {
    response = await fetch(url);
  } catch {
    throw new Error(networkErrorMessage);
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error("The API returned invalid JSON.");
  }
}

function renderWeather(location, weather) {
  const current = weather.current;
  const units = weather.current_units;
  const region = [location.admin1, location.country].filter(Boolean).join(", ");
  const condition = weatherCodeLabels[current.weather_code] || "Unknown";

  locationRegion.textContent = region || "Current Weather";
  locationName.textContent = location.name;
  updatedTime.textContent = `Updated ${formatDateTime(
    current.time,
    weather.timezone_abbreviation || weather.timezone
  )}`;
  temperatureValue.textContent = Math.round(current.temperature_2m);
  temperatureUnit.textContent = units.temperature_2m || "°C";
  humidityValue.textContent = `${current.relative_humidity_2m}${units.relative_humidity_2m || "%"}`;
  windValue.textContent = `${Math.round(current.wind_speed_10m)} ${units.wind_speed_10m || "km/h"}`;
  conditionValue.textContent = condition;

  renderDetails({
    "Resolved City": location.name,
    Country: location.country || "Unavailable",
    Latitude: location.latitude,
    Longitude: location.longitude,
    Elevation: Number.isFinite(weather.elevation)
      ? `${weather.elevation} m`
      : "Unavailable",
    Timezone: weather.timezone || "Unavailable",
    "Weather Code": current.weather_code,
    "API Interval": `${current.interval} ${units.interval || "seconds"}`,
  });

  dashboard.hidden = false;
}

function renderDetails(details) {
  detailsList.innerHTML = "";

  Object.entries(details).forEach(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");

    term.textContent = label;
    description.textContent =
      value === null || value === undefined || value === "" ? "Unavailable" : value;
    row.append(term, description);
    detailsList.append(row);
  });
}

function formatDateTime(value, timezoneLabel) {
  const [datePart, timePart] = String(value).split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour = 0, minute = 0] = (timePart || "").split(":").map(Number);
  const date = new Date(year, month - 1, day, hour, minute);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const formatted = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);

  return timezoneLabel ? `${formatted} (${timezoneLabel})` : formatted;
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading ? "Loading..." : "Search";
}

cityInput.value = "Mumbai";
loadWeather(cityInput.value);
