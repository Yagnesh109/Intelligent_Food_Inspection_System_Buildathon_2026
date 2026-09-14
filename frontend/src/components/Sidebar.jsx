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
import logoImg from "../assets/nirmalahar-logo.png";
import { roleMenuItems, systemMenuItems } from "../data/roles";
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

  const userRole = user?.role?.toLowerCase();
  let role = "inspector";

  if (["admin", "manager", "inspector", "civilian"].includes(userRole)) {
    role = userRole;
  } else {
    const path = location.pathname;
    if (path.startsWith("/admin") || path.startsWith("/users") || path.startsWith("/settings")) {
      role = "admin";
    } else if (path.startsWith("/manager") || path.startsWith("/inspection-requests") || path.startsWith("/assign-inspector")) {
      role = "manager";
    } else if (path.startsWith("/civilian") || path.startsWith("/raise-complaint") || path.startsWith("/my-complaints")) {
      role = "civilian";
    } else {
      role = "inspector";
    }
  }

  const isCivilian = role === "civilian";
  const navigationItems = roleMenuItems[role] || (role === "inspector" ? menuItems : []);
  const portalLabel = role === "civilian" ? "Civilian Portal" : role === "admin" ? "Admin Console" : role === "manager" ? "Manager Workspace" : "Inspector Module";

  const handleLogout = () => {
    logout();
    onClose();
    navigate("/signin", { replace: true });
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-header" style={{ padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="brand" style={{ display: "flex", alignItems: "center", width: "100%", height: "100%" }}>
          <img src={logoImg} alt="NirmalAhar" style={{ height: "66px", width: "100%", maxWidth: "216px", objectFit: "contain", objectPosition: "center center" }} />
        </div>

        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <X size={22} />
        </button>
      </div>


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

        {role === "admin" && (
          <>
            <div className="sidebar-section-title" style={{ marginTop: 20 }}>SYSTEM MANAGEMENT</div>
            {systemMenuItems.map((item) => {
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
          </>
        )}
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