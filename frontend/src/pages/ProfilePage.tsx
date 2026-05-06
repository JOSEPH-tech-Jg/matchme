import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, userService } from '../services/api';
import { Heart, MapPin, AlertCircle, CheckCircle, Sparkles, Music, Utensils, Target } from 'lucide-react';

export function ProfilePage() {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    bio: '',
    interests: [] as string[],
    musicGenre: '',
    favoriteFood: '',
    lookingFor: '',
    lat: 0,
    lng: 0,
    maxRadius: 50,
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const interestOptions = ['Hiking', 'Gaming', 'Cooking', 'Vinyl', 'Space', 'Board Games', 'Dogs', 'Live Music', 'Yoga', 'Photography'];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData(prev => ({
            ...prev,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          }));
        },
        () => setError('Please enable location services to find matches near you.')
      );
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.interests.length < 3) {
      return setError('Please select at least 3 passions!');
    }
    
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // The fix: Calling the correctly mapped service
      await userService.updateProfile({ 
        ...formData, 
        age: Number(formData.age), // Ensure age is a number for Prisma
        isProfileComplete: true 
      });
      
      setSuccess('Your profile is ready for love!');
      // Navigate to /recommendations to match your App.tsx routes
      setTimeout(() => navigate('/recommendations'), 1500); 
    } catch (err: unknown) {
      // If this still gives 404, check backend/src/server.ts for app.put('/api/users/me')
      setError(getErrorMessage(err, 'Profile update endpoint not found (404)'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-rose-50/30 p-4 relative overflow-hidden font-sans">
      <div className="absolute top-10 right-10 text-rose-200 opacity-30 animate-pulse"><Sparkles size={60} /></div>
      <div className="absolute bottom-20 left-10 text-pink-200 opacity-20"><Heart size={80} fill="currentColor" /></div>

      <div className="max-w-3xl mx-auto py-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-600 mb-2">
            Build Your Profile{user ? `, ${user.name}` : ''}
          </h1>
          <p className="text-gray-500 italic">"The right connection starts with being yourself."</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 shadow-2xl border border-rose-100/50">
          {error && <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex items-center gap-3"><AlertCircle size={20} />{error}</div>}
          {success && <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-2xl flex items-center gap-3"><CheckCircle size={20} />{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <label className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2 uppercase tracking-wider">
                <Heart size={16} className="text-rose-500" /> Your Story
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                className="w-full bg-rose-50/50 rounded-2xl p-4 border-2 border-transparent focus:border-rose-400 outline-none transition-all h-32 text-gray-800"
                placeholder="Tell us what makes you unique..."
                required
              />
            </section>

            <section>
              <label className="text-sm font-bold text-gray-700 mb-4 block uppercase tracking-wider">Pick Your Passions (Select 3+)</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {interestOptions.map((i) => (
                  <button
                    key={i} type="button" onClick={() => toggleInterest(i)}
                    className={`p-2 rounded-xl text-xs font-bold transition-all border-2 ${
                      formData.interests.includes(i) ? 'bg-rose-500 border-rose-500 text-white shadow-lg' : 'bg-white border-rose-100 text-gray-500 hover:border-rose-300'
                    }`}
                  >{i}</button>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Age</label>
                <input type="number" name="age" value={formData.age} onChange={handleInputChange} className="w-full bg-rose-50/50 p-3 rounded-xl border-none outline-none" placeholder="25" required />
              </div>
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2"><Music size={16}/> Music Taste</label>
                <input name="musicGenre" value={formData.musicGenre} onChange={handleInputChange} className="w-full bg-rose-50/50 p-3 rounded-xl border-none outline-none" placeholder="e.g. Jazz..." required />
              </div>
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2"><Utensils size={16}/> Favorite Cuisine</label>
                <input name="favoriteFood" value={formData.favoriteFood} onChange={handleInputChange} className="w-full bg-rose-50/50 p-3 rounded-xl border-none outline-none" placeholder="e.g. Sushi..." required />
              </div>
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2"><MapPin size={16}/> Search Radius ({formData.maxRadius}km)</label>
                <input type="range" name="maxRadius" min="5" max="200" value={formData.maxRadius} onChange={handleInputChange} className="w-full accent-rose-500" />
              </div>
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-rose-200 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Saving your story...' : 'Find My Matches'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
