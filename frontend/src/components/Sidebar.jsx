import React from "react";
import { NavLink } from "react-router-dom";
import {
  ClipboardList,
  FileEdit,
  History,
  User,
  ShieldCheck,
  X,
} from "lucide-react";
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
  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <ShieldCheck size={22} />
          </div>
          <div className="brand-text">
            <h2>NirmalAhar</h2>
            <span style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>
              Inspector Module
            </span>
          </div>
        </div>

        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <X size={22} />
        </button>
      </div>

      <div className="sidebar-section-title">INSPECTION WORKFLOW</div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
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
        <div style={{
          padding: '12px',
          background: '#f8fafc',
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          fontSize: 12
        }}>
          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
            Inspector INS-409
          </div>
          <div style={{ color: '#059669', fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }}></span>
            Active - On Duty
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;