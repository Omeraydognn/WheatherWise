import { useState, useRef, useEffect } from 'react';
import { FaRobot, FaTimes, FaMicrophone, FaStopCircle, FaPaperPlane, FaVolumeUp, FaCalendarAlt, FaCalendarPlus } from 'react-icons/fa';
import { generateChatResponse } from '../services/chatEngine';
import './WeatherChatbot.css';

const WeatherChatbot = ({ weather, events, onAddEvent, onRemoveEvent }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'schedule'
  
  // Chat States
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I have full access to current weather conditions and your schedule. Ask me anything about the weather, your plans, or what you should wear!" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Schedule States
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && activeTab === 'chat') scrollToBottom();
  }, [messages, isOpen, activeTab]);

  // Speech Recognition Setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        handleSendMessage(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [messages, weather, events]);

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
        console.error("Mic start failed", e);
      }
    }
  };

  const readAloud = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = text.match(/[ğıüşöçĞIÜŞÖÇ]/) ? 'tr-TR' : 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textOveride = null) => {
    const textToSubmit = typeof textOveride === 'string' ? textOveride : inputText;
    if (!textToSubmit.trim() || isLoading) return;

    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    const userMsg = { role: 'user', content: textToSubmit.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    const aiResponse = await generateChatResponse(weather, events, updatedMessages, textToSubmit);
    
    const finalMessages = [...updatedMessages, { role: 'ai', content: aiResponse }];
    setMessages(finalMessages);
    setIsLoading(false);
    
    readAloud(aiResponse);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (eventTitle.trim() && eventTime) {
      if(onAddEvent) onAddEvent({ title: eventTitle.trim(), time: eventTime });
      setEventTitle('');
      setEventTime('');
      // Send silent system notice to chat so user sees AI knows
      setMessages(prev => [...prev, { role: 'ai', content: `I've noted your event: "${eventTitle.trim()}". You can always ask me how the weather might affect it!` }]);
    }
  };

  return (
    <>
      <button 
        className={`chatbot-fab ${isOpen ? 'hidden' : ''}`} 
        onClick={() => setIsOpen(true)}
        title="AI Assistant & Planner"
      >
        <FaRobot size={24} />
        {events && events.length > 0 && <span className="chatbot-fab-badge">{events.length}</span>}
      </button>

      <div className={`chatbot-window glass-card ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <div className="chatbot-title">
            <FaRobot className="chatbot-icon" />
            <span>AI Assistant</span>
          </div>
          <button className="chatbot-close" onClick={() => setIsOpen(false)}>
            <FaTimes />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="chatbot-tabs">
          <button 
            className={`chatbot-tab ${activeTab === 'chat' ? 'active' : ''}`} 
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button 
            className={`chatbot-tab ${activeTab === 'schedule' ? 'active' : ''}`} 
            onClick={() => setActiveTab('schedule')}
          >
            <FaCalendarAlt size={12} style={{marginRight: '6px'}} />
            My Schedule {events?.length > 0 && `(${events.length})`}
          </button>
        </div>

        {/* CHAT TAB CONTENT */}
        {activeTab === 'chat' && (
          <>
            <div className="chatbot-messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`chat-bubble-container ${msg.role === 'user' ? 'user' : 'ai'}`}>
                  <div className={`chat-bubble ${msg.role}`}>
                    {msg.content}
                    {msg.role === 'ai' && (
                      <button className="chat-read-btn" onClick={() => readAloud(msg.content)}>
                        <FaVolumeUp size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="chat-bubble-container ai">
                  <div className="chat-bubble ai typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="chatbot-input-area" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
              <button type="button" className={`chat-mic-btn ${isListening ? 'listening' : ''}`} onClick={toggleListen}>
                {isListening ? <FaStopCircle /> : <FaMicrophone />}
              </button>
              <input 
                type="text" 
                placeholder="Is it a good idea to go for a picnic today?..." 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isLoading || isListening}
              />
              <button type="submit" className="chat-send-btn" disabled={isLoading || !inputText.trim() || isListening}>
                <FaPaperPlane />
              </button>
            </form>
          </>
        )}

        {/* SCHEDULE TAB CONTENT */}
        {activeTab === 'schedule' && (
          <div className="schedule-panel">
            <form className="schedule-form" onSubmit={handleAddSubmit}>
              <input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                required
                className="schedule-input-time"
              />
              <input
                type="text"
                placeholder="Add Event..."
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                required
                maxLength={30}
                className="schedule-input-title"
              />
              <button type="submit" className="schedule-btn-add" title="Add Plan">
                <FaCalendarPlus />
              </button>
            </form>

            <ul className="schedule-list">
              {!events || events.length === 0 ? (
                <li className="schedule-empty">No events yet. Add one and I'll warn you if the weather changes!</li>
              ) : (
                [...events].sort((a, b) => a.time.localeCompare(b.time)).map((evt) => (
                  <li key={evt.id} className="schedule-item">
                    <div className="schedule-item-info">
                      <span className="schedule-time">{evt.time}</span>
                      <span className="schedule-evt-title">{evt.title}</span>
                    </div>
                    <button
                      type="button"
                      className="schedule-btn-remove"
                      onClick={() => onRemoveEvent && onRemoveEvent(evt.id)}
                      title="Remove"
                    >
                      <FaTimes size={12} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}

      </div>
    </>
  );
};

export default WeatherChatbot;
