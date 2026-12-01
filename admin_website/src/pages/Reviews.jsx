import { useCallback, useEffect, useState } from "react";
import { Star, Trash2, X, MessageSquare, Search } from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";

export default function Reviews({ onLogout }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin_user") || "null");
    } catch {
      return null;
    }
  })();

  const canDelete = (item) =>
    Boolean(currentUser?.id) &&
    (item.user_id === currentUser.id || item.user?.id === currentUser.id);

  const loadData = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reviews", {
        params: { search: searchTerm || undefined },
      });

      const data = response.data?.data;
      setReviews(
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

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/reviews/${id}`);
      alert("Review deleted successfully!");
      await loadData(search);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Failed to delete review."
      );
    }
  };

  const renderStars = (rating) => {
    const value = Number(rating) || 0;

    return (
      <span className="rating">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={15}
            fill={i < value ? "currentColor" : "none"}
            stroke="currentColor"
          />
        ))}
        <span style={{ marginLeft: 5 }}>{value}/5</span>
      </span>
    );
  };

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Reviews Management</h1>
          <p>Manage tourist feedback and ratings.</p>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="content-card">
        <div className="table-toolbar">
          <h3>All Reviews</h3>

          <form className="search-box" onSubmit={handleSearch}>
            <Search size={18} />
            <input
              placeholder="Search reviews..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? (
          <p className="empty-message">Loading reviews...</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Destination</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      No reviews found.
                    </td>
                  </tr>
                ) : (
                  reviews.map((item) => (
                    <tr key={item.id}>
                      <td>{item.user?.name || item.user_name || "-"}</td>
                      <td>
                        {item.destination?.title_en || item.destination_name || "-"}
                      </td>
                      <td>{renderStars(item.rating)}</td>
                      <td style={{ maxWidth: 300, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.comment || "-"}
                      </td>
                      <td>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>
                        {canDelete(item) ? (
                          <div className="action-buttons">
                            <button
                              className="btn-delete"
                              onClick={() => handleDelete(item.id)}
                              title="Delete"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        ) : (
                          <span className="empty-message">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}