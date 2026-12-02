
import { useEffect, useState } from "react";
import { User, Mail, Lock, Save } from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";

export default function Profile({ onLogout, onProfileUpdated }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/me");
        const user = response.data.user;

        setForm((prev) => ({
          ...prev,
          name: user.name || "",
          email: user.email || "",
        }));
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load admin profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      form.password &&
      form.password !== form.password_confirmation
    ) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/profile", form);

      const updatedUser = response.data.user;

      localStorage.setItem(
        "admin_user",
        JSON.stringify(updatedUser)
      );

      onProfileUpdated?.(updatedUser);

      setForm((prev) => ({
        ...prev,
        current_password: "",
        password: "",
        password_confirmation: "",
      }));

      setSuccess("Admin profile updated successfully!");
    } catch (err) {
      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join("\n")
          : err.response?.data?.message ||
            "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Admin Profile</h1>
          <p>Manage your administrator account.</p>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {success && (
        <div className="success-message">{success}</div>
      )}

      <div className="content-card profile-card">
        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <form
            className="destination-form"
            onSubmit={handleSubmit}
          >
            <h3>Personal Information</h3>

            <div className="form-grid">
              <div className="form-group">
                <label>
                  <User size={16} /> Admin Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <Mail size={16} /> Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <hr />

            <h3>Change Password</h3>

            <p className="form-hint">
              Leave password fields empty if you do not
              want to change your password.
            </p>

            <div className="form-grid">
              <div className="form-group full-width">
                <label>
                  <Lock size={16} /> Current Password
                </label>

                <input
                  type="password"
                  name="current_password"
                  value={form.current_password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter current password"
                />
              </div>

              <div className="form-group">
                <label>New Password</label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>

                <input
                  type="password"
                  name="password_confirmation"
                  value={form.password_confirmation}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                <Save size={18} />

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
