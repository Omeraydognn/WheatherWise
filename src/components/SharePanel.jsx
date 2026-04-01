import { useState, useCallback } from 'react';
import { IoShareSocial, IoLogoTwitter, IoLogoWhatsapp, IoCopy, IoCheckmark } from 'react-icons/io5';
import { FaTelegram } from 'react-icons/fa';
import { generateShareText } from '../services/recommendationEngine';
import './SharePanel.css';

const SharePanel = ({ weather, recommendations }) => {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const getShareText = useCallback(async () => {
    return await generateShareText(weather, recommendations || []);
  }, [weather, recommendations]);

  const handleCopy = async () => {
    const text = await getShareText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers without clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTwitter = async () => {
    const text = await getShareText();
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleWhatsApp = async () => {
    const text = await getShareText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleTelegram = async () => {
    const text = await getShareText();
    const url = `https://t.me/share/url?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!weather) return null;

  return (
    <div className="share-panel animate-fadeInUp delay-6" id="share-panel">
      <button
        className="share-toggle glass-card"
        onClick={() => setExpanded(!expanded)}
        id="share-toggle"
      >
        <IoShareSocial />
        <span>Share Weather</span>
      </button>

      {expanded && (
        <div className="share-content glass-card-strong animate-scaleIn">
          <p className="share-heading">Share this forecast</p>
          <p className="share-sub">Let your friends know what to expect today!</p>

          {/* Story Card Preview */}
          <div className="story-card" id="story-card">
            <div className="story-card-bg" />
            <div className="story-card-content">
              <div className="story-brand">WeatherWise</div>
              <div className="story-temp">{weather.temp}°</div>
              <div className="story-condition">{weather.description}</div>
              <div className="story-city">📍 {weather.city}</div>
              {recommendations && recommendations.length > 0 && (
                <div className="story-advice">
                  {recommendations[0].icon} {recommendations[0].advice}
                </div>
              )}
            </div>
          </div>

          <div className="share-buttons">
            <button className="share-btn share-twitter" onClick={handleTwitter} id="share-twitter">
              <IoLogoTwitter />
              <span>Twitter</span>
            </button>
            <button className="share-btn share-whatsapp" onClick={handleWhatsApp} id="share-whatsapp">
              <IoLogoWhatsapp />
              <span>WhatsApp</span>
            </button>
            <button className="share-btn share-telegram" onClick={handleTelegram} id="share-telegram">
              <FaTelegram />
              <span>Telegram</span>
            </button>
            <button className="share-btn share-copy" onClick={handleCopy} id="share-copy">
              {copied ? <IoCheckmark /> : <IoCopy />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SharePanel;
