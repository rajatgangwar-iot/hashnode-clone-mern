import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span>#</span> Hashnode
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">Feed</Link>
          <Link to="/tags" className="nav-link">Tags</Link>

          {user ? (
            <>
              <Link to="/editor/new" className="btn btn-primary">Write Post</Link>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/settings" className="nav-link">Settings</Link>
              <Link to={`/profile/${user._id}`} className="nav-link" style={{ fontWeight: 700 }}>
                {user.name}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Log in</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
