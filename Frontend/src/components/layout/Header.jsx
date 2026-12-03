import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import '../../assets/css/components/Header.css';

function Header() {
  const location = useLocation();

  const { isAuthenticated, logout } = useAuth();

  const isShowtimesPage = location.pathname === '/Showtimes';
  const isMovieDetailsPage = location.pathname.startsWith('/movies/');

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="brand">
          <span className="brand-icon">📽️</span>
          <h1>
            Movie<span>App</span>
          </h1>
        </div>

        <nav className="main-nav">
          {isShowtimesPage || isMovieDetailsPage ? (
            <Link to="/">All Movies</Link>
          ) : (
            <Link to="/Showtimes">View Times and Book</Link>
          )}

          {isAuthenticated ? (
            <>
              <Link to="/profile">My Account</Link>
              <button
                type="button"
                className="header-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
