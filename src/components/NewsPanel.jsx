import { useState, useEffect } from 'react';
import { NewsDistributionChart } from './Charts';

const PLACEHOLDER_IMGS = ['🌍','💻','🔬','❤️','⚽','🗞️','📡','🌐','🔭','📰'];

function NewsCard({ article }) {
  const [imgError, setImgError] = useState(false);

  const formatDate = (str) => {
    if (!str) return '';
    try { return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return str; }
  };

  return (
    <div className="news-card animate-in">
      {article.image_url && !imgError ? (
        <img
          src={article.image_url}
          alt={article.title}
          className="news-image"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <div className="news-image-placeholder">
          {PLACEHOLDER_IMGS[Math.floor(Math.random() * PLACEHOLDER_IMGS.length)]}
        </div>
      )}
      <div className="news-content">
        <div className="news-meta">
          <span className="news-source">{article.source_id || 'Unknown'}</span>
          <span className="news-date">📅 {formatDate(article.pubDate)}</span>
          {article.creator?.[0] && (
            <span className="news-author">✍️ {article.creator[0]}</span>
          )}
        </div>
        <div className="news-title">{article.title}</div>
        <div className="news-desc">{article.description || article.content || 'No description available.'}</div>
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
          style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
        >
          Read More →
        </a>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="news-card">
      <div className="skeleton" style={{ width: '100%', height: 180 }} />
      <div className="news-content" style={{ gap: 8, display: 'flex', flexDirection: 'column' }}>
        <div className="skeleton" style={{ width: '60%', height: 12, borderRadius: 4 }} />
        <div className="skeleton" style={{ width: '90%', height: 16, borderRadius: 4 }} />
        <div className="skeleton" style={{ width: '80%', height: 16, borderRadius: 4 }} />
        <div className="skeleton" style={{ width: '100%', height: 40, borderRadius: 4 }} />
      </div>
    </div>
  );
}

export default function NewsPanel({ news }) {
  const { articlesByCategory, loading, errors, fetchCategory, fetchAll, CATEGORIES } = news;
  const [activeCategory, setActiveCategory] = useState('technology');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [chartCategory, setChartCategory] = useState(null);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const currentArticles = articlesByCategory[activeCategory] || [];
  const isLoading = loading[activeCategory];
  const currentError = errors[activeCategory];

  const filtered = currentArticles
    .filter(a =>
      !search ||
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.description?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.pubDate) - new Date(a.pubDate);
      if (sortBy === 'source') return (a.source_id || '').localeCompare(b.source_id || '');
      return 0;
    });

  const counts = {};
  CATEGORIES.forEach(c => { counts[c.id] = (articlesByCategory[c.id] || []).length; });
  const totalArticles = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title"><div className="card-title-icon">📊</div>News Distribution</div>
            <span className="badge badge-accent">{totalArticles} total</span>
          </div>
          <NewsDistributionChart
            counts={counts}
            categories={CATEGORIES}
            onSliceClick={id => { setActiveCategory(id); setChartCategory(id); }}
          />
          {chartCategory && (
            <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--accent)' }}>
              Filtered to {CATEGORIES.find(c => c.id === chartCategory)?.label} — 
              <button onClick={() => setChartCategory(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginLeft: 4 }}>✕ clear</button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><div className="card-title-icon">📰</div>Category Stats</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CATEGORIES.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: `${Math.max(4, ((counts[c.id] || 0) / 10) * 80)}px`,
                    height: 6,
                    background: 'var(--gradient)',
                    borderRadius: 3,
                    transition: 'width 0.5s ease',
                  }} />
                  <span className="badge badge-accent">{counts[c.id] || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="controls-row" style={{ marginBottom: 0 }}>
          <div className="search-bar" style={{ flex: 1 }}>
            🔍
            <input
              id="news-search"
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>}
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} id="news-sort">
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
          <button
            className={`btn ${isLoading ? 'spinning' : ''}`}
            onClick={() => fetchCategory(activeCategory, true)}
            id="news-refresh-btn"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="cat-tabs">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            className={`cat-tab ${activeCategory === c.id ? 'active' : ''}`}
            onClick={() => { setActiveCategory(c.id); fetchCategory(c.id); }}
            id={`cat-tab-${c.id}`}
          >
            {c.label}
            <span style={{ marginLeft: 4, opacity: 0.7 }}>({counts[c.id] || 0})</span>
          </button>
        ))}
      </div>

      {/* Articles */}
      {currentError ? (
        <div className="error-box">
          ⚠️ {currentError}
          <button className="btn btn-sm" onClick={() => fetchCategory(activeCategory, true)} style={{ marginLeft: 'auto' }}>Retry</button>
        </div>
      ) : isLoading ? (
        <div className="news-grid">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="loading-center">
          <div style={{ fontSize: 40 }}>🔍</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No articles found. Try a different search.</div>
        </div>
      ) : (
        <div className="news-grid">
          {filtered.map((a, i) => <NewsCard key={i} article={a} />)}
        </div>
      )}
    </div>
  );
}
