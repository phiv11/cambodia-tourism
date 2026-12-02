import {
  LayoutDashboard,
  MapPin,
  Map,
  Tags,
  Star,
  Globe,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Settings,
  Users,
} from "lucide-react";

import { useState } from "react";
import { NavLink } from "react-router-dom";

import api from "../api/axios";

export default function AdminLayout({ children, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      onLogout?.();
    }
  };

  const menuItems = [
    {
      title: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Destinations",
      path: "/destinations",
      icon: MapPin,
    },
    {
      title: "Provinces",
      path: "/provinces",
      icon: Map,
    },
    {
      title: "Categories",
      path: "/categories",
      icon: Tags,
    },
    {
      title: "Reviews",
      path: "/reviews",
      icon: Star,
    },
  ];

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="admin-layout">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Globe size={27} />
          </div>

          <span>Cambodia Tourism</span>

          <button
            className="mobile-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `menu-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>
        <NavLink
          to="/users"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <Users size={20} />
          <span>Users</span>
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">
          <div className="admin-info">
            <div className="admin-info-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <strong>Administrator</strong>
              <small>System Manager</small>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="sidebar-footer">
            Cambodia Tourism Admin
            <small>Version 1.0</small>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h3>Admin Dashboard</h3>
              <p>Manage your tourism platform</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="admin-avatar">A</div>
          </div>
        </header>

        <section className="page-content">{children}</section>
      </main>
    </div>
  );
}
