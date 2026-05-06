import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { recommendationService, requestService } from '../services/api';
import { Heart, X, MessageCircle, Loader, Sparkles } from 'lucide-react';

interface Match {
  id: number;
  name: string;
  age: number;
  bio?: string;
  profilePicture?: string;
  interests?: string[];
  musicGenre?: string;
  favoriteFood?: string;
  lookingFor?: string;
  score: number;
}

export function RecommendationsPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchRecommendations();
  }, [isAuthenticated, navigate]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await recommendationService.getRecommendations();
      setMatches(response.data);
    } catch {
      setError('Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  const currentMatch = matches[currentIndex];

  const handleLike = async () => {
    try {
      await requestService.sendRequest(currentMatch.id);
      nextMatch();
    } catch {
      setError('Failed to send request');
    }
  };

  const handleDismiss = async () => {
    try {
      await recommendationService.dismiss(currentMatch.id);
      nextMatch();
    } catch {
      setError('Failed to dismiss match');
    }
  };

  const nextMatch = () => {
    if (currentIndex < matches.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setMatches([]);
    }
  };

  if (loading) {
    return (
      <div className="romantic-page flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin text-rose-500 mx-auto mb-4" size={40} />
          <p className="text-gray-600 font-light">Finding your perfect match...</p>
        </div>
      </div>
    );
  }

  if (!currentMatch) {
    return (
      <div className="romantic-page flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 text-pink-200 opacity-20 animate-float">
            <Heart size={100} fill="currentColor" />
          </div>
        </div>
        <div className="text-center relative z-10">
          <Sparkles size={48} className="mx-auto mb-4 text-rose-500" />
          <h2 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent mb-3">
            That's all for now!
          </h2>
          <p className="text-gray-600 mb-8 font-light max-w-md">
            You've seen all available matches. Check back later for new hearts to discover.
          </p>
          <button
            onClick={() => {
              setCurrentIndex(0);
              fetchRecommendations();
            }}
            className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 transform hover:shadow-romantic inline-flex items-center gap-2"
          >
            <Heart size={20} />
            Refresh & Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="romantic-page p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 text-pink-200 opacity-15 animate-float">
        <Heart size={80} fill="currentColor" />
      </div>
      <div className="absolute bottom-10 right-10 text-rose-200 opacity-10 animate-float" style={{ animationDelay: '1.5s' }}>
        <Sparkles size={100} />
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent mb-2">
            Discover Love
          </h1>
          <div className="text-gray-600 font-light">
            <span className="text-lg font-semibold text-rose-500">{currentIndex + 1}</span>
            <span className="text-gray-400"> of </span>
            <span className="text-lg font-semibold text-rose-500">{matches.length}</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
            <X size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Match Card */}
        <div className="glass rounded-3xl overflow-hidden shadow-elegant hover-lift transition-all duration-500 max-w-sm mx-auto mb-8">
          {/* Animation */}
          <div className="relative h-96 flex items-center justify-center bg-gradient-to-br from-rose-100 to-pink-100">
            <div className="heart-join" aria-label="Animated joining hearts" role="img">
              <div className="heart heart-left" />
              <div className="heart heart-right" />
            </div>
            {/* Match Score Badge */}
            <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-romantic flex items-center gap-2">
              <Heart size={18} className="text-rose-500" fill="currentColor" />
              <span className="font-bold text-rose-600">{Math.round(currentMatch.score)}%</span>
            </div>
          </div>

          {/* Info */}
          <div className="p-8">
            {/* Name & Age */}
            <h2 className="text-3xl font-bold text-gray-800 mb-1">
              {currentMatch.name}, <span className="text-rose-500">{currentMatch.age}</span>
            </h2>

            {/* Bio */}
            {currentMatch.bio && (
              <p className="text-gray-600 mt-4 mb-6 font-light leading-relaxed italic">
                "{currentMatch.bio}"
              </p>
            )}

            {/* Interests */}
            {currentMatch.interests && currentMatch.interests.length > 0 && (
              <div className="mb-6 pb-6 border-b border-rose-100">
                <p className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Sparkles size={16} className="text-rose-500" />
                  Their Passions
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentMatch.interests.map((interest) => (
                    <span
                      key={interest}
                      className="bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 px-4 py-2 rounded-full text-sm font-medium hover:from-rose-200 hover:to-pink-200 transition-all"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 gap-3">
              {currentMatch.musicGenre && (
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-4 border border-rose-100">
                  <p className="text-xs text-rose-600 font-semibold uppercase tracking-wider mb-1">Vibe</p>
                  <p className="font-semibold text-gray-800">🎵 {currentMatch.musicGenre}</p>
                </div>
              )}
              {currentMatch.favoriteFood && (
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-4 border border-rose-100">
                  <p className="text-xs text-rose-600 font-semibold uppercase tracking-wider mb-1">Cuisine</p>
                  <p className="font-semibold text-gray-800">🍽️ {currentMatch.favoriteFood}</p>
                </div>
              )}
              {currentMatch.lookingFor && (
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-4 border border-rose-100">
                  <p className="text-xs text-rose-600 font-semibold uppercase tracking-wider mb-1">Seeking</p>
                  <p className="font-semibold text-gray-800 capitalize">💭 {currentMatch.lookingFor}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4 max-w-sm mx-auto">
          <button
            onClick={handleDismiss}
            className="flex-1 h-16 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg transform hover:-translate-y-1"
            title="Pass"
          >
            <X size={28} />
          </button>

          <button
            onClick={handleLike}
            className="flex-1 h-16 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2 shadow-romantic transform hover:-translate-y-1 hover:shadow-lg scale-110"
            title="Like"
          >
            <Heart size={28} fill="currentColor" />
          </button>

          <button
            onClick={() => navigate('/requests')}
            className="flex-1 h-16 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg transform hover:-translate-y-1"
            title="View Requests"
          >
            <MessageCircle size={28} />
          </button>
        </div>
      </div>
    </div>
  );
}
