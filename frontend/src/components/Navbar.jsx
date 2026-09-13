import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, User, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();
  const isCivilian = location.pathname.startsWith("/civilian") || [
    "/raise-complaint",
    "/my-complaints",
  ].includes(location.pathname);
  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager";
  const portalLabel = isCivilian ? "Civilian Portal" : isAdmin ? "Admin Console" : isManager ? "Manager Workspace" : "Inspector Portal";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-button" onClick={onMenuClick} aria-label="Open navigation menu">
          <Menu size={22} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color={isCivilian ? "#c2410c" : "#059669"} />
          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
            Food Inspection System — {portalLabel}
          </span>
        </div>
      </div>

      <div className="navbar-right">
        <Link
          to={isCivilian ? "/civilian/profile" : "/profile"}
          className="user-profile navbar-profile-icon"
          aria-label="Open profile"
          title="Profile"
        >
          <User size={17} />
        </Link>
      </div>
    </header>
  );
}

export default Navbar;