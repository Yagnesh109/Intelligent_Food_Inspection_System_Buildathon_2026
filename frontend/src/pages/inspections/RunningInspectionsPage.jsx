import React, { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

function RunningInspectionsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [running, setRunning] = useState(null)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const loadRunning = () => {
    setError("")
    api
      .get("/api/inspections")
      .then((response) => setRunning(response.data || []))
      .catch(() => setError("Running inspections could not be loaded."))
  }

  useEffect(() => {
    loadRunning()
  }, [])

  // Filter running inspections
  const filteredInspections = useMemo(() => {
    if (!running) return []
    return running.filter((item) => {
      const name = item.restaurant_data?.["Restaurant Name"] || item.restaurant || ""
      const id = item.inspection_id || ""
      const city = item.restaurant_data?.City || item.location || ""
      const matchesSearch = `${name} ${id} ${city}`.toLowerCase().includes(search.toLowerCase())

      const normStatus = (item.status || "").toLowerCase().trim()
      let matchesStatus = true
      if (statusFilter === "scheduled") {
        matchesStatus = normStatus === "scheduled" || normStatus === "assigned"
      } else if (statusFilter === "progress") {
        matchesStatus = normStatus === "in progress" || normStatus === "in_progress" || normStatus === "active"
      } else if (statusFilter === "completed") {
        matchesStatus = ["completed", "resolved", "action taken"].includes(normStatus)
      }

      return matchesSearch && matchesStatus
    })
  }, [running, search, statusFilter])

  // Metric counts
  const totalCount = running?.length || 0
  const scheduledCount = running?.filter((i) => ["scheduled", "assigned"].includes((i.status || "").toLowerCase().trim())).length || 0
  const inProgressCount = running?.filter((i) => ["in progress", "in_progress", "active"].includes((i.status || "").toLowerCase().trim())).length || 0
  const completedCount = running?.filter((i) => ["completed", "resolved", "action taken"].includes((i.status || "").toLowerCase().trim())).length || 0

  const getStatusBadge = (status) => {
    const norm = (status || "").toLowerCase().trim()
    if (norm === "scheduled" || norm === "assigned") {
      return (
        <span
          style={{
            background: "#eff6ff",
            color: "#1d4ed8",
            border: "1px solid #bfdbfe",
            fontSize: 12,
            fontWeight: 700,
            padding: "5px 12px",
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Clock size={13} /> Scheduled
        </span>
      )
    }
    if (norm === "in progress" || norm === "in_progress" || norm === "active") {
      return (
        <span
          style={{
            background: "#fff7ed",
            color: "#c2410c",
            border: "1px solid #ffedd5",
            fontSize: 12,
            fontWeight: 700,
            padding: "5px 12px",
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Wrench size={13} /> In Progress
        </span>
      )
    }
    if (["completed", "resolved", "action taken"].includes(norm)) {
      return (
        <span
          style={{
            background: "#f0fdf4",
            color: "#15803d",
            border: "1px solid #bbf7d0",
            fontSize: 12,
            fontWeight: 700,
            padding: "5px 12px",
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <ShieldCheck size={13} /> Completed
        </span>
      )
    }
    return (
      <span style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999 }}>
        {status}
      </span>
    )
  }

  if (!running && !error) return <Loading />

  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px", fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Top Back Navigation */}
      <div style={{ marginBottom: 16 }}>
        <Link
          to={user?.role === "inspector" ? "/assigned" : "/admin"}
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

      {/* Header Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          padding: "24px",
          background: "#ffffff",
          borderRadius: 14,
          border: "1px solid #e2e8f0",
          marginBottom: 24,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <div>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#2563eb", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {isAdmin ? "Admin Inspection Console" : "Inspection Operations Queue"}
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0 6px 0", color: "#0f172a", letterSpacing: "-0.02em" }}>
            Running & Active Inspections
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
            Monitor scheduled visits, inspector assignments, and field audit progress.
          </p>
        </div>

        <Link
          to="/create-inspection"
          style={{
            background: "#2563eb",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
          }}
        >
          <CalendarPlus size={16} /> Schedule Inspection
        </Link>
      </div>

      {/* Metrics Summary Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#eff6ff", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Total Inspections</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{totalCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#eff6ff", color: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Clock size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Scheduled</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{scheduledCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#fff7ed", color: "#ea580c", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Wrench size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>In Progress</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{inProgressCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#f0fdf4", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Completed</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{completedCount}</strong>
          </div>
        </div>
      </div>

      {/* Search and Status Filters */}
      <div
        style={{
          display: "flex",
          gap: 14,
          marginBottom: 24,
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#ffffff",
          padding: "14px 18px",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 260 }}>
          <Search size={18} style={{ color: "#64748b" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inspection ID, establishment, or city..."
            style={{ border: "none", outline: "none", width: "100%", fontSize: 14, color: "#0f172a", background: "transparent" }}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setStatusFilter("all")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "all" ? "1px solid #2563eb" : "1px solid #e2e8f0",
              background: statusFilter === "all" ? "#eff6ff" : "#ffffff",
              color: statusFilter === "all" ? "#2563eb" : "#475569",
              cursor: "pointer",
            }}
          >
            All Queue
          </button>
          <button
            onClick={() => setStatusFilter("scheduled")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "scheduled" ? "1px solid #1d4ed8" : "1px solid #e2e8f0",
              background: statusFilter === "scheduled" ? "#eff6ff" : "#ffffff",
              color: statusFilter === "scheduled" ? "#1d4ed8" : "#475569",
              cursor: "pointer",
            }}
          >
            Scheduled
          </button>
          <button
            onClick={() => setStatusFilter("progress")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "progress" ? "1px solid #ea580c" : "1px solid #e2e8f0",
              background: statusFilter === "progress" ? "#fff7ed" : "#ffffff",
              color: statusFilter === "progress" ? "#ea580c" : "#475569",
              cursor: "pointer",
            }}
          >
            In Progress
          </button>
          <button
            onClick={() => setStatusFilter("completed")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "completed" ? "1px solid #16a34a" : "1px solid #e2e8f0",
              background: statusFilter === "completed" ? "#f0fdf4" : "#ffffff",
              color: statusFilter === "completed" ? "#16a34a" : "#475569",
              cursor: "pointer",
            }}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Running Inspections List */}
      {error ? (
        <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", padding: "20px", borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "#b91c1c", margin: "0 0 12px 0", fontSize: 14 }}>{error}</p>
          <button
            onClick={loadRunning}
            style={{ background: "#ffffff", border: "1px solid #cbd5e1", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <RefreshCw size={14} /> Retry Loading
          </button>
        </div>
      ) : filteredInspections.length === 0 ? (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "48px 24px", textAlign: "center" }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#f1f5f9", color: "#64748b", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <AlertCircle size={28} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 6px 0" }}>
            No running inspections
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            {search || statusFilter !== "all"
              ? "No active inspections match your search or status filter."
              : "Scheduled field inspections will appear here once dispatched."}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {filteredInspections.map((inspection) => {
            const restName = inspection.restaurant_data?.["Restaurant Name"] || inspection.restaurant || "Food Establishment"
            const locationStr = inspection.restaurant_data?.City || inspection.location || "Solapur"
            const dateStr = inspection.scheduled_date || inspection.assigned_date || "Today"
            const timeStr = inspection.scheduled_time || "Scheduled"

            return (
              <article
                key={inspection.inspection_id || inspection.id}
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 14,
                  padding: "22px 24px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
                }}
              >
                {/* Header Row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: "#2563eb",
                          background: "#eff6ff",
                          padding: "3px 10px",
                          borderRadius: 6,
                          border: "1px solid #bfdbfe",
                        }}
                      >
                        {inspection.inspection_id}
                      </span>
                      <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={13} /> {dateStr} at {timeStr}
                      </span>
                    </div>

                    <h2 style={{ fontSize: 19, fontWeight: 800, color: "#0f172a", margin: "4px 0 2px 0" }}>
                      {restName}
                    </h2>

                    <p style={{ fontSize: 13, color: "#475569", margin: 0, display: "flex", alignItems: "center", gap: 5 }}>
                      <MapPin size={14} style={{ color: "#0284c7" }} /> {locationStr}
                    </p>
                  </div>

                  {getStatusBadge(inspection.status)}
                </div>

                {/* Footer Metadata & Action Link */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <UserRound size={14} style={{ color: "#2563eb" }} />
                      {inspection.inspector_ids?.length || 1} Inspector(s) Assigned
                    </span>
                    <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <ShieldCheck size={14} style={{ color: "#16a34a" }} />
                      {inspection.checklist?.length || 8} Checklist Tasks
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Link
                      to={`/complaints/${inspection.complaint_id || inspection.inspection_id}`}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 600,
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#334155",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      View Timeline →
                    </Link>

                    {user?.role === "inspector" && (
                      <Link
                        to={`/active?taskId=${inspection.inspection_id}`}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 700,
                          border: "none",
                          background: "#2563eb",
                          color: "#ffffff",
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        Conduct Audit →
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default RunningInspectionsPage
