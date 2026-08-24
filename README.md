# Weather Dashboard

A simple real-time weather dashboard built with HTML, CSS, and JavaScript. It fetches live weather data from public REST APIs using `fetch` with `async` and `await`.

## Features

- Search weather by city name
- Fetch live weather data from Open-Meteo
- Display temperature, humidity, wind speed, and weather condition
- Parse nested JSON responses from geocoding and forecast APIs
- Show useful API details like timezone, elevation, latitude, and longitude
- Handle empty searches, missing cities, network failures, failed HTTP responses, and invalid JSON

## Files

- `index.html` - Page structure and dashboard markup
- `styles.css` - Responsive dashboard styling
- `script.js` - API requests, JSON parsing, error handling, and dynamic rendering

## API Used

This project uses Open-Meteo, which does not require an API key:

- Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast API: `https://api.open-meteo.com/v1/forecast`

## How to Run

Open `index.html` directly in your browser.

You can also run a local static server:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## How It Works

1. The user enters a city name.
2. JavaScript calls the Open-Meteo Geocoding API to find the city latitude and longitude.
3. JavaScript calls the Open-Meteo Forecast API using those coordinates.
4. The dashboard renders current weather metrics from the JSON response.
5. Errors are displayed clearly if the city is not found or the request fails.
