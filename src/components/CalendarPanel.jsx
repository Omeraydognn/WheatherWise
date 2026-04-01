import { useState } from 'react';
import { FaCalendarPlus, FaTimes, FaCalendarAlt } from 'react-icons/fa';
import './CalendarPanel.css';

const CalendarPanel = ({ events, onAddEvent, onRemoveEvent }) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() && time) {
      onAddEvent({ title: title.trim(), time });
      setTitle('');
      setTime('');
    }
  };

  return (
    <div className="calendar-panel glass-card animate-fadeInUp delay-2">
      <div className="calendar-header">
        <FaCalendarAlt className="calendar-icon" />
        <span className="calendar-title">My Schedule</span>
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
          placeholder="Add event... (e.g. Hiking)" 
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
          <li className="calendar-empty">No events yet. Add one to let AI monitor the weather for it!</li>
        ) : (
          [...events].sort((a,b) => a.time.localeCompare(b.time)).map((evt) => (
            <li key={evt.id} className="calendar-item">
              <div className="calendar-item-info">
                <span className="calendar-time">{evt.time}</span>
                <span className="calendar-evt-title">{evt.title}</span>
              </div>
              <button 
                type="button" 
                className="calendar-btn-remove" 
                onClick={() => onRemoveEvent(evt.id)} 
                title="Remove Event"
              >
                <FaTimes size={12} />
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default CalendarPanel;
