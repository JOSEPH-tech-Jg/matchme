import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { requestService, getErrorMessage } from '../services/api';
import { Check, X, Loader, Heart, Sparkles, ArrowLeft } from 'lucide-react';

interface ConnectionRequest {
  id: number;
  sender: {
    id: number;
    name: string;
    email: string;
  };
  status: string;
}

export function RequestsPage() {
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchRequests();
  }, [isAuthenticated, navigate]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await requestService.getRequests();
      setRequests(response.data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load requests'));
    } finally {
      setLoading(false);
    }
  };

  // Fixed: Removed undefined axios/API_BASE and used requestService
  const handleAccept = async (requestId: number) => {
    try {
      setLoading(true);
      await requestService.acceptRequest(requestId);
      // Requirement: Once accepted, they move from requests to connections
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      // Optional: Navigate to messages after connecting
      // navigate('/messages'); 
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to accept request'));
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    try {
      setLoading(true);
      await requestService.rejectRequest(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to reject request'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin text-rose-500 mx-auto mb-4" size={40} />
          <p className="text-gray-600 font-light">Loading your admirals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-10 right-10 text-pink-200 opacity-15 animate-pulse">
        <Sparkles size={100} />
      </div>
      <div className="absolute bottom-20 left-10 text-rose-200 opacity-10">
        <Heart size={120} fill="currentColor" />
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent flex items-center gap-3">
              <Heart className="text-rose-500" size={36} fill="currentColor" />
              Your Hearts
            </h1>
            <p className="text-gray-600 font-light mt-2">See who's interested in you</p>
          </div>
          <button
            onClick={() => navigate('/recommendations')}
            className="bg-white border-2 border-rose-200 hover:border-rose-400 text-rose-600 font-semibold py-3 px-4 rounded-xl transition-all flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
            <X size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {requests.length === 0 ? (
          <div className="text-center py-16 bg-white/60 backdrop-blur-md rounded-3xl shadow-xl border border-rose-100">
            <Heart size={64} className="text-rose-300 mx-auto mb-6 opacity-50" fill="currentColor" />
            <h2 className="text-3xl font-bold text-gray-800 mb-3">No hearts yet</h2>
            <p className="text-gray-600 font-light mb-8 max-w-md mx-auto">
              Don't worry! Keep spreading love and your admirers will come.
            </p>
            <button
              onClick={() => navigate('/recommendations')}
              className="bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold py-3 px-8 rounded-xl transition-all"
            >
              Keep Discovering
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-rose-50 hover:shadow-xl transition-all"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                      {request.sender.name}
                      <Heart size={20} className="text-rose-500" fill="currentColor" />
                    </h3>
                    <p className="text-gray-600 font-light mt-1">{request.sender.email}</p>
                    <div className="mt-3">
                      <span className="px-3 py-1 bg-rose-50 text-rose-700 text-xs font-semibold rounded-full">
                        💌 PENDING REQUEST
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(request.id)}
                      className="bg-white border-2 border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 p-3 rounded-xl transition-all"
                      title="Decline"
                    >
                      <X size={24} />
                    </button>
                    <button
                      onClick={() => handleAccept(request.id)}
                      className="bg-gradient-to-r from-rose-500 to-pink-500 text-white p-3 rounded-xl shadow-lg shadow-rose-200 hover:scale-105 transition-all"
                      title="Accept"
                    >
                      <Check size={24} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
