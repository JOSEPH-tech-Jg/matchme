import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RequestsPage } from './pages/RequestsPage';
import ChatList from './pages/ChatList'; 
import ChatRoom from './pages/ChatRoom'; 
import { AppHeader } from './components/AppHeader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeartRain } from './components/HeartRain';

import './App.css';

// Fixed: Removed 'loading' to match your AuthContextType
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/profile"
        element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
      />
      <Route
        path="/recommendations"
        element={<ProtectedRoute><RecommendationsPage /></ProtectedRoute>}
      />
      <Route
        path="/requests"
        element={<ProtectedRoute><RequestsPage /></ProtectedRoute>}
      />
      <Route
        path="/messages"
        element={<ProtectedRoute><ChatList /></ProtectedRoute>}
      />
      <Route
        path="/chat/:chatId"
        element={<ProtectedRoute><ChatRoom /></ProtectedRoute>}
      />

      <Route path="/" element={<Navigate to="/recommendations" replace />} />
    </Routes>
  );
}

function AppShell() {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
        <HeartRain />
        <AppHeader />
        
        <main
          className={`relative z-10 ${isAuthenticated ? 'pt-24 pb-20' : 'pt-10'} flex justify-center`}
          aria-label="Main app content"
        >
          <div className="w-full max-w-6xl px-4">
            <ErrorBoundary>
              <AppContent />
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
