import React, { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileImage,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Building2,
  FileText,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

function ComplaintDetails() {
  const { complaintId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState("")

  const isCivilian = user?.role === "civilian"

  const loadComplaint = () => {
    setError("")
    api
      .get(`/api/complaints/${complaintId}`)
      .then((response) => setComplaint(response.data))
      .catch((requestError) =>
        setError(requestError.response?.data?.detail || "Complaint details could not be loaded.")
      )
  }

  useEffect(() => {
    loadComplaint()
  }, [complaintId])

  const updateStatus = async (status) => {
    setSaving(status)
    setError("")
    try {
      const response = await api.patch(`/api/complaints/${complaintId}/status`, { status })
      setComplaint(response.data)
      if (status === "under inspection") navigate(`/inspections?complaintId=${complaintId}`)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Complaint status could not be updated.")
    } finally {
      setSaving("")
    }
  }

  if (!complaint && !error) return <Loading />

  if (error && !complaint) {
    return (
      <section style={{ padding: "32px 24px", maxWidth: 900, margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
        <Link
          to={isCivilian ? "/my-complaints" : "/complaints"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 14,
            fontWeight: 600,
            color: "#2563eb",
            textDecoration: "none",
            marginBottom: 20,
          }}
        >
          <ArrowLeft size={16} /> {isCivilian ? "Back to My Complaints" : "Back to Complaints"}
        </Link>
        <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", padding: "24px", borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "#b91c1c", margin: "0 0 12px 0", fontSize: 14, fontWeight: 600 }}>{error}</p>
          <button
            onClick={loadComplaint}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              padding: "8px 16px",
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
      </section>
    )
  }

  const restaurant = complaint.restaurant_data || {}
  const statusNorm = (complaint.status || "").toLowerCase()

  // Timeline steps status evaluation
  const isStep1Done = true
  const isStep2Done = ["review", "under inspection", "action taken", "resolved", "completed"].includes(statusNorm)
  const isStep3Done = ["under inspection", "action taken", "resolved", "completed"].includes(statusNorm)
  const isStep4Done = ["action taken", "resolved", "completed"].includes(statusNorm)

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
    <section style={{ padding: "32px 24px", maxWidth: 1000, margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      {/* Top Back Navigation Link */}
      <div style={{ marginBottom: 20 }}>
        <Link
          to={isCivilian ? "/my-complaints" : "/complaints"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 14,
            fontWeight: 600,
            color: "#2563eb",
            textDecoration: "none",
          }}
        >
          <ArrowLeft size={16} /> {isCivilian ? "Back to My Complaints" : "Back to Complaints List"}
        </Link>
      </div>

      {/* Main Header Card */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: "28px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          marginBottom: 24,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "#2563eb",
                  background: "#eff6ff",
                  padding: "4px 12px",
                  borderRadius: 6,
                  border: "1px solid #bfdbfe",
                }}
              >
                {complaint.complaint_id}
              </span>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Calendar size={14} /> {createdDate}
              </span>
            </div>

            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
              {restaurant.restaurant_name || restaurant["Restaurant Name"] || "Food Establishment"}
            </h1>

            <p style={{ fontSize: 14, color: "#475569", margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
              <MapPin size={15} style={{ color: "#0284c7" }} />
              {restaurant.city ? `${restaurant.city} · ${restaurant.address || ""}` : "Location registered"}
            </p>
          </div>

          <div>
            {statusNorm === "review" && (
              <span style={{ background: "#fff7ed", color: "#c2410c", border: "1px solid #ffedd5", fontSize: 13, fontWeight: 700, padding: "6px 14px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Clock size={14} /> Under Review
              </span>
            )}
            {statusNorm === "under inspection" && (
              <span style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", fontSize: 13, fontWeight: 700, padding: "6px 14px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldAlert size={14} /> Inspection Scheduled
              </span>
            )}
            {["action taken", "resolved", "completed"].includes(statusNorm) && (
              <span style={{ background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0", fontSize: 13, fontWeight: 700, padding: "6px 14px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={14} /> Action Enforced
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Live Complaint Progress Timeline */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: "28px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 4px 0" }}>
          Complaint Resolution Timeline
        </h2>
        <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 24px 0" }}>
          Track real-time progress and official food safety authority inspection updates.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Timeline Step 1 */}
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: isStep1Done ? "#16a34a" : "#f1f5f9",
                  color: isStep1Done ? "#ffffff" : "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                <CheckCircle2 size={20} />
              </div>
              <div style={{ width: 2, height: "100%", minHeight: 28, background: isStep2Done ? "#16a34a" : "#e2e8f0", marginTop: 4 }} />
            </div>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                1. Complaint Registered & AI Verified
              </h3>
              <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.5 }}>
                Hazard report submitted successfully. Verification completed and logged in database under ID{" "}
                <strong>{complaint.complaint_id}</strong>.
              </p>
            </div>
          </div>

          {/* Timeline Step 2 */}
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: isStep2Done ? (statusNorm === "review" ? "#2563eb" : "#16a34a") : "#f1f5f9",
                  color: isStep2Done ? "#ffffff" : "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {statusNorm === "review" ? <Clock size={20} /> : <CheckCircle2 size={20} />}
              </div>
              <div style={{ width: 2, height: "100%", minHeight: 28, background: isStep3Done ? "#16a34a" : "#e2e8f0", marginTop: 4 }} />
            </div>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                2. Health Authority Review & Risk Screening
              </h3>
              <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.5 }}>
                {isStep2Done
                  ? "Food safety officers reviewed report details and computed establishment priority score."
                  : "Pending review by designated food safety officer."}
              </p>
            </div>
          </div>

          {/* Timeline Step 3 */}
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: isStep3Done ? (statusNorm === "under inspection" ? "#2563eb" : "#16a34a") : "#f1f5f9",
                  color: isStep3Done ? "#ffffff" : "#94a3b8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {statusNorm === "under inspection" ? <ShieldAlert size={20} /> : <CheckCircle2 size={20} />}
              </div>
              <div style={{ width: 2, height: "100%", minHeight: 28, background: isStep4Done ? "#16a34a" : "#e2e8f0", marginTop: 4 }} />
            </div>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                3. On-Site Inspection Dispatched
              </h3>
              <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.5 }}>
                {isStep3Done
                  ? "Food safety inspector assigned to conduct physical audit of restaurant kitchen & sanitation."
                  : "Awaiting inspection assignment based on authority queue."}
              </p>
            </div>
          </div>

          {/* Timeline Step 4 */}
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: isStep4Done ? "#16a34a" : "#f1f5f9",
                  color: isStep4Done ? "#ffffff" : "#94a3b8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                <ShieldCheck size={20} />
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                4. Inspection Resolution & Regulatory Enforcement
              </h3>
              <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.5 }}>
                {isStep4Done
                  ? "Inspection complete! Corrective measures and compliance standards successfully enforced."
                  : "Final resolution will be issued upon completion of field inspection."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Complaint Content & Context Details */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginBottom: 24 }}>
        {/* Reported Description */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <FileText size={18} style={{ color: "#2563eb" }} />
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Reported Hazard Context
            </h3>
          </div>
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "16px", borderRadius: 10 }}>
            <p style={{ margin: 0, fontSize: 14, color: "#1e293b", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {complaint.context || complaint.description || "Food safety concern logged for inspection review."}
            </p>
          </div>
        </div>

        {/* Establishment Info Snapshot */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Building2 size={18} style={{ color: "#2563eb" }} />
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Establishment Snapshot
            </h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "#64748b", fontWeight: 600 }}>Establishment</span>
              <strong style={{ color: "#0f172a" }}>{restaurant.restaurant_name || "N/A"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "#64748b", fontWeight: 600 }}>City</span>
              <strong style={{ color: "#0f172a" }}>{restaurant.city || "Solapur"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "#64748b", fontWeight: 600 }}>Locality</span>
              <strong style={{ color: "#0f172a" }}>{restaurant.locality || "N/A"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#64748b", fontWeight: 600 }}>Address</span>
              <strong style={{ color: "#0f172a", maxWidth: 200, textAlign: "right" }}>{restaurant.address || "N/A"}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Evidence Attachments */}
      {complaint.evidence && complaint.evidence.length > 0 && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <FileImage size={18} style={{ color: "#2563eb" }} />
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Attached Photographic Evidence ({complaint.evidence.length})
            </h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
            {complaint.evidence.map((item, idx) => (
              <figure
                key={idx}
                style={{
                  margin: 0,
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "#f8fafc",
                }}
              >
                <img
                  src={item.data || item.url}
                  alt={item.filename || `Evidence ${idx + 1}`}
                  style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }}
                />
                <figcaption style={{ padding: "8px 10px", fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                  {item.filename || `Evidence Photo ${idx + 1}`}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Authority Actions Bar (HIDDEN for civilian accounts, visible ONLY for admin/inspectors) */}
      {!isCivilian && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <h3 style={{ fontSize: 15, fontWeight: 800, color: "#0f172a", margin: "0 0 12px 0" }}>
            Authority Management Actions
          </h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => updateStatus("action taken")}
              disabled={Boolean(saving) || complaint.status === "action taken"}
              style={{
                background: "#f1f5f9",
                color: "#334155",
                border: "1px solid #cbd5e1",
                padding: "10px 18px",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <CheckCircle2 size={16} /> {saving === "action taken" ? "Saving..." : "Take Action & Enforce"}
            </button>
            <button
              type="button"
              onClick={() => updateStatus("under inspection")}
              disabled={Boolean(saving) || complaint.status === "under inspection"}
              style={{
                background: "#2563eb",
                color: "#ffffff",
                border: "none",
                padding: "10px 18px",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <RefreshCw size={16} /> {saving === "under inspection" ? "Saving..." : "Schedule Inspection"}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default ComplaintDetails
