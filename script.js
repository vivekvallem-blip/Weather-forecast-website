const API_KEY = "YOUR_OPENWEATHER_API_KEY";

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const weatherSection = document.getElementById("weatherSection");
const welcomeMessage = document.getElementById("welcomeMessage");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const forecastContainer = document.getElementById("forecastContainer");

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    getWeather(city);
});

async function getWeather(city) {
    showLoading(true);
    hideError();
    weatherSection.classList.add("hidden");

    try {
        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(currentURL),
            fetch(forecastURL)
        ]);

        if (!currentResponse.ok) {
            if (currentResponse.status === 404) {
                throw new Error("City not found. Please enter a valid city name.");
            }

            if (currentResponse.status === 401) {
                throw new Error("Invalid or inactive API key. Please check your API key.");
            }

            throw new Error("Unable to fetch weather data. Please try again.");
        }

        if (!forecastResponse.ok) {
            if (forecastResponse.status === 401) {
                throw new Error("API key is not active yet. Please try again later.");
            }

            throw new Error("Unable to fetch forecast data.");
        }

        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();

        displayCurrentWeather(currentData);
        displayForecast(forecastData);

        weatherSection.classList.remove("hidden");
        welcomeMessage.classList.add("hidden");

    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

function displayCurrentWeather(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;

    currentDate.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );

    temperature.textContent = `${Math.round(data.main.temp)}°C`;

    weatherDescription.textContent = data.weather[0].description;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherIcon.alt = data.weather[0].description;

    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;
}

function displayForecast(data) {
    forecastContainer.innerHTML = "";

    const dailyForecasts = {};

    data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecasts[date]) {
            dailyForecasts[date] = item;
        }

        const hour = item.dt_txt.split(" ")[1];

        if (hour === "12:00:00") {
            dailyForecasts[date] = item;
        }
    });

    const forecastDays = Object.values(dailyForecasts).slice(0, 5);

    forecastDays.forEach(day => {
        const date = new Date(day.dt_txt);

       const dayName = date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short"
});

        const icon = day.weather[0].icon;
        const description = day.weather[0].description;
        const temp = Math.round(day.main.temp);

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="${description}"
            >
            <p>${temp}°C</p>
            <p>${description}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

function showLoading(isLoading) {
    loading.classList.toggle("hidden", !isLoading);
    searchButton.disabled = isLoading;
    searchButton.textContent = isLoading ? "Searching..." : "Search";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

function hideError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
}