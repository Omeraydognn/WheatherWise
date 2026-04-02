import { callGemini, parseGeminiJSON } from './geminiApi';

// Cache for recommendations (15 min TTL)
const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000;

/**
 * Build prompt for Gemini from weather data
 */
const buildPrompt = (weather, hourly, airQuality, userContext, events) => {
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
1. Generate exactly 5-7 insights.
2. The VERY FIRST item MUST be category "Summary": a 1-2 sentence conversational weather overview for the hero banner.
3. Each insight MUST be 2-3 sentences and reference SPECIFIC data points (exact temperatures, percentages, times).
4. ABSOLUTELY NO EMOJIS.
5. Be decisive and specific. Instead of "it might rain", say "Rain probability peaks at 65% around 15:00 with 12km/h winds."
6. Anticipate trend shifts: if weather changes significantly in the next hours, highlight the transition window.
7. When mentioning times, use 24-hour format (e.g., 14:00, 18:00).`;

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

  // Inject User Custom Context
  if (userContext && userContext.trim().length > 0) {
    prompt += `\n\nUSER QUESTION / PLAN: "${userContext}"

You MUST deeply analyze this request using the full 24-hour forecast data:
- If the user asks about timing (e.g., "when should I run?"), scan ALL 24 hours and find the optimal window. Your FIRST insight (after Summary) MUST be category "Time" with the exact best hour AND a data-driven justification referencing at least 3 metrics (temp, wind, rain, UV).
- If the user asks a yes/no question (e.g., "should I wash my car?"), give a definitive answer with forecast-backed reasoning.
- If the user describes an activity, provide tailored preparation advice specific to that activity and current conditions.
- Always compare multiple time slots to show you've analyzed the full day, not just current conditions.`;
  }

  prompt += `\n\nRespond ONLY with a valid JSON array:
[
  {"category": "Summary", "advice": "Your hero banner overview"},
  {"category": "Clothing", "advice": "Your detailed, data-backed insight"}
]

Valid categories: Summary, Time, Alert, Clothing, Rain, Activity, UV, Wind, Travel, Comfort, Health.`;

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
export const getRecommendations = async (weather, hourly = [], airQuality = null, userContext = null, events = []) => {
  if (!weather) return getFallbackRecommendations({});

  const sanitizedContext = userContext ? userContext.replace(/\s+/g, '-').slice(0, 50) : 'default';
  const eventHash = events && events.length > 0 ? `evt-${events.length}` : 'no-evt';
  const cacheKey = `${weather.city}-${weather.temp}-${weather.condition}-${sanitizedContext}-${eventHash}-noemoji`;
  
  const cached = cache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
    return cached.data;
  }

  try {
    const prompt = buildPrompt(weather, hourly, airQuality, userContext, events);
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
