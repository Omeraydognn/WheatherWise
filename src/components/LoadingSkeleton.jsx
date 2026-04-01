import './LoadingSkeleton.css';

const LoadingSkeleton = () => {
  return (
    <div className="loading-container animate-fadeIn" id="loading-skeleton">
      {/* Hero skeleton */}
      <div className="loading-hero">
        <div className="skeleton loading-temp" />
        <div className="skeleton loading-condition" />
        <div className="skeleton loading-desc" />
        <div className="skeleton loading-advice" />
        <div className="skeleton loading-location" />
      </div>

      {/* Cards skeleton */}
      <div className="loading-cards">
        <div className="glass-card-static loading-card">
          <div className="skeleton loading-card-title" />
          <div className="skeleton loading-card-value" />
          <div className="skeleton loading-card-chart" />
        </div>
        <div className="glass-card-static loading-card">
          <div className="skeleton loading-card-title" />
          <div className="skeleton loading-card-value" />
          <div className="skeleton loading-card-chart" />
        </div>
      </div>

      {/* Weekly skeleton */}
      <div className="glass-card-static loading-weekly">
        <div className="skeleton loading-card-title" />
        <div className="loading-weekly-days">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div className="loading-weekly-day" key={i}>
              <div className="skeleton loading-day-name" />
              <div className="skeleton loading-day-icon" />
              <div className="skeleton loading-day-temp" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;
