import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ChatProvider } from "@/context/ChatContext";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { ToastProvider } from "@/components/ui/Toast";
import { AppShell } from "@/components/layout/AppShell";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ProtectedRoute } from "@/routes/ProtectedRoute";

const Home = lazy(() => import("@/pages/Home"));
const Login = lazy(() => import("@/pages/Login"));
const Signup = lazy(() => import("@/pages/Signup"));
const Chat = lazy(() => import("@/pages/Chat"));
const BotDetail = lazy(() => import("@/pages/BotDetail"));
const Settings = lazy(() => import("@/pages/Settings"));
const AdminAnalytics = lazy(() => import("@/pages/AdminAnalytics"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <NotFound variant="error" />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Signup /> },
      { path: "signup", element: <Signup /> },
      { path: "bots/:botId", element: <BotDetail /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "chat/:conversationId?", element: <Chat /> },
          { path: "settings", element: <Settings /> },
        ],
      },
      {
        element: <ProtectedRoute roles={["admin"]} />,
        children: [
          { path: "admin/analytics", element: <AdminAnalytics /> },
          { path: "admin", element: <Navigate to="/admin/analytics" replace /> },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <ChatProvider>
            <TooltipProvider>
              <ToastProvider>
                <Suspense fallback={<PageSkeleton />}>
                  <RouterProvider router={router} />
                </Suspense>
              </ToastProvider>
            </TooltipProvider>
          </ChatProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
