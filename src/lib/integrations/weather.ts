export interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  forecast: Array<{
    date: string;
    highTemp: number;
    lowTemp: number;
    condition: string;
  }>;
}

export async function getWeatherData(location: string): Promise<WeatherData | null> {
  try {
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

    if (!apiKey) {
      console.warn('OpenWeather API key not configured');
      return getMockWeatherData();
    }

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        location
      )}&appid=${apiKey}&units=imperial`
    );

    if (!response.ok) {
      throw new Error('Weather API request failed');
    }

    const data = await response.json();

    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
        location
      )}&appid=${apiKey}&units=imperial`
    );

    const forecastData = await forecastResponse.json();

    return {
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed),
      forecast: forecastData.list.slice(0, 5).map((item: any) => ({
        date: item.dt_txt.split(' ')[0],
        highTemp: Math.round(item.main.temp_max),
        lowTemp: Math.round(item.main.temp_min),
        condition: item.weather[0].main,
      })),
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return getMockWeatherData();
  }
}

function getMockWeatherData(): WeatherData {
  return {
    temperature: 85,
    condition: 'Sunny',
    humidity: 25,
    windSpeed: 8,
    forecast: [
      { date: '2024-02-01', highTemp: 87, lowTemp: 65, condition: 'Sunny' },
      { date: '2024-02-02', highTemp: 89, lowTemp: 67, condition: 'Clear' },
      { date: '2024-02-03', highTemp: 85, lowTemp: 64, condition: 'Partly Cloudy' },
      { date: '2024-02-04', highTemp: 82, lowTemp: 62, condition: 'Cloudy' },
      { date: '2024-02-05', highTemp: 86, lowTemp: 66, condition: 'Sunny' },
    ],
  };
}

export function analyzeWeatherImpact(
  weather: WeatherData,
  historicalData: Array<{ weather: string; revenue: number }>
): {
  prediction: string;
  confidence: number;
  recommendation: string;
} {
  const optimalTemp = weather.temperature >= 70 && weather.temperature <= 95;
  const goodConditions = ['Sunny', 'Clear', 'Partly Cloudy'].includes(weather.condition);

  let confidence = 0;
  let prediction = '';
  let recommendation = '';

  if (optimalTemp && goodConditions) {
    confidence = 85;
    prediction = 'High revenue potential';
    recommendation = 'Extended hours recommended. Consider premium pricing.';
  } else if (weather.temperature > 100) {
    confidence = 70;
    prediction = 'Moderate revenue - extreme heat';
    recommendation = 'Offer cold drinks and shade. Shorter hours may be better.';
  } else if (!goodConditions) {
    confidence = 60;
    prediction = 'Lower than average revenue';
    recommendation = 'Indoor events or covered locations recommended.';
  } else {
    confidence = 75;
    'Average revenue expected';
    recommendation = 'Normal operations. Monitor conditions.';
  }

  return { prediction, confidence, recommendation };
}
