import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService, getErrorMessage } from '../services/api';
import { Mail, Lock, AlertCircle, Heart } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(email, password);
      const { token, user } = response.data;
      login(token, user);
      navigate('/recommendations');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="romantic-page flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-10 right-10 text-pink-200 opacity-30 animate-float">
        <Heart size={60} fill="currentColor" />
      </div>
      <div className="absolute bottom-20 left-10 text-rose-200 opacity-20 animate-float" style={{ animationDelay: '1s' }}>
        <Heart size={80} fill="currentColor" />
      </div>

      <div className="w-full max-w-md">
        {/* Header with Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart size={32} className="text-rose-500 animate-heartbeat" fill="currentColor" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">
              MatchMe
            </h1>
          </div>
          <p className="text-gray-600 text-lg font-light">Find Your Perfect Story</p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-3xl p-8 shadow-elegant">
          <p className="text-center text-gray-600 mb-8 font-light">Welcome back, love</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
              <AlertCircle size={20} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-800 font-semibold mb-2 text-sm">Email</label>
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
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:shadow-romantic disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Heart size={20} />
              {loading ? 'Connecting hearts...' : 'Login to Your Story'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-600 text-sm">
              New to MatchMe?{' '}
              <Link to="/register" className="font-semibold text-rose-500 hover:text-rose-600 transition-colors">
                Create your story
              </Link>
            </p>
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-gray-500 text-xs mt-6 font-light">
          Your journey to finding love starts here
        </p>
      </div>
    </div>
  );
}
