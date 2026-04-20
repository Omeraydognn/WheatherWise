# ☁️ WeatherWise

> **The Premium, AI-Powered Meteorological Assistant.**
> Translating raw meteorological data into actionable, human-centric lifestyle guidance.

![WeatherWise Interface](public/vite.svg) *(Replace with actual screenshot in repo)*

## 🏆 Project Overview (The Business Problem & Solution)

**The Problem:** Traditional weather apps overload users with raw statistics—humidity percentages, UV indexes, and barometric pressure. Normal users don't need raw data; they need to know *what to wear*, *if they should cancel their outdoor plans*, and *how the weather actually feels*.

**The Solution:** WeatherWise bridges the gap between complex meteorological data and daily human life. Instead of just displaying a forecast, an integrated **Artificial Intelligence (AI)** engine analyzes the 24-hour timeline and proactively acts as a lifestyle assistant.

## 🧠 The Role of Machine Learning & AI

This project heavily leverages **LLM (Large Language Models)** to provide real value, answering the hackathon criteria for *Meaningful Use of AI Tools*:

*   **Model:** Google Gemini 2.5 Flash (via OpenRouter API).
*   **The Approach:** A strictly formatted, low-latency system prompt analyzes over 20+ data points (including hourly probability of precipitation, wind gusts, and air quality).
*   **Value Add 1 (Lifestyle Insights):** Dynamically outputs highly narrative advice categorized by **Activity**, **Clothing**, and **Health**.
*   **Value Add 2 (Collision Detection):** Cross-references user-scheduled events (handled within the app's Dynamic Calendar) against incoming dangerous weather timelines to give proactive alerts.
*   **Resilience (Smart Offline):** If the AI service times out, WeatherWise smoothly injects rule-based offline suggestions without the UI crashing.

## 🛠 Tech Stack & Architecture

Built with a hyper-focus on clean code, readability, and performance. The architecture utilizes custom hooks to separate logic from UI components.

- **Frontend:** React 19 + Vite
- **Styling:** Vanilla CSS (Glassmorphism design language) + Framer Motion (micro-animations)
- **Data Fetching:** Axios
- **Weather APIs:** Open-Meteo (Weather Timeline, AQI) + BigDataCloud (Geocoding)
- **AI Infrastructure:** OpenRouter API

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- OpenRouter or Gemini API Key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/weatherwise.git
   cd weatherwise
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup Environment Variables:
   Create a `.env.local` file in the root directory and add your API key:
   ```env
   VITE_OPENROUTER_API_KEY="your-api-key-here"
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`.

## 📐 Project Structure

```
src/
├── components/       # Presentational UI components (Cards, Headers, Panels)
├── hooks/            # Business logic separation (e.g., useWeather.js)
├── services/         # API integrations (weatherApi.js, geminiApi.js, recommendationEngine.js)
├── utils/            # Helper functions
├── App.jsx           # Main Application Container
└── index.css         # Foundational CSS and Custom Design Tokens
```

## 👥 Meet the Team
* [Your Name] - Role/Position

*(Built for the Hackathon 2026)*
