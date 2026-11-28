import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ChatPage from './pages/ChatPage';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();
  const isChatRoute = location.pathname.startsWith('/chat');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Top Navbar with Theme Toggle */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Route for Bot Chat (Day 10 UI) */}
          <Route
            path="/chat/:slug"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Route for Admin Dashboard (Day 12) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <Admin />
              </ProtectedRoute>
            }
          />

          {/* Nicer 404 Route (Requirement 5) */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Footer (Rendered on Home, Login, Signup) */}
      {!isChatRoute && (
        <footer className="border-t border-slate-200 dark:border-slate-900 py-6 text-center text-xs text-slate-500 transition-colors">
          <p>Multi-Bot AI Chat Platform &copy; {new Date().getFullYear()} &bull; Built with React, Vite & Tailwind CSS</p>
        </footer>
      )}
    </div>
  );
}
