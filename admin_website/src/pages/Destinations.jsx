import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, MapPin, X, ImagePlus } from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";
import DestinationForm from "../components/DestinationForm";
import { getImageUrl, initialForm } from "../utils/helpers";

export default function Destinations({ onLogout }) {
  const [provinceFilter, setProvinceFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [destinations, setDestinations] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load destinations, provinces and categories
  const loadData = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const [destRes, provinceRes, categoryRes] = await Promise.all([
        api.get("/destinations", {
          params: {
            search: searchTerm || undefined,
            province_id: provinceFilter || undefined,
            category_id: categoryFilter || undefined,
            status: statusFilter || undefined,
          },
        }),
        api.get("/provinces"),
        api.get("/categories"),
      ]);

      const destinationData = destRes.data?.data;

      setDestinations(
        Array.isArray(destinationData)
          ? destinationData
          : Array.isArray(destinationData?.data)
            ? destinationData.data
            : [],
      );

      const provinceData = provinceRes.data?.data;
      const categoryData = categoryRes.data?.data;

      setProvinces(
        Array.isArray(provinceData)
          ? provinceData
          : Array.isArray(provinceData?.data)
            ? provinceData.data
            : [],
      );

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : Array.isArray(categoryData?.data)
            ? categoryData.data
            : [],
      );
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Cannot connect to Laravel API.");
    } finally {
      setLoading(false);
    }
  }, [provinceFilter, categoryFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    loadData(search);
  };

  // Clear image preview
  const clearImage = () => {
    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setImageFile(null);
    setPreview("");
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    clearImage();
    setError("");
  };

  // Create destination
  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    clearImage();
    setError("");
    setShowForm(true);
  };

  // Edit destination
  const openEdit = (item) => {
    setEditingId(item.id);

    setForm({
      province_id: String(item.province_id ?? ""),
      category_id: String(item.category_id ?? ""),
      title_km: item.title_km || "",
      title_en: item.title_en || "",
      description_km: item.description_km || "",
      description_en: item.description_en || "",
      address: item.address || "",
      latitude: item.latitude ?? "",
      longitude: item.longitude ?? "",
      image: item.image || "",
      status: item.status || "draft",
    });

    setImageFile(null);
    setPreview(getImageUrl(item.image));
    setError("");
    setShowForm(true);
  };

  // Select image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      e.target.value = "";
      return;
    }

    setError("");

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // Save destination with FormData
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        // Do not send old image path.
        // Only upload a new image when selected.
        if (key === "image") return;

        if (value !== null && value !== undefined) {
          data.append(key, value);
        }
      });

      if (imageFile) {
        data.append("image", imageFile);
      }

      if (editingId) {
        // Laravel handles PUT through POST + _method
        data.append("_method", "PUT");

        await api.post(`/destinations/${editingId}`, data);

        alert("Destination updated successfully!");
      } else {
        await api.post("/destinations", data);

        alert("Destination created successfully!");
      }

      closeForm();

      await loadData(search);
    } catch (err) {
      console.error(err);

      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join("\n")
          : err.response?.data?.message || "Failed to save destination.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete destination
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this destination?",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/destinations/${id}`);

      alert("Destination deleted successfully!");

      await loadData(search);
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Failed to delete destination.");
    }
  };

  return (
    <AdminLayout onLogout={onLogout}>
      {/* Filters */}

<div className="destination-filters">

  <select
    value={provinceFilter}
    onChange={(e) => setProvinceFilter(e.target.value)}
  >
    <option value="">All Provinces</option>

    {provinces.map((province) => (
      <option key={province.id} value={province.id}>
        {province.name_en}
      </option>
    ))}
  </select>

  <select
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
  >
    <option value="">All Categories</option>

    {categories.map((category) => (
      <option key={category.id} value={category.id}>
        {category.name_en}
      </option>
    ))}
  </select>

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="">All Status</option>
    <option value="published">Published</option>
    <option value="draft">Draft</option>
  </select>

  <button
    className="btn-secondary"
    onClick={() => {
      setProvinceFilter("");
      setCategoryFilter("");
      setStatusFilter("");
      setSearch("");
    }}
  >
    Reset Filters
  </button>

</div>

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1>Destinations</h1>
          <p>Manage Cambodia tourism destinations.</p>
        </div>

        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Add Destination
        </button>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <MapPin size={24} />

          <div>
            <h2>{destinations.length}</h2>
            <p>Total Destinations (current page)</p>
          </div>
        </div>

        <div className="stat-card">
          <h2>{provinces.length}</h2>
          <p>Available Provinces</p>
        </div>

        <div className="stat-card">
          <h2>{categories.length}</h2>
          <p>Tourism Categories</p>
        </div>
      </div>

      {/* Destination Table */}
      <div className="content-card">
        <div className="table-toolbar">
          <h3>All Destinations</h3>

          <form className="search-box" onSubmit={handleSearch}>
            <Search size={18} />

            <input
              placeholder="Search destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? (
          <p className="empty-message">Loading destinations...</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Province</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {destinations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No destinations found.
                    </td>
                  </tr>
                ) : (
                  destinations.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="destination-name">
                          {item.image ? (
                            <img
                              src={getImageUrl(item.image)}
                              alt={item.title_en}
                              className="destination-thumbnail"
                            />
                          ) : (
                            <div className="image-placeholder">
                              <MapPin size={20} />
                            </div>
                          )}

                          <div>
                            <strong>{item.title_en}</strong>

                            <small>{item.title_km}</small>
                          </div>
                        </div>
                      </td>

                      <td>{item.province?.name_en || "-"}</td>

                      <td>{item.category?.name_en || "-"}</td>

                      <td>
                        <span className={`status ${item.status}`}>
                          {item.status}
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

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingId ? "Edit Destination" : "Add New Destination"}</h2>

              <button
                type="button"
                className="close-button"
                onClick={closeForm}
              >
                <X />
              </button>
            </div>

            {/* Image Upload */}
            <div className="destination-image-upload">
              <label>
                <ImagePlus size={18} />
                Destination Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {preview && (
                <div className="image-preview-wrapper">
                  <img
                    src={preview}
                    alt="Destination Preview"
                    className="image-preview"
                  />

                  <button
                    type="button"
                    className="remove-image-button"
                    onClick={clearImage}
                  >
                    <X size={16} />
                    Remove selected image
                  </button>
                </div>
              )}

              <small>JPG, PNG or WEBP. Maximum size: 5MB.</small>
            </div>

            {/* Existing Destination Form */}
            <DestinationForm
              form={form}
              setForm={setForm}
              provinces={provinces}
              categories={categories}
              onSubmit={handleSubmit}
              onCancel={closeForm}
              editing={Boolean(editingId)}
              saving={saving}
            />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
