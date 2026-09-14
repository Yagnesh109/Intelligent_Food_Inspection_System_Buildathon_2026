import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();
  const isCivilian = location.pathname.startsWith("/civilian") || [
    "/raise-complaint",
    "/my-complaints",
  ].includes(location.pathname);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-button" onClick={onMenuClick} aria-label="Open navigation menu">
          <Menu size={22} />
        </button>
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