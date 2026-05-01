import { Link } from 'react-router-dom';
import { FaMoon, FaSun } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import NotificationBell from '../common/NotificationBell';
import './Navbar.css';

// Sticky top navigation with role-aware quick links.
const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">Recipe Nest</Link>
        <div className="nav-links">
          <Link to="/recipes">Recipes</Link>
          {user && <Link to="/bookmarks">Bookmarks</Link>}
          {user?.role === 'chef' && <Link to="/chef/dashboard">ChefPortal</Link>}
          {user?.role === 'chef' && <Link to="/add-recipe">Add Recipe</Link>}
          {user?.role === 'admin' && <Link to="/admin/dashboard">Admin</Link>}
          {user && <Link to="/membership-request">Membership</Link>}
          <Link to="/leaderboard">Leaderboard</Link>
        </div>
        <div className="user-actions">
          {user && <NotificationBell />}
          <button className="icon-btn" onClick={toggleDarkMode} aria-label="Toggle dark mode">
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
          {user ? (
            <>
              <Link to="/profile" className="profile-link">{user.name}</Link>
              <button className="btn btn-ghost" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
