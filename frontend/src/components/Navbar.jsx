import { BookOpen, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <BookOpen size={18} strokeWidth={2} />
          <span>Course Enrollment</span>
        </div>
        {user && (
          <div className="nav-user">
            <span style={{ fontWeight: 500 }}>{user.name}</span>
            <span className="badge badge-info">{user.role}</span>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
