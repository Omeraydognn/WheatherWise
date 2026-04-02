import { useState, useRef, useEffect } from 'react';
import { FaCalendarPlus, FaTimes, FaCalendarAlt } from 'react-icons/fa';
import './CalendarPanel.css';

const CalendarPanel = ({ events, onAddEvent, onRemoveEvent }) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() && time) {
      onAddEvent({ title: title.trim(), time });
      setTitle('');
      setTime('');
    }
  };

  return (
    <div className="calendar-wrapper" ref={panelRef}>
      {/* Floating trigger button */}
      <button
        className={`calendar-fab ${events.length > 0 ? 'has-events' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="My Schedule"
      >
        <FaCalendarAlt />
        {events.length > 0 && (
          <span className="calendar-fab-badge">{events.length}</span>
        )}
      </button>

      {/* Expandable panel */}
      {isOpen && (
        <div className="calendar-popup glass-card-strong animate-scaleIn">
          <div className="calendar-popup-header">
            <span className="calendar-popup-title">My Schedule</span>
            <button className="calendar-popup-close" onClick={() => setIsOpen(false)}>
              <FaTimes />
            </button>
          </div>

          <form className="calendar-form" onSubmit={handleSubmit}>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="calendar-input-time"
            />
            <input
              type="text"
              placeholder="Add event..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={30}
              className="calendar-input-title"
            />
            <button type="submit" className="calendar-btn-add" title="Add Event">
              <FaCalendarPlus />
            </button>
          </form>

          <ul className="calendar-list">
            {events.length === 0 ? (
              <li className="calendar-empty">No events yet. Add one to let AI monitor the weather!</li>
            ) : (
              [...events].sort((a, b) => a.time.localeCompare(b.time)).map((evt) => (
                <li key={evt.id} className="calendar-item">
                  <div className="calendar-item-info">
                    <span className="calendar-time">{evt.time}</span>
                    <span className="calendar-evt-title">{evt.title}</span>
                  </div>
                  <button
                    type="button"
                    className="calendar-btn-remove"
                    onClick={() => onRemoveEvent(evt.id)}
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
  );
};

export default CalendarPanel;
