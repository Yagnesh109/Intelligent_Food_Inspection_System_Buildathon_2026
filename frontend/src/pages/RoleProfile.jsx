import React from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ShieldCheck, UserRound, CheckCircle2, User, Key, Shield } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import "../styles/profile.css"

const roleLabels = {
  admin: "System Administrator",
  manager: "Safety Inspection Manager",
  inspector: "Food Safety Inspector",
  civilian: "Civilian User",
}

function RoleProfile() {
  const { user } = useAuth()
  const roleLabel = roleLabels[user?.role] || user?.role || "User"
  const dashboardPath = `/${user?.role === "inspector" ? "assigned" : user?.role || "civilian"}`

  return (
    <section className="role-profile-page" style={{ maxWidth: 900, margin: "0 auto", padding: "20px 16px" }}>
      {/* Return Navigation */}
      <div style={{ marginBottom: 18 }}>
        <Link
          to={dashboardPath}
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#475569",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <ArrowLeft size={16} /> Return to Dashboard
        </Link>
      </div>

      {/* Clean Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: "#0f172a", letterSpacing: "-0.02em" }}>
          User Profile
        </h1>
      </div>

      {/* Clean Grid Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        {/* User Identity Card */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            padding: "32px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "#eff6ff",
              color: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
              border: "2px solid #bfdbfe",
            }}
          >
            <UserRound size={40} />
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            {user?.username || "User"}
          </h2>

          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#2563eb",
              background: "#eff6ff",
              padding: "4px 12px",
              borderRadius: 20,
              border: "1px solid #bfdbfe",
              marginBottom: 20,
            }}
          >
            {roleLabel}
          </span>

          <div
            style={{
              marginTop: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: "#16a34a",
              background: "#f0fdf4",
              padding: "6px 14px",
              borderRadius: 8,
              border: "1px solid #bbf7d0",
            }}
          >
            <ShieldCheck size={16} /> Authenticated Session
          </div>
        </div>

        {/* Account Details Card */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 16px 0", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
            Account Credentials & Access
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                <User size={16} style={{ color: "#94a3b8" }} /> Username
              </span>
              <strong style={{ fontSize: 14, color: "#0f172a" }}>{user?.username}</strong>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                <Key size={16} style={{ color: "#94a3b8" }} /> Account ID
              </span>
              <strong style={{ fontSize: 14, color: "#0f172a", fontFamily: "monospace" }}>
                {user?.user_id || "CIV-ACCOUNT"}
              </strong>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                <Shield size={16} style={{ color: "#94a3b8" }} /> Access Role
              </span>
              <strong style={{ fontSize: 14, color: "#0f172a" }}>{roleLabel}</strong>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0" }}>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={16} style={{ color: "#16a34a" }} /> Account Status
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", background: "#f0fdf4", padding: "3px 10px", borderRadius: 6, border: "1px solid #bbf7d0" }}>
                Active & Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default RoleProfile
