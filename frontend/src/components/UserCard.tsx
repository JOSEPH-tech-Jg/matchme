
interface UserCardProps {
  user: {
    id: number;
    name: string;
    age?: number;
    profilePicture?: string;
    bio?: string;
    interests?: string[];
  };
  onConnect: () => void;
  onDismiss: () => void;
}


const UserCard = ({ user, onConnect, onDismiss }: UserCardProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-rose-100 flex flex-col">
      <div className="h-64 bg-gray-200 relative">
        {user.profilePicture && user.profilePicture !== "👤" ? (
          <img src={user.profilePicture} alt={user.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl text-gray-400">👤</div>
        )}
      </div>
      <div className="p-4 flex-grow">
        <h2 className="text-xl font-bold text-gray-800">{user.name}, {user.age}</h2>
        <p className="text-gray-600 text-sm mb-3 italic">"{user.bio}"</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {user.interests?.map((i: string) => (
            <span key={i} className="px-2 py-1 bg-rose-50 text-rose-600 text-xs rounded-full font-medium border border-rose-200">
              {i}
            </span>
          ))}
        </div>
      </div>
      <div className="p-4 border-t border-gray-100 flex gap-4">
        <button onClick={onDismiss} className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition">
          Dismiss
        </button>
        <button onClick={onConnect} className="flex-1 py-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600 font-semibold transition shadow-md shadow-rose-200">
          Connect
        </button>
      </div>
    </div>
  );
};

export default UserCard;
