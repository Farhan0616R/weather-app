const API_KEY = '37603be3e6b054f6e33801fe7bc37534';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingDiv = document.getElementById('loadingMsg');
const errorDiv = document.getElementById('errorMsg');
const weatherContent = document.getElementById('weatherContent');
const apiAlertDiv = document.getElementById('apiAlert');

const temperatureSpan = document.getElementById('temperature');
const cityNameSpan = document.getElementById('cityName');
const humiditySpan = document.getElementById('humidity');
const windSpan = document.getElementById('windSpeed');
const extraNote = document.getElementById('extraNote');

function isApiKeyValid() {
  return API_KEY && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim().length > 5;
}

function showLoading(show) {
  if (show) {
    loadingDiv.classList.remove('hidden');
    errorDiv.classList.add('hidden');
    weatherContent.classList.add('hidden');
  } else {
    loadingDiv.classList.add('hidden');
  }
}

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.classList.remove('hidden');
  weatherContent.classList.add('hidden');
  loadingDiv.classList.add('hidden');
}

function clearError() {
  errorDiv.classList.add('hidden');
}

function renderWeather(data) {
  const tempC = Math.round(data.main.temp);
  const cityName = data.name;
  const country = data.sys.country;
  const humidity = data.main.humidity;
  const windMs = data.wind.speed;
  const windKmh = Math.round(windMs * 3.6);

  temperatureSpan.textContent = tempC;
  cityNameSpan.textContent = `${cityName}, ${country}`;
  humiditySpan.textContent = `${humidity}%`;
  windSpan.textContent = `${windKmh} km/h`;

  const description = data.weather[0].description;
  extraNote.textContent = description.charAt(0).toUpperCase() + description.slice(1);

  weatherContent.classList.remove('hidden');
}

async function fetchWeather(city) {
  if (!city || city.trim() === '') {
    showError('Please enter a city name.');
    return;
  }

  if (!isApiKeyValid()) {
    showApiKeyMissing();
    return;
  }

  showLoading(true);
  clearError();

  try {
    const encodedCity = encodeURIComponent(city.trim());
    const url = `${BASE_URL}?q=${encodedCity}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`"${city}" not found. Check spelling.`);
      } else if (response.status === 401) {
        throw new Error('Invalid API key. Please fix it in script.js');
      } else {
        throw new Error(`Server error (${response.status}). Try again later.`);
      }
    }

    const data = await response.json();
    renderWeather(data);
  } catch (err) {
    console.error(err);
    showError(err.message || 'Failed to get weather.');
  } finally {
    showLoading(false);
  }
}

function showApiKeyMissing() {
  apiAlertDiv.classList.remove('hidden');
  weatherContent.classList.add('hidden');
  loadingDiv.classList.add('hidden');
  errorDiv.classList.add('hidden');
}

function hideApiAlertIfKeyOk() {
  if (isApiKeyValid()) {
    apiAlertDiv.classList.add('hidden');
  } else {
    showApiKeyMissing();
  }
}

async function loadDefaultCity() {
  if (isApiKeyValid()) {
    await fetchWeather('New York');
  } else {
    showApiKeyMissing();
    weatherContent.classList.add('hidden');
  }
}

function initEvents() {
  searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
    else showError('Enter a city name');
  });

  cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const city = cityInput.value.trim();
      if (city) fetchWeather(city);
      else showError('Enter a city name');
    }
  });
}

function init() {
  initEvents();
  hideApiAlertIfKeyOk();
  loadDefaultCity();
}

document.addEventListener('DOMContentLoaded', init);