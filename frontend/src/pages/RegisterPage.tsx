import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService, getErrorMessage } from '../services/api';
import { User, Mail, Lock, AlertCircle, Heart, Sparkles } from 'lucide-react';

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.register(email, password, name, username);
      const { token, user } = response.data;
      login(token, user);
      navigate('/profile');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="romantic-page flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 text-pink-200 opacity-25 animate-float" style={{ animationDelay: '0.5s' }}>
        <Sparkles size={70} />
      </div>
      <div className="absolute bottom-10 right-10 text-rose-200 opacity-20 animate-float" style={{ animationDelay: '1.5s' }}>
        <Heart size={90} fill="currentColor" />
      </div>

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles size={32} className="text-rose-500 animate-float" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">
              Join Us
            </h1>
          </div>
          <p className="text-gray-600 text-lg font-light">Begin your love story today</p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-3xl p-8 shadow-elegant">
          <p className="text-center text-gray-600 mb-8 font-light text-sm">Create your perfect profile</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
              <AlertCircle size={20} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-sm">Full Name</label>
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border-2 border-transparent hover:border-rose-300 transition-all duration-300 focus-within:border-rose-500 focus-within:shadow-romantic">
                <User size={20} className="text-rose-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-sm">Username</label>
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border-2 border-transparent hover:border-rose-300 transition-all duration-300 focus-within:border-rose-500 focus-within:shadow-romantic">
                <User size={20} className="text-rose-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400"
                  placeholder="johndoe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-sm">Email Address</label>
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border-2 border-transparent hover:border-rose-300 transition-all duration-300 focus-within:border-rose-500 focus-within:shadow-romantic">
                <Mail size={20} className="text-rose-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-sm">Password</label>
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border-2 border-transparent hover:border-rose-300 transition-all duration-300 focus-within:border-rose-500 focus-within:shadow-romantic">
                <Lock size={20} className="text-rose-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400"
                  placeholder="••••••••"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 font-light">Password must be at least 6 characters</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:shadow-romantic disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Heart size={20} />
              {loading ? 'Creating your story...' : 'Start Your Journey'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-600 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-rose-500 hover:text-rose-600 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-6 font-light">
          Your next great love story is waiting
        </p>
      </div>
    </div>
  );
}
