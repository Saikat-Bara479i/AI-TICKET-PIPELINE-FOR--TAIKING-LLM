import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SetupAdminPage from "./pages/SetupAdminPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import TeamPage from "./pages/TeamPage.jsx";

function ProtectedLayout() {
  const { isReady, token } = useAuth();

  if (!isReady) {
    return <div className="screen-message">Loading your workspace...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell><Outlet /></AppShell>;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { isReady, token } = useAuth();

  if (!isReady) {
    return <div className="screen-message">Loading your workspace...</div>;
  }

  if (token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <SignupPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/setup-admin"
        element={
          <PublicOnlyRoute>
            <SetupAdminPage />
          </PublicOnlyRoute>
        }
      />
      <Route path="/" element={<ProtectedLayout />}>
        <Route index element={<DashboardPage />} />
        <Route
          path="team"
          element={
            <AdminRoute>
              <TeamPage />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
