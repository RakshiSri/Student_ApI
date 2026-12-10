import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { StudentsPage } from "./pages/StudentsPage";

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to="/students" replace /> : <HomePage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/students" replace /> : <RegisterPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/students" replace /> : <LoginPage />} />
      <Route path="/students" element={isAuthenticated ? <StudentsPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
