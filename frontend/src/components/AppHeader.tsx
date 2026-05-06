import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Home, MessageCircle, User, LogOut } from 'lucide-react';

export function AppHeader() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200 ${
      isActive
        ? 'bg-rose-500/20 text-rose-700 shadow-romantic'
        : 'text-gray-600 hover:text-rose-600 hover:bg-white/40'
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-30 backdrop-blur-md bg-white/30 border-b border-white/40 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-2">
          <Heart size={24} className="text-rose-500" />
          <span className="text-lg font-bold tracking-tight text-rose-600">MatchMe</span>
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/recommendations" className={linkClasses}>
            <Home size={16} />
            Discover
          </NavLink>
          <NavLink to="/requests" className={linkClasses}>
            <MessageCircle size={16} />
            Requests
          </NavLink>
          <NavLink to="/profile" className={linkClasses}>
            <User size={16} />
            Profile
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-sm font-medium text-gray-600">Hi, {user?.name ?? 'Traveler'}</span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-rose-600 shadow-sm transition-all duration-200 hover:bg-white"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
