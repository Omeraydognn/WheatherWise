const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

/**
 * Call OpenRouter API with a prompt
 */
export const callGemini = async (prompt) => {
  if (!OPENROUTER_API_KEY) {
    console.error('API Key Missing: VITE_OPENROUTER_API_KEY is not defined in .env.local');
    return null;
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'WeatherWise AI'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'You are WeatherWise AI, an elite meteorological advisor. You always provide data-driven, specific, and actionable weather insights backed by exact numbers. You respond ONLY in valid JSON arrays.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.75,
        top_p: 0.92,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) throw new Error('Empty OpenRouter response');

    return text;
  } catch (error) {
    console.error('OpenRouter API call failed:', error);
    throw error;
  }
};

/**
 * Call OpenRouter API for multi-turn chat
 * @param {Array} messages - Array of message objects {role: 'user'|'assistant'|'system', content: '...'}
 */
export const callGeminiChat = async (messages) => {
  if (!OPENROUTER_API_KEY) {
    throw new Error('API Key Missing: VITE_OPENROUTER_API_KEY is not defined');
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'WeatherWise AI Chat'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: messages,
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) throw new Error('Empty OpenRouter response');

    return text;
  } catch (error) {
    console.error('OpenRouter Chat API failed:', error);
    throw error;
  }
};

/**
 * Parse JSON from Gemini response (handles markdown code blocks)
 */
export const parseGeminiJSON = (text) => {
  try {
    // Try direct parse first
    return JSON.parse(text);
  } catch {
    // Try extracting JSON from markdown code blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        // ignore
      }
    }

    // Try finding JSON array in text
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        return JSON.parse(arrayMatch[0]);
      } catch {
        // ignore
      }
    }

    console.error('Failed to parse Gemini JSON:', text);
    return null;
  }
};
