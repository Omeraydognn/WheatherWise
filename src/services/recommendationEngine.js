import { callGemini, parseGeminiJSON } from './geminiApi';

// Cache for recommendations (15 min TTL)
const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000;

/**
 * Build prompt for Gemini from weather data
 */
const buildPrompt = (weather, hourly, airQuality, events) => {
  const now = new Date();
  const hour = now.getHours();
  const timeOfDay = hour < 6 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';

  let prompt = `You are WeatherWise AI, an elite meteorological advisor embedded in a premium weather dashboard. You think like a senior data analyst: every recommendation MUST be backed by specific numbers from the provided forecast data. Never give generic advice.

SYSTEM CONTEXT:
- Current time: ${now.toLocaleTimeString()} (${timeOfDay})
- Location: ${weather.city || 'Unknown'}${weather.country ? ', ' + weather.country : ''}

LIVE SENSOR DATA:`;

  if (weather.temp !== null) prompt += `\n- Temperature: ${weather.temp}°C (Feels like: ${weather.feelsLike ?? '—'}°C)`;
  if (weather.condition) prompt += `\n- Condition: ${weather.description || weather.condition}`;
  if (weather.humidity !== null) prompt += `\n- Humidity: ${weather.humidity}%`;
  if (weather.windSpeed !== null) prompt += `\n- Wind: ${weather.windSpeed} km/h (Gusts: ${weather.windGust ?? '—'} km/h)`;
  if (weather.pressure) prompt += `\n- Pressure: ${weather.pressure} hPa`;
  if (weather.clouds !== null) prompt += `\n- Cloud Cover: ${weather.clouds}%`;
  if (weather.uv !== null) prompt += `\n- UV Index: ${weather.uv}`;
  if (weather.visibility) prompt += `\n- Visibility: ${(weather.visibility / 1000).toFixed(1)} km`;

  if (airQuality) {
    prompt += `\n\nAIR QUALITY DATA:`;
    prompt += `\n- AQI (US): ${airQuality.index} (${airQuality.label})`;
    if (airQuality.pm25) prompt += `\n- PM2.5: ${airQuality.pm25} µg/m³`;
    if (airQuality.pm10) prompt += `\n- PM10: ${airQuality.pm10} µg/m³`;
  }

  if (hourly && hourly.length > 0) {
    prompt += `\n\n24-HOUR FORECAST TIMELINE:`;
    hourly.slice(0, 24).forEach((h, i) => {
      prompt += `\n[${new Date(h.dt * 1000).getHours()}:00] ${h.temp}°C | ${h.condition} | Rain: ${h.pop}% | Wind: ${h.windSpeed}km/h | UV: ${h.uv}`;
    });
  }

  prompt += `\n\nOUTPUT RULES:
1. Generate exactly 4-5 distinct insights strictly using these categories: "Summary", "Clothing", "Activity", "Rain", "Health". DO NOT generate anything related to "UV" or "Comfort".
2. The VERY FIRST item MUST be category "Summary": a 1-2 sentence conversational weather overview for the hero banner.
3. CRITICAL - 'Clothing' and 'Activity' are the MAIN features: Make the text for these categories extremely detailed, highly descriptive, and beautiful. Provide real lifestyle value. For example, instead of "wear a jacket", write "The crisp afternoon breeze means layering is your best friend today. A stylish cardigan or a light jacket over a breathable tee will keep you perfectly comfortable as the temperature drops later."
4. TONE: Be highly conversational, friendly, and act like an elite personal human assistant.
5. ACTIONABLE ADVICE: DO NOT repeat raw numbers (like exact temperatures or wind speeds) unless absolutely critical. The user already sees full sensor data on their screen. Focus purely on actionable ADVICE and how it FEELS.
6. ABSOLUTELY NO EMOJIS.
7. Anticipate trend shifts: if weather changes significantly, highlight it conversationally.`;

  // DYNAMIC CALENDAR INTEGRATION
  if (events && events.length > 0) {
    prompt += `\n\nSCHEDULED EVENTS (COLLISION DETECTION REQUIRED):
The user has the following events planned:`;
    events.forEach(evt => {
      prompt += `\n- ${evt.time}: "${evt.title}"`;
    });
    prompt += `\nCRITICAL: Cross-reference each event's exact hour against the forecast timeline above.
- If Rain > 20%, Wind > 25km/h, UV > 7, or Temp < 5°C or > 35°C at event time → generate an "Alert" card as the SECOND insight (after Summary).
- In the alert, state the EXACT problematic data points and suggest the nearest safe time window.
- Example: "Your 15:00 Picnic faces 65% rain probability and 30km/h gusts. The window between 10:00-12:00 shows 0% rain and calm 8km/h winds — consider an earlier start."`;
  }



  prompt += `\n\nRespond ONLY with a valid JSON array. Example structure:
[
  {"category": "Summary", "advice": "It's a beautiful, breezy afternoon ahead, perfect for outdoor activities."},
  {"category": "Answer", "advice": "Yes, you can definitely wash your car today. The sky will remain completely clear..."},
  {"category": "Clothing", "advice": "Since the evening will introduce a noticeable chill, layering is essential. I highly recommend pairing a breathable cotton shirt with a cozy outer layer."},
  {"category": "Activity", "advice": "The mild temperatures and calm breeze make this an extraordinary day for outdoor sports or cycling."}
]`;

  return prompt;
};

