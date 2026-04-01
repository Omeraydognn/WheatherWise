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

  let prompt = `You are the backend logic for a premium weather dashboard. Provide concise, actionable weather insights.

Current time: ${now.toLocaleTimeString()} (${timeOfDay})
Location: ${weather.city || 'Unknown'}

Current conditions:`;

  if (weather.temp !== null) prompt += `\n- Temperature: ${weather.temp}°C`;
  if (weather.condition) prompt += `\n- Condition: ${weather.description || weather.condition}`;
  if (weather.humidity !== null) prompt += `\n- Humidity: ${weather.humidity}%`;
  if (weather.windSpeed !== null) prompt += `\n- Wind: ${weather.windSpeed} km/h`;
  
  if (hourly && hourly.length > 0) {
    prompt += `\n- Range: Pop ${hourly[0].pop}% | UV ${hourly[0].uv}`;
  }

  if (hourly && hourly.length > 0) {
    prompt += `\n\nUPCOMING 24-HOUR FORECAST:`;
    hourly.slice(0, 24).forEach((h, i) => {
      prompt += `\n+${i}h (${new Date(h.dt * 1000).getHours()}:00): Temp: ${h.temp}°C, Condition: ${h.condition}, Rain Prob: ${h.pop}%, Wind: ${h.windSpeed}km/h, UV: ${h.uv}`;
    });
  }

  prompt += `\n\nRULES:
1. Generate exactly 4-6 actionable insights.
2. MAX 2 sentences per insight.
3. ABSOLUTELY NO EMOJIS! Do not use any emojis in your response.
4. Professional, direct, and helpful tone. No conversational filler like "Hi there".
5. Anticipate upcoming forecast changes.`;

  // DYNAMIC CALENDAR INTEGRATION
  if (events && events.length > 0) {
    prompt += `\n\n📅 PROACTIVE EVENT PLANNER (COLLISION DETECTION):
The user has scheduled the following upcoming events today:`;
    events.forEach(evt => {
      prompt += `\n- ${evt.time}: ${evt.title}`;
    });
    prompt += `\nYou MUST proactively cross-reference these events with the exact 24-hour forecast data for those specific hours. 
If the weather is bad (e.g., Rain Prob > 20%, Wind > 25km/h, or extreme temp) exactly when an event happens, YOU MUST generate a category "Alert" insight as your VERY FIRST card warning them.
Example: "AI Warning: Your 15:00 Picnic will likely be disrupted by 45km/h winds. Consider rescheduling to 11:00 or preparing for severe weather."`;
  }

  // Inject User Custom Context
  if (userContext && userContext.trim().length > 0) {
    prompt += `\n\n🎯 TIME-OPTIMIZER AI LOGIC (CRITICAL USER CONTEXT):
User Plan: "${userContext}"
You MUST act as a Data Reasoning Engine. Analyze the full 24-hour forecast provided above (comparing Temp, Rain Prob, Wind, and UV) to find the absolute BEST hour to execute this plan. 
Your VERY FIRST insight MUST be category "Time". You must explicitly state the optimal time (e.g. "The best time for a run is 18:00") AND justify it using the exact data points (e.g. "because the wind dies down to 5km/h and UV drops to 0").`;
  }

  prompt += `\n\nRespond ONLY with a valid JSON array:
[
  {"category": "Clothing", "advice": "Your tailored insight here without emojis"}
]

Valid categories EXACTLY as written: Time, Alert, Clothing, Rain, Activity, UV, Wind, Travel, Comfort, Health.`;

  return prompt;
};

/**
 * Fallback rule-based recommendations when Gemini is unavailable
 */
const getFallbackRecommendations = (weather) => {
  const recs = [];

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
