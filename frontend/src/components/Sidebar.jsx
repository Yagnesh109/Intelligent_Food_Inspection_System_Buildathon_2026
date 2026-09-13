import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  FileEdit,
  History,
  User,
  ShieldCheck,
  X,
  LogOut,
} from "lucide-react";
import { roleMenuItems } from "../data/roles";
import { useAuth } from "../context/AuthContext";
import "../styles/sidebar.css";

const menuItems = [
  {
    label: "Assigned Inspections",
    icon: ClipboardList,
    path: "/assigned",
  },
  {
    label: "Active Inspection",
    icon: FileEdit,
    path: "/active",
  },
  {
    label: "Past Inspections",
    icon: History,
    path: "/past",
  },
  {
    label: "Inspector Profile",
    icon: User,
    path: "/profile",
  },
];

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isCivilian = location.pathname.startsWith("/civilian") || [
    "/raise-complaint",
    "/my-complaints",
  ].includes(location.pathname);
  const role = user?.role || (isCivilian ? "civilian" : location.pathname.startsWith("/admin") ? "admin" : location.pathname.startsWith("/manager") ? "manager" : "inspector");
  const navigationItems = role === "inspector" ? menuItems : roleMenuItems[role];
  const portalLabel = role === "civilian" ? "Civilian Portal" : role === "admin" ? "Admin Console" : role === "manager" ? "Manager Workspace" : "Inspector Module";

  const handleLogout = () => {
    logout();
    onClose();
    navigate("/signin", { replace: true });
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon" style={{ background: isCivilian ? '#fff7ed' : '#ecfdf5', color: isCivilian ? '#c2410c' : '#059669' }}>
            <ShieldCheck size={22} />
          </div>
          <div className="brand-text">
            <h2>NirmalAhar</h2>
            <span style={{ fontSize: 11, color: isCivilian ? '#c2410c' : '#059669', fontWeight: 600 }}>
              {portalLabel}
            </span>
          </div>
        </div>

        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <X size={22} />
        </button>
      </div>

      <div className="sidebar-section-title">{isCivilian ? "PUBLIC FOOD SAFETY" : "INSPECTION WORKFLOW"}</div>

      <nav className="sidebar-menu">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="logout-button" type="button" onClick={handleLogout}>
          <LogOut size={17} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;