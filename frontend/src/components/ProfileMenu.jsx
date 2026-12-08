import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfileMenu() {
  const { customer, token, role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!token) {
    return (
      <button type="button" className="btn btn-lime btn-sm" onClick={() => navigate('/')}>
        Sign In
      </button>
    );
  }

  const initials = (customer?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  return (
    <div className="profile-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="profile-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open profile menu"
      >
        <span className="profile-avatar">{initials}</span>
        <span className="profile-meta">
          <span className="profile-name">{customer?.name || 'User'}</span>
          <span className="profile-role">{role || 'customer'}</span>
        </span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="dropdown-panel" role="menu">
          <div className="dropdown-header">
            <strong>{customer?.name || 'SwiftParcel User'}</strong>
            <span>{customer?.email || ''}</span>
          </div>

          {role === 'agent' ? (
            <button
              type="button"
              className="dropdown-item"
              onClick={() => {
                setOpen(false);
                navigate('/agent');
              }}
            >
              Agent Operations
            </button>
          ) : (
            <>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate('/dashboard');
                }}
              >
                Customer Dashboard
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate('/my-parcels');
                }}
              >
                My Parcels
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate('/book');
                }}
              >
                Book Parcel
              </button>
            </>
          )}

          <button type="button" className="dropdown-item danger" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
