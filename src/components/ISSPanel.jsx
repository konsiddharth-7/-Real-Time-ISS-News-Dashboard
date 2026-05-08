import ISSMap from './ISSMap';
import { SpeedChart } from './Charts';

export default function ISSPanel({ iss }) {
  const { position, trajectory, speed, speeds, people, loading, error, lastUpdate, location, refresh } = iss;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Stats Row */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon">🛸</div>
            ISS Live Tracking
            <span className="live-dot" style={{ marginLeft: 6 }} />
            <span className="badge badge-green" style={{ marginLeft: 4 }}>LIVE</span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {lastUpdate && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Updated {lastUpdate.toLocaleTimeString()}
              </span>
            )}
            <button
              className={`btn btn-sm ${loading ? 'spinning' : ''}`}
              onClick={refresh}
              id="iss-refresh-btn"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="error-box" style={{ marginBottom: 12 }}>
            ⚠️ {error}
            <button className="btn btn-sm" onClick={refresh} style={{ marginLeft: 'auto' }}>Retry</button>
          </div>
        )}

        <div className="stat-grid">
          <div className="stat-item">
            <div className="stat-label">Latitude</div>
            <div className="stat-value" style={{ fontSize: 18 }}>
              {loading ? '—' : position?.lat.toFixed(4) + '°'}
            </div>
            <div className="stat-unit">degrees</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Longitude</div>
            <div className="stat-value" style={{ fontSize: 18 }}>
              {loading ? '—' : position?.lon.toFixed(4) + '°'}
            </div>
            <div className="stat-unit">degrees</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Speed</div>
            <div className="stat-value">{speed ? speed.toLocaleString() : '27,600'}</div>
            <div className="stat-unit">km/h</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Positions Tracked</div>
            <div className="stat-value">{trajectory.length}</div>
            <div className="stat-unit">/ 15 max</div>
          </div>
          <div className="stat-item" style={{ gridColumn: 'span 2' }}>
            <div className="stat-label">Current Location</div>
            <div className="stat-value" style={{ fontSize: 15, fontFamily: 'Inter', lineHeight: 1.3 }}>
              {loading ? <span className="skeleton" style={{ width: 160, height: 18, display: 'block' }} /> : location}
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px 0', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div className="card-title">
            <div className="card-title-icon">🗺️</div>
            Live Map
          </div>
          <span className="badge badge-accent">{trajectory.length} positions</span>
        </div>
        {loading && !position ? (
          <div className="loading-center" style={{ height: 420 }}>
            <div className="spinner" />
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Fetching ISS position...</span>
          </div>
        ) : (
          <ISSMap position={position} trajectory={trajectory} />
        )}
      </div>

      {/* Speed Chart */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><div className="card-title-icon">📈</div>Speed History</div>
          <span className="badge badge-accent">Last {speeds.length} readings</span>
        </div>
        {speeds.length < 2 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 13 }}>
            Collecting speed data... please wait
          </div>
        ) : (
          <SpeedChart speeds={speeds} />
        )}
      </div>

      {/* People in Space */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><div className="card-title-icon">👨‍🚀</div>People in Space</div>
          {people && <span className="badge badge-green">{people.number} aboard</span>}
        </div>
        {!people ? (
          <div style={{ display: 'flex', gap: 8 }}>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton" style={{ width: 100, height: 28, borderRadius: 20 }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="people-count">{people.number}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>humans currently in space</div>
            <div className="astronaut-list">
              {people.people?.map((p, i) => (
                <div key={i} className="astronaut-tag">
                  👨‍🚀 {p.name}
                  <span className="badge badge-accent" style={{ fontSize: 10 }}>{p.craft}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
