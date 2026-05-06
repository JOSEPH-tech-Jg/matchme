import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

interface ChatSummary {
  chatId: number;
  unreadCount: number;
  otherUser: {
    id: number;
    name: string;
    profilePicture: string;
  };
  lastMessage?: {
    content: string;
    createdAt: string;
  }[];
}

const ChatList = () => {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchChats = async () => {
      try {
        // Requirement: List of all chats with most recent first
        const { data } = await axios.get(`${API_BASE}/chats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setChats(data);
      } catch (err) {
        console.error("Failed to load chats", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, [token]);

  if (loading) return <div className="text-center p-10 text-rose-500">Loading your conversations...</div>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Messages</h1>
      
      {chats.length === 0 ? (
        <div className="text-center p-10 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <p className="text-gray-500">No active chats yet. Start connecting!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {chats.map((chat) => (
            <div
              key={chat.chatId}
              onClick={() => navigate(`/chat/${chat.chatId}`)}
              className="flex items-center p-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-rose-200 hover:shadow-md cursor-pointer transition-all group"
            >
              {/* Profile Picture / Placeholder */}
              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm">
                {chat.otherUser.profilePicture && chat.otherUser.profilePicture !== "👤" ? (
                  <img 
                    src={chat.otherUser.profilePicture} 
                    alt={chat.otherUser.name} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl bg-gray-50 text-gray-400">👤</div>
                )}
              </div>

              {/* Chat Info */}
              <div className="ml-4 flex-grow min-w-0">
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-gray-900 group-hover:text-rose-600 truncate">
                    {chat.otherUser.name}
                  </h3>
                  {chat.lastMessage?.[0] && (
                    <span className="text-[10px] text-gray-400">
                      {new Date(chat.lastMessage[0].createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {chat.lastMessage?.[0]?.content || "Start a conversation..."}
                </p>
              </div>

              {/* Requirement: Icon to notify unread messages */}
              {chat.unreadCount > 0 && (
                <div className="ml-3 bg-rose-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full shadow-sm shadow-rose-200 animate-bounce">
                  {chat.unreadCount}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;
