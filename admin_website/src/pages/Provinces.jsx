
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
  X,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";

const initialForm = {
  name_km: "",
  name_en: "",
  slug: "",
};

export default function Provinces({ onLogout }) {
  const [provinces, setProvinces] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/provinces", {
        params: { search: searchTerm || undefined },
      });

      const result = response.data?.data;

      setProvinces(
        Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : []
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Cannot load provinces from Laravel API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);

    setForm({
      name_km: item.name_km || "",
      name_en: item.name_en || "",
      slug: item.slug || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name_km: form.name_km.trim(),
        name_en: form.name_en.trim(),
        slug: form.slug.trim() || null,
      };

      if (editingId) {
        await api.put(`/provinces/${editingId}`, payload);
      } else {
        await api.post("/provinces", payload);
      }

      setSuccess(
        editingId
          ? "Province updated successfully!"
          : "Province created successfully!"
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await loadData(search);
    } catch (err) {
      console.error(err);

      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join("\n")
          : err.response?.data?.message ||
            "Failed to save province."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this province?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/provinces/${id}`);

      setSuccess("Province deleted successfully!");

      await loadData(search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Cannot delete province. It may contain destinations."
      );
    }
  };

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Provinces Management</h1>
          <p>Manage provinces of Cambodia.</p>
        </div>

        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Add Province
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <MapPin size={25} />
          <div>
            <h2>{provinces.length}</h2>
            <p>Provinces (current page)</p>
          </div>
        </div>

        <div className="stat-card">
          <h2>{provinces.filter(
            (item) => item.name_km
          ).length}</h2>
          <p>Khmer Names</p>
        </div>

        <div className="stat-card">
          <h2>{provinces.filter(
            (item) => item.name_en
          ).length}</h2>
          <p>English Names</p>
        </div>
      </div>

      <div className="content-card">
        <div className="table-toolbar">
          <h3>All Provinces</h3>

          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              loadData(search);
            }}
          >
            <Search size={18} />

            <input
              type="text"
              placeholder="Search province..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search</button>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                loadData("");
              }}
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </form>
        </div>

        {loading ? (
          <p className="empty-message">
            Loading provinces...
          </p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Province (Khmer)</th>
                  <th>Province (English)</th>
                  <th>Slug</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {provinces.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No provinces found.
                    </td>
                  </tr>
                ) : (
                  provinces.map((item) => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>

                      <td>
                        <strong>{item.name_km}</strong>
                      </td>

                      <td>{item.name_en}</td>

                      <td>
                        <code>{item.slug}</code>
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
                {editingId ? "Edit Province" : "Add New Province"}
              </h2>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Province Name (Khmer)</label>

                <input
                  type="text"
                  placeholder="ឧទាហរណ៍៖ ភ្នំពេញ"
                  value={form.name_km}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name_km: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Province Name (English)</label>

                <input
                  type="text"
                  placeholder="Example: Phnom Penh"
                  value={form.name_en}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name_en: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Slug (Optional)</label>

                <input
                  type="text"
                  placeholder="phnom-penh"
                  value={form.slug}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slug: e.target.value,
                    })
                  }
                />

                <small>
                  Leave empty to generate automatically.
                </small>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowForm(false)}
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
                      ? "Update Province"
                      : "Save Province"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
