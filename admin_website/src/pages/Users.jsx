import { useCallback, useEffect, useState } from "react";
import { Plus, Edit, Trash2, X, Users as UsersIcon, Shield, User } from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "user",
};

export default function Users({ onLogout }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadData = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users", {
        params: { search: searchTerm || undefined },
      });

      const data = response.data?.data;
      setUsers(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : []
      );
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Cannot connect to API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(search);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || "",
      email: item.email || "",
      password: "",
      role: item.role || "user",
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        // Don't send empty password on edit
        if (editingId && key === "password" && value === "") return;
        if (value !== null && value !== undefined && value !== "") {
          data.append(key, value);
        }
      });

      if (editingId) {
        data.append("_method", "PUT");
        await api.post(`/users/${editingId}`, data);
        alert("User updated successfully!");
      } else {
        await api.post("/users", data);
        alert("User created successfully!");
      }

      closeForm();
      await loadData(search);
    } catch (err) {
      console.error(err);

      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join("\n")
          : err.response?.data?.message || "Failed to save user."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/users/${id}`);
      alert("User deleted successfully!");
      await loadData(search);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Failed to delete user."
      );
    }
  };

  const getRoleIcon = (role) => {
    return role === "admin" ? <Shield size={14} /> : <User size={14} />;
  };

  const getRoleClass = (role) => {
    return role === "admin" ? "status published" : "status draft";
  };

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Users Management</h1>
          <p>View and manage registered users.</p>
        </div>

        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Add User
        </button>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="content-card">
        <div className="table-toolbar">
          <h3>All Users</h3>

          <form className="search-box" onSubmit={handleSearch}>
            <UsersIcon size={18} />
            <input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? (
          <p className="empty-message">Loading users...</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>
                        <span className={getRoleClass(item.role)}>
                          {getRoleIcon(item.role)}
                          {item.role}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-edit"
                            onClick={() => openEdit(item)}
                            title="Edit"
                          >
                            <Edit size={17} />
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDelete(item.id)}
                            title="Delete"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>
                {editingId ? "Edit User" : "Add New User"}
              </h2>
              <button
                type="button"
                className="close-button"
                onClick={closeForm}
              >
                <X />
              </button>
            </div>

            <form className="destination-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, [e.target.name]: e.target.value })
                    }
                    placeholder="Full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, [e.target.name]: e.target.value })
                    }
                    placeholder="user@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    {editingId ? "New Password (leave empty to keep current)" : "Password"}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, [e.target.name]: e.target.value })
                    }
                    placeholder={editingId ? "••••••••" : "Enter password"}
                    required={!editingId}
                  />
                </div>

                <div className="form-group">
                  <label>Role</label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, [e.target.name]: e.target.value })
                    }
                    required
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update User"
                    : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}