import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const fullText = 'Craving something delicious? Order now and get it delivered hot and fresh!';
  
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setDisplayText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 50);

    const cursorTimer = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => {
      clearInterval(timer);
      clearInterval(cursorTimer);
    };
  }, []);

  const scrollToForm = () => {
    navigate('/orders');
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Order Food, Delivered Fast 🚀
          </h1>
          <p className="hero-subtitle">
            {displayText}
            <span className={`cursor ${showCursor ? 'visible' : ''}`}>|</span>
          </p>
          <button className="hero-cta" onClick={scrollToForm}>
            Place Your Order
            <span className="cta-arrow">→</span>
          </button>
        </div>
        <div className="hero-illustration">
          <div className="floating-emoji">🍕</div>
          <div className="floating-emoji delay-1">🍔</div>
          <div className="floating-emoji delay-2">🍣</div>
          <div className="floating-emoji delay-3">🥗</div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose FoodExpress?</h2>
          <div className="features-grid">
            <div className="feature-card fade-in">
              <div className="feature-icon">⚡</div>
              <h3>Fast Delivery</h3>
              <p>Get your food delivered in 30 minutes or less, guaranteed fresh and hot.</p>
            </div>
            <div className="feature-card fade-in delay-1">
              <div className="feature-icon">🏪</div>
              <h3>50+ Restaurants</h3>
              <p>Choose from a wide variety of cuisines from the best local restaurants.</p>
            </div>
            <div className="feature-card fade-in delay-2">
              <div className="feature-icon">📍</div>
              <h3>Live Tracking</h3>
              <p>Track your order in real-time from the restaurant to your doorstep.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
