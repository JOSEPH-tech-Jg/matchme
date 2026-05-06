import  { useEffect, useState } from 'react';
import axios from 'axios';
import UserCard from '../components/UserCard';

const API_BASE = 'http://localhost:5000/api';

interface HydratedUser {
  id: number;
  name: string;
  profilePicture: string;
  bio?: string;
  interests?: string[];
  age?: number;
}

const Discovery = () => {
  const [users, setUsers] = useState<HydratedUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      // 1. Fetch IDs (Max 10)
      const { data: ids } = await axios.get<number[]>(`${API_BASE}/recommendations`);

      // 2. Hydrate: Fetch /users/{id}, /users/{id}/profile, and /users/{id}/bio for each
      const hydrated = await Promise.all(ids.map(async (id) => {
        const [userBase, userProfile, userBio] = await Promise.all([
          axios.get(`${API_BASE}/users/${id}`),
          axios.get(`${API_BASE}/users/${id}/profile`),
          axios.get(`${API_BASE}/users/${id}/bio`)
        ]);
        return { ...userBase.data, ...userProfile.data, ...userBio.data };
      }));

      setUsers(hydrated);
    } catch (err) {
      console.error("Failed to load recommendations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecommendations(); }, []);

  const handleAction = async (id: number, action: 'connect' | 'dismiss') => {
    try {
      if (action === 'connect') {
        await axios.post(`${API_BASE}/connect`, { targetId: id });
      } else {
        await axios.post(`${API_BASE}/dismiss/${id}`);
      }
      // Remove the user from local state instantly
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (error) {
      console.error(`Action ${action} failed:`, error);
      alert(`Failed to ${action}`);
    }
  };

  if (loading) return <div className="flex justify-center p-10">Loading matches...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 text-rose-600">Discover Matches</h1>
      {users.length === 0 ? (
        <p className="text-gray-500">No more matches found. Try expanding your radius!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {users.map(user => (
            <UserCard 
              key={user.id} 
              user={user} 
              onConnect={() => handleAction(user.id, 'connect')}
              onDismiss={() => handleAction(user.id, 'dismiss')}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Discovery;
