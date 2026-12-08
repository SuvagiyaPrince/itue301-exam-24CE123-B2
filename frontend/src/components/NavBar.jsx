import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileMenu from './ProfileMenu';

export default function NavBar({ onMenuToggle }) {
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const { role, token } = useAuth();
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!token) return;
    if (role === 'agent') {
      navigate('/agent');
    } else {
      const trimmed = query.trim();
      navigate(trimmed ? `/my-parcels?q=${encodeURIComponent(trimmed)}` : '/my-parcels');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" x2="21" y1="6" y2="6" />
            <line x1="3" x2="21" y1="12" y2="12" />
            <line x1="3" x2="21" y1="18" y2="18" />
          </svg>
        </button>

        <form className="topbar-search" onSubmit={handleSearchSubmit}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Quick track by ID or destination..."
            aria-label="Quick track by ID or destination"
          />
        </form>
      </div>

      <div className="topbar-right">
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="notif-dot" aria-hidden="true" />
          </button>

          {notifOpen && (
            <div className="dropdown-panel" style={{ width: '270px' }}>
              <div className="dropdown-header">
                <strong>Notifications</strong>
                <span>Event-driven parcel updates</span>
              </div>
              <div style={{ padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Real-time booking &amp; dispatch alerts are active via SwiftParcel EventEmitter.
              </div>
            </div>
          )}
        </div>

        <ProfileMenu />
      </div>
    </header>
  );
}