/**
 * Fallback rule-based recommendations when Gemini is unavailable
 */
const getFallbackRecommendations = (weather) => {
  const recs = [
    { category: 'Summary', advice: 'Here is your local weather outlook for today. Conditions are moderately active, so please plan accordingly.' }
  ];

  if (weather.temp !== null) {
    if (weather.temp < 10) {
      recs.push({ category: 'Clothing', advice: 'Quite chilly today. Wear a warm jacket and consider layering with a beanie or scarf.' });
    } else if (weather.temp < 25) {
      recs.push({ category: 'Clothing', advice: 'Mild weather. A light jacket or long sleeves should be perfectly comfortable.' });
    } else {
      recs.push({ category: 'Clothing', advice: 'High temperatures expected. Wear light, breathable clothing and stay hydrated.' });
    }
  }

  if (weather.condition) {
    const cond = weather.condition.toLowerCase();
    if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('storm')) {
      recs.push({ category: 'Rain', advice: 'Rain is expected. Ensure you carry an umbrella or a waterproof coat.' });
    }
  }

  if (recs.length === 0) {
    recs.push({ category: 'Activity', advice: 'Conditions are stable. A standard routine should be unaffected by weather today.' });
  }

  return recs;
};

/**
 * Get AI-powered recommendations for current weather
 */
export const getRecommendations = async (weather, hourly = [], airQuality = null, events = []) => {
  if (!weather) return getFallbackRecommendations({});

  const eventHash = events && events.length > 0 ? `evt-${events.length}` : 'no-evt';
  const cacheKey = `${weather.city}-${weather.temp}-${weather.condition}-${eventHash}-v6-noemoji`;

  const cached = cache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
    return cached.data;
  }

  try {
    const prompt = buildPrompt(weather, hourly, airQuality, events);
    const response = await callGemini(prompt);
    const recommendations = parseGeminiJSON(response);

    if (!recommendations || !Array.isArray(recommendations) || recommendations.length === 0) {
      throw new Error('Invalid recommendations format');
    }

    const validRecs = recommendations.filter(
      (r) => r && r.category && r.advice && typeof r.advice === 'string'
    ).map((r) => ({
      category: r.category,
      advice: r.advice.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').trim() // Strip emojis just in case
    }));

    if (validRecs.length === 0) throw new Error('No valid recommendations');

    cache.set(cacheKey, { data: validRecs, timestamp: Date.now() });

    return validRecs;
  } catch (error) {
    console.warn('Gemini recommendation failed, using fallback:', error.message);
    return getFallbackRecommendations(weather);
  }
};

/**
 * Generate a shareable summary text
 */
export const generateShareText = async (weather, recommendations) => {
  if (!weather) return 'Check out WeatherWise for smart weather advice!';

  const recsText = recommendations
    .map((r) => `• ${r.advice}`)
    .join('\n');

  return `${weather.city} — ${weather.temp}°C, ${weather.description}

Today's Insights:
${recsText}

Powered by WeatherWise`;
};
