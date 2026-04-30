import { useState, useEffect } from 'react';
import './ApiStatus.css';

function ApiStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const checkApi = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health', {
          method: 'GET',
          signal: AbortSignal.timeout(3000)
        });
        setIsOnline(response.ok);
      } catch {
        setIsOnline(false);
      }
    };

    checkApi();
    const interval = setInterval(checkApi, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="api-status">
      <div className={`api-status-dot ${isOnline ? 'online' : 'offline'}`}></div>
      <span>{isOnline ? 'API Connected' : 'API Offline'}</span>
    </div>
  );
}

export default ApiStatus;
