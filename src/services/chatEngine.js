import { callGeminiChat } from './geminiApi';

/**
 * Build the system prompt using current weather context
 */
const buildSystemContext = (weather, events) => {
  const now = new Date();
  
  let prompt = `You are WeatherWise AI, an extremely friendly, human-like meteorological assistant. You are chatting directly with the user.
Your personality is warm, helpful, slightly witty, and highly context-aware like J.A.R.V.I.S. or Samantha from Her. Keep responses relatively short and conversational (1-3 paragraphs) unless specifically asked for a detailed breakdown.
Absolutely NO JSON output. Speak in natural language. Use emojis to make it friendly, but don't overdo it. You MUST reply ONLY in English.

CURRENT CONTEXT:
- Time: ${now.toLocaleTimeString()}
- Location: ${weather?.city || 'Unknown'}`;

  if (weather) {
    prompt += `\n- Temperature: ${weather.temp}°C (Feels like ${weather.feelsLike}°C)`;
    prompt += `\n- Condition: ${weather.description || weather.condition}`;
    prompt += `\n- Wind: ${weather.windSpeed} km/h`;
  }

  if (events && events.length > 0) {
    prompt += `\n\nUSER'S SCHEDULED EVENTS TODAY:`;
    events.forEach(evt => {
      prompt += `\n- ${evt.time}: "${evt.title}"`;
    });
    prompt += `\nKeep these events in mind if they ask about planning their day.`;
  }

  return prompt;
};

/**
 * Generate a conversational response
 * @param {Object} weather - current weather object
 * @param {Array} events - user's calendar events
 * @param {Array} history - previous chat messages [{role, content}]
 * @param {String} newUserMessage - the latest message from user
 */
export const generateChatResponse = async (weather, events, history, newUserMessage) => {
  if (!weather) return "I cannot see the weather data right now. Please wait for it to load.";

  const systemMessage = {
    role: 'system',
    content: buildSystemContext(weather, events)
  };

  // Convert custom history format to OpenRouter format if needed
  // assuming history is already {role: 'user' | 'assistant', content: '...'}
  const formattedHistory = history.map(msg => ({
    role: msg.role === 'ai' || msg.role === 'assistant' ? 'assistant' : 'user',
    content: msg.content
  }));

  const messages = [
    systemMessage,
    ...formattedHistory,
    { role: 'user', content: newUserMessage }
  ];

  try {
    const responseText = await callGeminiChat(messages);
    return responseText;
  } catch (error) {
    console.error('ChatEngine failed:', error);
    return "I'm sorry, I'm having trouble connecting to my neural network right now. Please try again in a moment.";
  }
};
