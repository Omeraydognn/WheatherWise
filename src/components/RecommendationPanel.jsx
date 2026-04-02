import { useState, useEffect, useRef } from 'react';
import { 
  FaTshirt, 
  FaUmbrella, 
  FaRunning, 
  FaSun, 
  FaWind, 
  FaCar, 
  FaCoffee, 
  FaHeart, 
  FaInfoCircle,
  FaClock,
  FaMicrophone,
  FaStopCircle,
  FaExclamationTriangle,
  FaVolumeUp
} from 'react-icons/fa';
import './RecommendationPanel.css';

const getCategoryIcon = (category) => {
  const normCat = (category || '').toLowerCase();
  if (normCat.includes('clothing')) return <FaTshirt />;
  if (normCat.includes('rain')) return <FaUmbrella />;
  if (normCat.includes('activity')) return <FaRunning />;
  if (normCat.includes('uv')) return <FaSun />;
  if (normCat.includes('wind')) return <FaWind />;
  if (normCat.includes('travel')) return <FaCar />;
  if (normCat.includes('comfort')) return <FaCoffee />;
  if (normCat.includes('health')) return <FaHeart />;
  if (normCat.includes('time')) return <FaClock />;
  if (normCat.includes('alert') || normCat.includes('calendar')) return <FaExclamationTriangle />;
  return <FaInfoCircle />;
};

const RecommendationPanel = ({ recommendations, loading, onAskAI }) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'tr-TR';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        if (onAskAI) {
           onAskAI(transcript); // Automatically submit after voice stops
           setInputText('');
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onAskAI]);

  // Read the first recommendation aloud if a new one arrives and we aren't loading
  useEffect(() => {
    if (!loading && recommendations && recommendations.length > 0) {
      // Small delay prevents speech synthesis bugs in chrome
      setTimeout(() => {
        readAloud(recommendations[0].advice);
      }, 500);
    }
  }, [recommendations, loading]);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setInputText('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const readAloud = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    
    // Attempting to pick a premium English voice (Google, Samantha, Alex or Daniel for Mac)
    const voices = window.speechSynthesis.getVoices();
    const engVoice = voices.find(v => 
      (v.name.includes('Google US English') || v.name === 'Samantha' || v.name === 'Alex' || v.name === 'Daniel') 
    ) || voices.find(v => v.lang.includes('en'));

    if (engVoice) utterance.voice = engVoice;

    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim() && onAskAI) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      onAskAI(inputText);
      setInputText('');
    }
  };

  return (
    <div className="rec-panel animate-fadeInUp delay-3" id="recommendation-panel">
      <div className="rec-header">
        <span className="rec-title">Today's Insights</span>
      </div>

      <form className="ai-chat-form" onSubmit={handleSubmit}>
        <button 
          type="button" 
          className={`ai-mic-btn ${isListening ? 'listening' : ''}`} 
          onClick={toggleListen} 
          title="Sesli Komut (J.A.R.V.I.S)"
        >
          {isListening ? <FaStopCircle size={18} /> : <FaMicrophone size={18} />}
        </button>
        <input
          type="text"
          className="ai-chat-input"
          placeholder="Add context or ask a question (e.g., Should I wash my car?)"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={loading || isListening}
        />
        <button type="submit" className="ai-chat-submit" disabled={loading || !inputText.trim() || isListening}>
          {loading ? '...' : 'Ask'}
        </button>
      </form>

      {loading ? (
        <div className="rec-grid">
          {[1, 2, 3, 4].map((i) => (
            <div className="rec-card glass-card-static rec-loading" key={i}>
              <div className="skeleton" style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ width: '60%', height: '12px', marginBottom: '6px' }} />
                <div className="skeleton" style={{ width: '100%', height: '10px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rec-grid">
          {recommendations?.filter(r => r.category !== 'Summary').map((rec, i) => {
            const isAlert = rec.category.toLowerCase().includes('alert');
            return (
              <div className={`rec-card glass-card ${isAlert ? 'alert-card' : ''}`} key={`insight-${i}`}>
                <div className="rec-icon">
                  {getCategoryIcon(rec.category)}
                </div>
                <div className="rec-content">
                  <span className="rec-category">{rec.category}</span>
                  <p className="rec-advice">{rec.advice}</p>
                </div>
                <button 
                  className="read-aloud-btn" 
                  onClick={() => readAloud(rec.advice)} 
                  title="Sesli Oku"
                >
                  <FaVolumeUp size={14} color={isSpeaking && i === 0 ? "#87ceeb" : "#ffffff"} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecommendationPanel;
