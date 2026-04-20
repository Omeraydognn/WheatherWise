const OPENROUTER_API_KEY = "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";
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

async function test() {
  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: 'Say hi in valid JSON like ["hi"]' }]
      }),
    });
    console.log(response.status);
    const text = await response.text();
    console.log(text);
  } catch (err) {
    console.error(err);
  }
}
test();
