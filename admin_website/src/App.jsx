import { useState } from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Destinations from "./pages/Destinations";
import Provinces from "./pages/Provinces";
import Categories from "./pages/Categories";
import Reviews from "./pages/Reviews";
import Users from "./pages/Users";
import Profile from "./pages/Profile";

// Protected page
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("admin_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  // Check existing login session
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("admin_token");
    const savedUser = localStorage.getItem("admin_user");

    if (!token || !savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      return null;
    }
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setUser(null);
  };

  // Login
  const handleLogin = (userData) => {
    setUser(userData);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/settings"
          element={
            <Profile onLogout={handleLogout} onProfileUpdated={setUser} />
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Destinations */}
        <Route
          path="/destinations"
          element={
            <ProtectedRoute>
              <Destinations onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Provinces */}
        <Route
          path="/provinces"
          element={
            <ProtectedRoute>
              <Provinces onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Categories */}
        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Categories onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Reviews */}
        <Route
          path="/reviews"
          element={
            <ProtectedRoute>
              <Reviews onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Users */}
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <Users onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
        />

        {/* Unknown Route */}
        <Route
          path="*"
          element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
