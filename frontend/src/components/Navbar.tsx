import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-auto bg-white/80 backdrop-blur-md border-t md:border-b border-rose-100 z-50">
      <div className="max-w-4xl mx-auto px-6 py-3 flex justify-between items-center">
        <Link to="/discovery" className="flex flex-col md:flex-row items-center gap-1 text-rose-500 font-bold">
          <Heart size={24} />
          <span className="text-[10px] md:text-sm uppercase tracking-tighter">MatchMe</span>
        </Link>
        
        <div className="flex gap-8 md:gap-10 items-center">
          <Link to="/discovery" className="text-gray-400 hover:text-rose-500 transition-colors">
            <Heart size={22} />
          </Link>
          <Link to="/messages" className="text-gray-400 hover:text-rose-500 transition-colors">
            <MessageCircle size={22} />
          </Link>
          <Link to="/profile" className="text-gray-400 hover:text-rose-500 transition-colors">
            <User size={22} />
          </Link>
          <button onClick={handleLogout} className="text-gray-400 hover:text-rose-800 transition-colors">
            <LogOut size={22} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
