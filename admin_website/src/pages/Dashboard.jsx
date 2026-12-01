import { useCallback, useEffect, useState } from "react";

import {
  MapPin,
  Map,
  Layers,
  CheckCircle,
  FileEdit,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import AdminLayout from "../layouts/AdminLayout";

const initialStats = {
  total_destinations: 0,
  total_provinces: 0,
  total_categories: 0,
  published: 0,
  draft: 0,
  recent_destinations: [],
};

export default function Dashboard({ onLogout }) {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard");

      // Debug: log the actual response structure
      console.log("Dashboard API response:", response.data);

      // Handle multiple response formats
      let payload = {};
      if (response.data?.data?.data) {
        // Laravel pagination: { data: { data: {...} } }
        payload = response.data.data.data;
      } else if (response.data?.data && !Array.isArray(response.data.data)) {
        // Direct object: { data: {...} }
        payload = response.data.data;
      } else if (response.data && !Array.isArray(response.data)) {
        // Direct response: {...}
        payload = response.data;
      }

      console.log("Extracted payload:", payload);

      setStats({
        ...initialStats,
        ...payload,
        recent_destinations: Array.isArray(payload.recent_destinations)
          ? payload.recent_destinations
          : [],
      });
    } catch (err) {
      console.error("Dashboard load error:", err);

      setError(
        err.response?.data?.message ||
        "Cannot load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      title: "Destinations",
      value: stats.total_destinations,
      icon: MapPin,
      color: "blue",
    },
    {
      title: "Provinces",
      value: stats.total_provinces,
      icon: Map,
      color: "green",
    },
    {
      title: "Categories",
      value: stats.total_categories,
      icon: Layers,
      color: "purple",
    },
    {
      title: "Published",
      value: stats.published,
      icon: CheckCircle,
      color: "orange",
    },
    {
      title: "Draft",
      value: stats.draft,
      icon: FileEdit,
      color: "pink",
    },
  ];

  const total = stats.published + stats.draft;

  const publishedPercent = total
    ? Math.round((stats.published / total) * 100)
    : 0;

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Cambodia Tourism Admin Panel.</p>
        </div>

        <button
          className="btn-primary"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {loading ? (
        <div className="content-card">
          <p className="empty-message">Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="dashboard-stats">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  className="dashboard-stat-card"
                  key={card.title}
                >
                  <div className={`stat-icon ${card.color}`}>
                    <Icon size={24} />
                  </div>

                  <div>
                    <p>{card.title}</p>
                    <h2>{Number(card.value).toLocaleString()}</h2>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dashboard-grid">
            <div className="content-card">
              <div className="section-heading">
                <h3>
                  <TrendingUp size={19} />
                  Destination Status
                </h3>
              </div>

              <div className="status-summary">
                <div className="status-summary-item">
                  <span className="status-dot published-dot" />
                  <span>Published</span>
                  <strong>{stats.published}</strong>
                </div>

                <div className="status-summary-item">
                  <span className="status-dot draft-dot" />
                  <span>Draft</span>
                  <strong>{stats.draft}</strong>
                </div>
              </div>

              <div className="status-progress">
                <div
                  className="published-progress"
                  style={{ width: `${publishedPercent}%` }}
                />
                <div
                  className="draft-progress"
                  style={{ width: `${100 - publishedPercent}%` }}
                />
              </div>

              <div className="status-footer">
                <span>Total Destinations</span>
                <strong>{total}</strong>
              </div>
            </div>

            <div className="content-card">
              <div className="section-heading">
                <h3>Recent Destinations</h3>
              </div>

              {!stats.recent_destinations.length ? (
                <p className="empty-message">
                  No destinations available.
                </p>
              ) : (
                <div className="dashboard-list">
                  {stats.recent_destinations.map((item) => (
                    <div
                      className="dashboard-list-item"
                      key={item.id}
                    >
                      <div>
                        <strong>{item.title_en}</strong>
                        <small>
                          {item.created_at
                            ? new Date(
                                item.created_at
                              ).toLocaleDateString()
                            : "-"}
                        </small>
                      </div>

                      <span className={`status ${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}