import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';

const API_BASE = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

interface Message {
  id: number;
  content: string;
  senderId: number;
  createdAt: string;
}

const ChatRoom = () => {
  const { chatId } = useParams<{ chatId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const currentUserId = Number(localStorage.getItem('userId'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    // 1. Fetch Chat History
    const fetchMessages = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/chats/${chatId}/messages`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(data);
      } catch (err) {
        console.error("Failed to load messages", err);
      }
    };

    fetchMessages();

    // 2. Setup Real-time Sockets
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join', currentUserId);

    socketRef.current.on('message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socketRef.current.on('is_typing', (data: { userId: number; isTyping: boolean }) => {
      if (data.userId !== currentUserId) {
        setOtherUserTyping(data.isTyping);
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [chatId, currentUserId, token]);

  // Scroll to bottom on new message
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      chatId: Number(chatId),
      senderId: currentUserId,
      receiverId: 0, // This should be the ID of the other user in the chat
      text: newMessage
    };

    socketRef.current?.emit('send_message', messageData);
    setNewMessage('');
    handleTyping(false);
  };

  const handleTyping = (typing: boolean) => {
    setIsTyping(typing);
    socketRef.current?.emit('typing', { 
      receiverId: 0, // Target user ID
      senderId: currentUserId, 
      isTyping: typing 
    });
  };

  return (
    <div className="flex flex-col h-[80vh] max-w-2xl mx-auto border rounded-2xl bg-white shadow-xl overflow-hidden">
      <div className="p-4 bg-rose-500 text-white font-bold flex justify-between items-center">
        <span>Chat</span>
        {otherUserTyping && <span className="text-xs animate-pulse italic">typing... 💬</span>}
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${
              msg.senderId === currentUserId ? 'bg-rose-500 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'
            }`}>
              <p>{msg.content}</p>
              <p className="text-[10px] mt-1 opacity-70">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t flex gap-2 bg-gray-50">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            if (!isTyping) handleTyping(true);
            // Auto-stop typing indicator after 3 seconds of no input
            setTimeout(() => handleTyping(false), 3000);
          }}
          placeholder="Type a message..."
          className="flex-grow p-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
        <button type="submit" className="bg-rose-500 text-white px-4 py-2 rounded-xl hover:bg-rose-600 transition">
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatRoom;
