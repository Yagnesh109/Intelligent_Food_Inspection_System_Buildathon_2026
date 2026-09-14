import React, { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Info,
  MapPin,
  Megaphone,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"
import "../../styles/inspector.css"

function PriorityInspectionQueue() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [expandedId, setExpandedId] = useState(null)

  const loadPriorityQueue = () => {
    setError("")
    api
      .get("/api/ai/priority-queue")
      .then((res) => setData(res.data))
      .catch(() => setError("Priority inspection queue could not be loaded."))
  }

  useEffect(() => {
    loadPriorityQueue()
  }, [])

  // Filter records
  const filteredRecords = useMemo(() => {
    if (!data?.records) return []
    return data.records.filter((item) => {
      const name = item.restaurant_name || ""
      const city = item.city || ""
      const address = item.address || ""
      const matchesSearch = `${name} ${city} ${address}`.toLowerCase().includes(search.toLowerCase())

      const level = (item.priority_level || "").toLowerCase()
      let matchesFilter = true
      if (priorityFilter === "emergency") matchesFilter = level === "emergency"
      else if (priorityFilter === "high") matchesFilter = level === "high"
      else if (priorityFilter === "medium") matchesFilter = level === "medium"

      return matchesSearch && matchesFilter
    })
  }, [data, search, priorityFilter])

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  if (!data && !error) return <Loading />

  return (
    <div className="inspector-page">
      {/* Top Back Navigation */}
      <div style={{ marginBottom: 16 }}>
        <Link
          to="/manager"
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
          <ArrowLeft size={16} /> Return to Manager Dashboard
        </Link>
      </div>

      {/* Page Header */}
      <div className="inspector-page-header">
        <div>
          <span className="inspector-badge-pill" style={{ background: "#fef2f2", borderColor: "#fecdd3", color: "#dc2626", marginBottom: 6 }}>
            Critical Risk Scoring & Explainability
          </span>
          <h1>Priority Inspection Queue (Top 5)</h1>
          <p>Top 5 critical risk establishments requiring immediate manager action based on real-time database records.</p>
        </div>

        <Link
          to="/create-inspection"
          style={{
            background: "#dc2626",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            boxShadow: "0 4px 12px rgba(220, 38, 38, 0.25)",
          }}
        >
          <CalendarPlus size={16} /> Schedule Inspection
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="inspector-stats-grid">
        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">Emergency Priority</span>
            <div className="stat-icon-wrapper" style={{ background: "#fef2f2", color: "#dc2626" }}>
              <Flame size={20} />
            </div>
          </div>
          <div className="stat-card-item-value" style={{ color: "#dc2626" }}>{data?.emergency_count || 0}</div>
        </div>

        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">High Priority</span>
            <div className="stat-icon-wrapper" style={{ background: "#fff7ed", color: "#ea580c" }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="stat-card-item-value" style={{ color: "#ea580c" }}>{data?.high_count || 0}</div>
        </div>

        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">Top Priority Queue</span>
            <div className="stat-icon-wrapper" style={{ background: "#eff6ff", color: "#2563eb" }}>
              <ShieldAlert size={20} />
            </div>
          </div>
          <div className="stat-card-item-value" style={{ color: "#0f172a" }}>{data?.total_priority_count || 0} / 5</div>
        </div>
      </div>

      {/* Search and Priority Toolbar */}
      <div className="inspector-toolbar">
        <div className="toolbar-search" style={{ flex: 1, minWidth: 260 }}>
          <Search size={16} style={{ color: "#64748b" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search establishment name, city, or address..."
            style={{ border: "none", outline: "none", width: "100%", fontSize: 13, color: "#0f172a", background: "transparent" }}
          />
        </div>

        <div className="toolbar-filter-group">
          <button
            onClick={() => setPriorityFilter("all")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: priorityFilter === "all" ? "1px solid #2563eb" : "1px solid #e2e8f0",
              background: priorityFilter === "all" ? "#eff6ff" : "#ffffff",
              color: priorityFilter === "all" ? "#2563eb" : "#475569",
              cursor: "pointer",
            }}
          >
            All Priority Queue
          </button>
          <button
            onClick={() => setPriorityFilter("emergency")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: priorityFilter === "emergency" ? "1px solid #dc2626" : "1px solid #e2e8f0",
              background: priorityFilter === "emergency" ? "#fef2f2" : "#ffffff",
              color: priorityFilter === "emergency" ? "#dc2626" : "#475569",
              cursor: "pointer",
            }}
          >
            Emergency Priority
          </button>
          <button
            onClick={() => setPriorityFilter("high")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: priorityFilter === "high" ? "1px solid #ea580c" : "1px solid #e2e8f0",
              background: priorityFilter === "high" ? "#fff7ed" : "#ffffff",
              color: priorityFilter === "high" ? "#ea580c" : "#475569",
              cursor: "pointer",
            }}
          >
            High Priority
          </button>
        </div>
      </div>

      {/* Priority Cards List */}
      {error ? (
        <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", padding: "20px", borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "#b91c1c", margin: "0 0 12px 0", fontSize: 14 }}>{error}</p>
          <button
            onClick={loadPriorityQueue}
            style={{ background: "#ffffff", border: "1px solid #cbd5e1", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <RefreshCw size={14} /> Retry Loading
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "48px 24px", textAlign: "center" }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#f1f5f9", color: "#64748b", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <AlertCircle size={28} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 6px 0" }}>
            No priority items found
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            No establishments match your search or filter criteria.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {filteredRecords.map((item, index) => {
            const isEmergency = item.priority_level === "Emergency"
            const isHigh = item.priority_level === "High"
            const isExpanded = expandedId === item.id || index < 3 // Expand top 3 by default

            return (
              <article
                key={item.id}
                style={{
                  background: "#ffffff",
                  border: isEmergency ? "1px solid #fca5a5" : "1px solid #e2e8f0",
                  borderRadius: 14,
                  padding: "22px 24px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
                }}
              >
                {/* Card Header Row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    {/* Critical Score Pill */}
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: 10,
                        background: isEmergency ? "#fef2f2" : isHigh ? "#fff7ed" : "#eff6ff",
                        border: isEmergency ? "1px solid #fecdd3" : isHigh ? "1px solid #ffedd5" : "1px solid #bfdbfe",
                        textAlign: "center",
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 800, color: isEmergency ? "#dc2626" : isHigh ? "#ea580c" : "#2563eb", textTransform: "uppercase", display: "block" }}>
                        Risk Score
                      </span>
                      <strong style={{ fontSize: 22, fontWeight: 800, color: isEmergency ? "#dc2626" : isHigh ? "#ea580c" : "#2563eb" }}>
                        {item.critical_score}/100
                      </strong>
                    </div>

                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: isEmergency ? "#dc2626" : isHigh ? "#ea580c" : "#2563eb", background: isEmergency ? "#fef2f2" : isHigh ? "#fff7ed" : "#eff6ff", padding: "2px 8px", borderRadius: 6 }}>
                          Rank #{index + 1} · {item.priority_level} Priority
                        </span>
                        <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                          ID: {item.restaurant_id}
                        </span>
                      </div>

                      <h2 style={{ fontSize: 19, fontWeight: 800, color: "#0f172a", margin: "2px 0" }}>
                        {item.restaurant_name}
                      </h2>

                      <p style={{ fontSize: 13, color: "#475569", margin: 0, display: "flex", alignItems: "center", gap: 5 }}>
                        <MapPin size={14} style={{ color: "#0284c7" }} /> {item.city} · {item.address}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      style={{ background: "#ffffff", border: "1px solid #cbd5e1", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Why Priority?
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/create-inspection?complaintId=${item.id}`)}
                      style={{
                        background: isEmergency ? "#dc2626" : "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <CalendarPlus size={15} /> Schedule Priority Inspection
                    </button>
                  </div>
                </div>

                {/* Expandable AI Explainability Points Box */}
                {isExpanded && (
                  <div
                    style={{
                      background: isEmergency ? "#fff5f5" : "#f8fafc",
                      border: isEmergency ? "1px solid #fecdd3" : "1px solid #e2e8f0",
                      borderRadius: 10,
                      padding: "16px 18px",
                      marginTop: 14,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <Sparkles size={16} style={{ color: isEmergency ? "#dc2626" : "#2563eb" }} />
                      <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                        AI Priority Justification & Explainability Points:
                      </span>
                    </div>

                    <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, fontSize: 13.5, color: "#1e293b", lineHeight: 1.5 }}>
                      {item.explainability_points.map((point, pIdx) => (
                        <li key={pIdx}>
                          <strong>{point.split(":")[0]}:</strong>{point.substring(point.indexOf(":") + 1)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default PriorityInspectionQueue
