import { useState, useEffect } from 'react';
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

const RecommendationPanel = ({ recommendations, loading }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Read the first recommendation aloud if a new one arrives and we aren't loading
  useEffect(() => {
    if (!loading && recommendations && recommendations.length > 0) {
      // Small delay prevents speech synthesis bugs in chrome
      setTimeout(() => {
        readAloud(recommendations[0].advice);
      }, 500);
    }
  }, [recommendations, loading]);

  const readAloud = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    
    // Attempting to pick a premium English voice
    const voices = window.speechSynthesis.getVoices();
    const engVoice = voices.find(v => 
      (v.name.includes('Google US English') || v.name === 'Samantha' || v.name === 'Alex' || v.name === 'Daniel') 
    ) || voices.find(v => v.lang.includes('en'));

    if (engVoice) utterance.voice = engVoice;

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="rec-panel animate-fadeInUp delay-3" id="recommendation-panel">
      <div className="rec-header">
        <span className="rec-title">Today's Insights</span>
      </div>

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
          {recommendations?.filter(r => r.category && !r.category.toLowerCase().includes('summary')).map((rec, i) => {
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
