import { useCallback, useEffect, useState } from "react";

import {
  MapPin,
  Map,
  Layers,
  CheckCircle,
  FileEdit,
  TrendingUp,
  RefreshCw,
  ArrowUpRight,
  Users,
  Star,
  MessageSquare,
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
  total_users: 0,
  total_reviews: 0,
  avg_rating: 0,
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

      const body = response.data ?? {};
      const data = body.data ?? body;
      const source =
        data.stats && typeof data.stats === "object" ? data.stats : data;

      const recent = Array.isArray(data.recent_destinations)
        ? data.recent_destinations
        : Array.isArray(body.recent_destinations)
          ? body.recent_destinations
          : [];

      setStats({
        ...initialStats,
        total_destinations:
          source.total_destinations ?? source.destinations ?? 0,
        total_provinces: source.total_provinces ?? source.provinces ?? 0,
        total_categories: source.total_categories ?? source.categories ?? 0,
        total_users: source.total_users ?? source.users ?? 0,
        total_reviews: source.total_reviews ?? source.reviews ?? 0,
        published: source.published ?? 0,
        draft: source.draft ?? 0,
        avg_rating: source.avg_rating ?? 0,
        recent_destinations: recent,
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

  const total = stats.published + stats.draft;
  const publishedPercent = total ? Math.round((stats.published / total) * 100) : 0;
  const draftPercent = total ? 100 - publishedPercent : 0;

  const statCards = [
    {
      title: "Destinations",
      value: stats.total_destinations,
      icon: MapPin,
      color: "blue",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Provinces",
      value: stats.total_provinces,
      icon: Map,
      color: "green",
      trend: "+2",
      trendUp: true,
    },
    {
      title: "Categories",
      value: stats.total_categories,
      icon: Layers,
      color: "purple",
      trend: "0",
      trendUp: true,
    },
    {
      title: "Users",
      value: stats.total_users,
      icon: Users,
      color: "orange",
      trend: "+8%",
      trendUp: true,
    },
    {
      title: "Reviews",
      value: stats.total_reviews,
      icon: MessageSquare,
      color: "pink",
      trend: "+5",
      trendUp: true,
    },
    {
      title: "Avg Rating",
      value: stats.avg_rating ? Number(stats.avg_rating).toFixed(1) : "0.0",
      icon: Star,
      color: "amber",
      trend: "4.2/5",
      trendUp: true,
    },
  ];

  return (
    <AdminLayout onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Cambodia Tourism Admin Panel. Overview of your platform performance.</p>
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
          <p className="empty-message">Loading dashboard....</p>
        </div>
      ) : (
        <>
          <div className="dashboard-stats">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div className="dashboard-stat-card" key={card.title}>
                  <div className={`stat-icon ${card.color}`}>
                    <Icon size={24} />
                  </div>
                  <div className="stat-content">
                    <p>{card.title}</p>
                    <h2>{Number(card.value).toLocaleString()}</h2>
                  </div>
                  <div className={`stat-trend ${card.trendUp ? "up" : "down"}`}>
                    <ArrowUpRight size={14} />
                    <span>{card.trend}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dashboard-grid">
            <div className="content-card dashboard-panel">
              <div className="panel-heading">
                <h3>
                  <TrendingUp size={19} />
                  Destination Status
                </h3>
              </div>

              <div className="status-summary">
                <div className="status-summary-item published">
                  <span className="status-dot published-dot" />
                  <span>Published</span>
                  <strong>{stats.published}</strong>
                </div>

                <div className="status-summary-item draft">
                  <span className="status-dot draft-dot" />
                  <span>Draft</span>
                  <strong>{stats.draft}</strong>
                </div>
              </div>

              <div className="status-progress">
                <div
                  className="progress-bar published-progress"
                  style={{ width: `${publishedPercent}%` }}
                />
                <div
                  className="progress-bar draft-progress"
                  style={{ width: `${draftPercent}%` }}
                />
              </div>

              <div className="progress-labels">
                <span className="published-label">Published {publishedPercent}%</span>
                <span className="draft-label">Draft {draftPercent}%</span>
              </div>

              <div className="status-footer">
                <span>Total Destinations</span>
                <strong>{total}</strong>
              </div>
            </div>

            <div className="content-card dashboard-panel">
              <div className="panel-heading">
                <h3>Quick Overview</h3>
              </div>

              <div className="quick-overview">
                <div>
                  <span>Total Destinations</span>
                  <strong>{stats.total_destinations}</strong>
                </div>
                <div>
                  <span>Provinces</span>
                  <strong>{stats.total_provinces}</strong>
                </div>
                <div>
                  <span>Categories</span>
                  <strong>{stats.total_categories}</strong>
                </div>
                <div>
                  <span>Registered Users</span>
                  <strong>{stats.total_users}</strong>
                </div>
                <div>
                  <span>Total Reviews</span>
                  <strong>{stats.total_reviews}</strong>
                </div>
                <div>
                  <span>Average Rating</span>
                  <strong>{stats.avg_rating ? Number(stats.avg_rating).toFixed(1) : "0.0"} / 5</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="content-card recent-panel">
            <div className="panel-heading">
              <h3>Recent Destinations</h3>
              <span className="view-all">View all</span>
            </div>

            {!stats.recent_destinations.length ? (
              <p className="empty-message">
                No destinations available yet. <button className="link-btn" onClick={loadDashboard}>Add your first destination</button>
              </p>
            ) : (
              <div className="recent-table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Destination</th>
                      <th>Province</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_destinations.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="destination-name">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title_en}
                                className="destination-thumbnail"
                              />
                            ) : (
                              <div className="image-placeholder">
                                <MapPin size={18} />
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
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString()
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}