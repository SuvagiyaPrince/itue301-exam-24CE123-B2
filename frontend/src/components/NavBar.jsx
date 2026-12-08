import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          SwiftParcel
        </Link>

        <nav className="navbar-links">
          <Link to="/" className="nav-link">
            Login
          </Link>
          <Link to="/book" className="nav-link">
            Book Parcel
          </Link>
          <Link to="/my-parcels" className="nav-link">
            My Parcels
          </Link>
          <Link to="/agent" className="nav-link">
            Agent Panel
          </Link>
        </nav>

        <div className="navbar-auth">
          {token ? (
            <>
              <span className="user-chip">
                {customer?.name || 'User'} ({role})
              </span>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="guest-chip">Not signed in</span>
          )}
        </div>
      </div>
    </header>
  );
}
