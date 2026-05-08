import { useState, useEffect } from 'react';
import useISS from './hooks/useISS';
import useNews from './hooks/useNews';
import ISSPanel from './components/ISSPanel';
import NewsPanel from './components/NewsPanel';
import Chatbot from './components/Chatbot';
import './index.css';

const TABS = [
  { id: 'iss', label: '🛸 ISS Tracker' },
  { id: 'news', label: '📰 News' },
];

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  return [theme, toggle];
}

// Toast system
function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.type === 'success' ? '✅' : '❌'} {t.message}
          <button onClick={() => removeToast(t.id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14 }}>✕</button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('iss');
  const [theme, toggleTheme] = useTheme();
  const [toasts, setToasts] = useState([]);

  const iss = useISS();
  const news = useNews();

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  // Dashboard context for AI chatbot
  const dashboardContext = `
ISS LIVE DATA:
- Latitude: ${iss.position?.lat?.toFixed(4) || 'N/A'}°
- Longitude: ${iss.position?.lon?.toFixed(4) || 'N/A'}°
- Current Speed: ${iss.speed ? iss.speed.toLocaleString() + ' km/h' : '~27,600 km/h'}
- Current Location: ${iss.location || 'Unknown'}
- Positions Tracked: ${iss.trajectory.length}
- Last Updated: ${iss.lastUpdate?.toLocaleTimeString() || 'N/A'}

PEOPLE IN SPACE:
- Total: ${iss.people?.number || 'N/A'} people
- Names: ${iss.people?.people?.map(p => `${p.name} (${p.craft})`).join(', ') || 'N/A'}

NEWS ARTICLES:
${Object.entries(news.articlesByCategory).map(([cat, articles]) =>
  articles.slice(0, 3).map(a => `[${cat.toUpperCase()}] ${a.title} — ${a.source_id || 'Unknown source'}`).join('\n')
).join('\n')}

Total news articles loaded: ${Object.values(news.articlesByCategory).reduce((sum, arr) => sum + arr.length, 0)}
Categories: ${news.CATEGORIES.map(c => c.label).join(', ')}
  `.trim();

  return (
    <div className="app-layout">
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <div className="header-logo-icon">🛸</div>
          <span className="header-logo-text">ISS Dashboard</span>
        </div>

        <nav className="nav-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              id={`nav-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          {iss.position && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span className="live-dot" />
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {iss.position.lat.toFixed(2)}°, {iss.position.lon.toFixed(2)}°
              </span>
            </div>
          )}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            id="theme-toggle"
            title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="main-content">
        {/* Mobile Tab Switcher */}
        <div className="cat-tabs" style={{ marginBottom: 16, display: 'none' }} id="mobile-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`cat-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="animate-in">
          {activeTab === 'iss' && <ISSPanel iss={iss} addToast={addToast} />}
          {activeTab === 'news' && <NewsPanel news={news} addToast={addToast} />}
        </div>
      </main>

      {/* Chatbot */}
      <Chatbot dashboardContext={dashboardContext} />

      {/* Toasts */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
