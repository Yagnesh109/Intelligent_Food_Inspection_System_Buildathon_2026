import React, { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileImage,
  MapPin,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  CalendarPlus,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

function Complaints() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState(null)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const loadComplaints = () => {
    setError("")
    api
      .get("/api/complaints")
      .then((response) => setComplaints(response.data || []))
      .catch((requestError) =>
        setError(requestError.response?.data?.detail || "Complaints could not be loaded from Supabase.")
      )
  }

  useEffect(() => {
    loadComplaints()
  }, [])

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    if (!complaints) return []
    return complaints.filter((item) => {
      const name = item.restaurant_data?.restaurant_name || item.restaurant_data?.["Restaurant Name"] || item.establishment_name || ""
      const id = item.complaint_id || ""
      const city = item.restaurant_data?.city || item.restaurant_data?.City || ""
      const matchesSearch = `${name} ${id} ${city}`.toLowerCase().includes(search.toLowerCase())

      const normStatus = (item.status || "").toLowerCase().trim()
      let matchesStatus = true
      if (statusFilter === "review") {
        matchesStatus = ["review", "under review"].includes(normStatus)
      } else if (statusFilter === "inspection") {
        matchesStatus = ["under inspection", "under_inspection", "inspection"].includes(normStatus)
      } else if (statusFilter === "resolved") {
        matchesStatus = ["resolved", "completed", "action taken", "action_taken"].includes(normStatus)
      }

      return matchesSearch && matchesStatus
    })
  }, [complaints, search, statusFilter])

  // Summary counts
  const totalCount = complaints?.length || 0
  const reviewCount =
    complaints?.filter((c) => ["review", "under review"].includes((c.status || "").toLowerCase().trim())).length || 0
  const inspectionCount =
    complaints?.filter((c) =>
      ["under inspection", "under_inspection", "inspection"].includes((c.status || "").toLowerCase().trim())
    ).length || 0
  const resolvedCount =
    complaints?.filter((c) =>
      ["resolved", "completed", "action taken", "action_taken"].includes((c.status || "").toLowerCase().trim())
    ).length || 0

  const getStatusBadge = (status) => {
    const norm = (status || "").toLowerCase().trim()
    if (norm === "review" || norm === "under review") {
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
          <Clock size={13} /> Under Review
        </span>
      )
    }
    if (norm === "under inspection" || norm === "under_inspection") {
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
          <ShieldAlert size={13} /> Inspection Scheduled
        </span>
      )
    }
    if (["action taken", "action_taken", "resolved", "completed"].includes(norm)) {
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
          <CheckCircle2 size={13} /> Action Enforced
        </span>
      )
    }
    return (
      <span style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999 }}>
        {status}
      </span>
    )
  }

  if (!complaints && !error) return <Loading />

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
            Inspection Operations Console
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0 6px 0", color: "#0f172a", letterSpacing: "-0.02em" }}>
            Civilian Complaint Directory
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
            Screen public food safety reports, prioritize hazard risks, and dispatch field inspections.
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
            <MessageSquarePlus size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Total Reports</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{totalCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#fff7ed", color: "#ea580c", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Clock size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Under Review</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{reviewCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#eff6ff", color: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Scheduled</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{inspectionCount}</strong>
          </div>
        </div>

        <div style={{ background: "#ffffff", padding: "16px 20px", borderRadius: 12, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "#f0fdf4", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block" }}>Resolved & Actioned</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{resolvedCount}</strong>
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
            placeholder="Search complaint ID, establishment name, or city..."
            style={{
              border: "none",
              outline: "none",
              width: "100%",
              fontSize: 14,
              color: "#0f172a",
              background: "transparent",
            }}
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
            All Reports
          </button>
          <button
            onClick={() => setStatusFilter("review")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "review" ? "1px solid #ea580c" : "1px solid #e2e8f0",
              background: statusFilter === "review" ? "#fff7ed" : "#ffffff",
              color: statusFilter === "review" ? "#ea580c" : "#475569",
              cursor: "pointer",
            }}
          >
            Under Review
          </button>
          <button
            onClick={() => setStatusFilter("inspection")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "inspection" ? "1px solid #1d4ed8" : "1px solid #e2e8f0",
              background: statusFilter === "inspection" ? "#eff6ff" : "#ffffff",
              color: statusFilter === "inspection" ? "#1d4ed8" : "#475569",
              cursor: "pointer",
            }}
          >
            Inspection Scheduled
          </button>
          <button
            onClick={() => setStatusFilter("resolved")}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: statusFilter === "resolved" ? "1px solid #16a34a" : "1px solid #e2e8f0",
              background: statusFilter === "resolved" ? "#f0fdf4" : "#ffffff",
              color: statusFilter === "resolved" ? "#16a34a" : "#475569",
              cursor: "pointer",
            }}
          >
            Resolved
          </button>
        </div>
      </div>

      {/* Complaints List Cards */}
      {error ? (
        <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", padding: "20px", borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "#b91c1c", margin: "0 0 12px 0", fontSize: 14 }}>{error}</p>
          <button
            onClick={loadComplaints}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              padding: "6px 14px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <RefreshCw size={14} /> Retry Loading
          </button>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 14,
            padding: "48px 24px",
            textAlign: "center",
          }}
        >
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#f1f5f9", color: "#64748b", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <AlertCircle size={28} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 6px 0" }}>
            No complaints found
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            {search || statusFilter !== "all"
              ? "No civilian reports match your search or filter criteria."
              : "No civilian reports have been logged in the inspection queue yet."}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {filteredComplaints.map((complaint) => {
            const restName =
              complaint.restaurant_data?.restaurant_name ||
              complaint.restaurant_data?.["Restaurant Name"] ||
              complaint.establishment_name ||
              "Food Establishment"

            const locationStr =
              complaint.restaurant_data?.city || complaint.restaurant_data?.address
                ? `${complaint.restaurant_data?.city || ""} · ${complaint.restaurant_data?.address || ""}`
                : "Solapur"

            const createdDate = complaint.created_at
              ? new Date(complaint.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Recently submitted"

            return (
              <article
                key={complaint.complaint_id || complaint.id}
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
                          letterSpacing: "0.02em",
                        }}
                      >
                        {complaint.complaint_id}
                      </span>

                      <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={13} /> {createdDate}
                      </span>
                    </div>

                    <h2 style={{ fontSize: 19, fontWeight: 800, color: "#0f172a", margin: "4px 0 2px 0" }}>
                      {restName}
                    </h2>

                    <p style={{ fontSize: 13, color: "#475569", margin: 0, display: "flex", alignItems: "center", gap: 5 }}>
                      <MapPin size={14} style={{ color: "#0284c7" }} /> {locationStr}
                    </p>
                  </div>

                  {getStatusBadge(complaint.status)}
                </div>

                {/* Complaint Context */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: "14px 16px",
                    marginBottom: 16,
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: 4 }}>
                    Reported Hazard Details
                  </span>
                  <p style={{ margin: 0, fontSize: 14, color: "#1e293b", lineHeight: 1.5 }}>
                    {complaint.context || complaint.description || "Food safety issue reported for inspection screening."}
                  </p>
                </div>

                {/* Footer Action Buttons */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <FileImage size={14} style={{ color: "#64748b" }} />
                    {complaint.evidence?.length || 0} Evidence Photos
                  </span>

                  <div style={{ display: "flex", gap: 10 }}>
                    <Link
                      to={`/complaint-details/${complaint.complaint_id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        window.location.href = `/complaints/${complaint.complaint_id}`
                      }}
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
                        gap: 6,
                      }}
                    >
                      View Report →
                    </Link>

                    <Link
                      to={`/create-inspection?complaintId=${complaint.complaint_id}`}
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
                      <CalendarPlus size={15} /> Schedule Inspection
                    </Link>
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

export default Complaints
