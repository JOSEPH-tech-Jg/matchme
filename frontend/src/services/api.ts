import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred') {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data === 'object' && data !== null && 'error' in data) {
      const maybeError = (data as { error?: unknown }).error;
      if (typeof maybeError === 'string') return maybeError;
    }
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export interface UserProfileUpdate {
  age?: string | number;
  gender?: string;
  bio?: string;
  interests?: string[];
  musicGenre?: string;
  favoriteFood?: string;
  lookingFor?: string;
  lat?: number;
  lng?: number;
  maxRadius?: number;
  profilePicture?: string;
  isProfileComplete?: boolean;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests - ensures JWT is sent for protected routes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Matches the .split(' ')[1] logic in your backend middleware
    config.headers.Authorization = `Bearer ${token}`; 
  }
  return config;
});

export const authService = {
  register: (email: string, password: string, name: string, username: string) =>
    api.post('/auth/register', { email, password, name, username }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

export const userService = {
  // Requirement: Mandatory /me and /users/{id} endpoints
  getMe: () => api.get('/me'),
  getMeProfile: () => api.get('/me/profile'),
  getMeBio: () => api.get('/me/bio'),
  
  // Generic API: Fetch specific user details (restricted by connection/recommendation)
  getUserBase: (id: number) => api.get(`/users/${id}`),
  getUserProfile: (id: number) => api.get(`/users/${id}/profile`),
  getUserBio: (id: number) => api.get(`/users/${id}/bio`),

  // Update profile for current user
  updateProfile: (data: UserProfileUpdate) => api.put('/users/me', data),
};

export const recommendationService = {
  // Returns maximum of 10 IDs
  getRecommendations: () => api.get('/recommendations'),
  dismiss: (userId: number) => api.post(`/dismiss/${userId}`),
};

export const requestService = {
  sendRequest: (receiverId: number) => api.post('/requests', { receiverId }),
  getRequests: () => api.get('/requests'),
  acceptRequest: (id: number) => api.post(`/requests/${id}/accept`),
  rejectRequest: (id: number) => api.post(`/requests/${id}/reject`),
};

export const chatService = {
  getChats: () => api.get('/chats'),
  getMessages: (chatId: number) => api.get(`/chats/${chatId}/messages`),
};

export default api;
