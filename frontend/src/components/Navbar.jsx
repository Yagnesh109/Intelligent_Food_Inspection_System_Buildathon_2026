import React from "react";
import { Link } from "react-router-dom";
import { Menu, User, ShieldCheck } from "lucide-react";
import "../styles/navbar.css";

function Navbar({ onMenuClick }) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-button" onClick={onMenuClick} aria-label="Open navigation menu">
          <Menu size={22} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color="#059669" />
          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
            Food Inspection System — Inspector Portal
          </span>
        </div>
      </div>

      <div className="navbar-right">
        <Link 
          to="/profile" 
          className="user-profile" 
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: '#e0e7ff',
            color: '#4338ca',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User size={16} />
          </div>

          <div className="user-info">
            <strong>Om Sudhir Battul</strong>
            <span style={{ fontSize: 11, color: '#64748b' }}>INS-409 · On Duty</span>
          </div>
        </Link>
      </div>
    </header>
  );
}

export default Navbar;