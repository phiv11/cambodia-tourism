import { useState } from "react";
import { Globe, Lock, Mail } from "lucide-react";
import api from "../api/axios";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/login", {
        email,
        password,
      });

      const token = response.data?.token;
      const user = response.data?.user;

      if (!token || !user) {
        setError("Invalid response from server. Please try again.");
        return;
      }

      localStorage.setItem("admin_token", token);

      localStorage.setItem("admin_user", JSON.stringify(user));

      onLogin(user);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-card">

        <div className="login-logo">
          <Globe size={36} />
        </div>

        <h1>Cambodia Tourism</h1>
        <p>Admin Management System</p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="login-input">
            <Mail size={19} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input">
            <Lock size={19} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <small>
          © 2026 Cambodia Tourism
        </small>

      </div>

    </div>
  );
}