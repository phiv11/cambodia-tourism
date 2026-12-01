
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Layers,
} from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";
import { slugify } from "../utils/helpers";

const initialForm = {
  name_km: "",
  name_en: "",
  slug: "",
};

export default function Categories({ onLogout }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories", {
        params: { search: searchTerm || undefined },
      });

      const data = response.data?.data;

      setCategories(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : []
      );
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Cannot load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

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
      setSuccess("");

      const payload = {
        name_km: form.name_km.trim(),
        name_en: form.name_en.trim(),
        slug: form.slug.trim() || slugify(form.name_en),
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        setSuccess("Category updated successfully!");
      } else {
        await api.post("/categories", payload);
        setSuccess("Category created successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await loadCategories(search);
    } catch (err) {
      console.error(err);

      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join("\n")
          : err.response?.data?.message ||
            "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/categories/${id}`);

      setSuccess("Category deleted successfully!");

      await loadCategories(search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Failed to delete category."
      );
    }
  };

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Categories</h1>
          <p>Manage Cambodia tourism categories.</p>
        </div>

        <button
          className="btn-primary"
          onClick={openCreate}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <Layers size={24} />
          <div>
            <h2>{categories.length}</h2>
            <p>Total Categories</p>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="table-toolbar">
          <h3>All Categories</h3>

          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              loadCategories();
            }}
          >
            <Search size={18} />

            <input
              placeholder="Search category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? (
          <p className="empty-message">
            Loading categories...
          </p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name (Khmer)</th>
                  <th>Name (English)</th>
                  <th>Slug</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  categories.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>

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
                {editingId
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form
              className="destination-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>Category Name (Khmer)</label>

                <input
                  type="text"
                  value={form.name_km}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name_km: e.target.value,
                    })
                  }
                  placeholder="ឧទាហរណ៍៖ ប្រាសាទបុរាណ"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category Name (English)</label>

                <input
                  type="text"
                  value={form.name_en}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name_en: e.target.value,
                    })
                  }
                  placeholder="Historical Sites"
                  required
                />
              </div>

              <div className="form-group">
                <label>Slug</label>

                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slug: e.target.value
                        .toLowerCase()
                        .trim()
                        .replace(/\s+/g, "-"),
                    })
                  }
                  placeholder="historical-sites"
                />

                <small>
                  Leave empty to generate from the English name.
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
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
