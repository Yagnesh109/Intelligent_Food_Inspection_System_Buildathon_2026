import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Flame,
  Megaphone,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import Loading from "../../components/Loading"
import RiskBadge from "../../components/RiskBadge"
import api from "../../services/api"

function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([])
  const [totalEstablishmentsCount, setTotalEstablishmentsCount] = useState(0)
  const [complaints, setComplaints] = useState([])
  const [inspections, setInspections] = useState([])
  const [priorityQueue, setPriorityQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadData = async () => {
    setLoading(true)
    setError("")
    try {
      const [restRes, compRes, inspRes, prioRes] = await Promise.allSettled([
        api.get("/api/restaurants?limit=100"),
        api.get("/api/complaints"),
        api.get("/api/inspections"),
        api.get("/api/ai/priority-queue"),
      ])

      if (restRes.status === "fulfilled") {
        const resData = restRes.value.data || {}
        const records = resData.records || (Array.isArray(resData) ? resData : [])
        setRestaurants(records)
        setTotalEstablishmentsCount(resData.total || records.length || 0)
      }

      if (compRes.status === "fulfilled") {
        setComplaints(compRes.value.data || [])
      }

      if (inspRes.status === "fulfilled") {
        setInspections(inspRes.value.data || [])
      }

      if (prioRes.status === "fulfilled") {
        setPriorityQueue(prioRes.value.data?.records || [])
      }
    } catch (err) {
      console.error("Admin dashboard data fetch error:", err)
      setError("Failed to load live database records.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) return <Loading />
  if (error) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p className="data-error" style={{ color: "#dc2626", marginBottom: 12 }}>{error}</p>
        <button
          onClick={loadData}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
            background: "#ffffff",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 13,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <RefreshCw size={14} /> Retry Loading
        </button>
      </div>
    )
  }

  // Real Database Summary Metrics
  const totalEstablishments = totalEstablishmentsCount || restaurants.length
  const totalComplaints = complaints.length
  const totalInspections = inspections.length
  const emergencyCount = priorityQueue.filter((p) => p.priority_level === "Emergency").length
  const highRiskCount = priorityQueue.filter((p) => p.priority_level === "High" || p.priority_level === "Emergency").length
  const activeInspectionsCount = inspections.filter((i) => {
    const s = (i.status || "").toLowerCase().trim()
    return s.includes("schedul") || s.includes("progress") || s.includes("inspect") || s.includes("pend")
  }).length

  // TOP 5 HIGH-RISK ESTABLISHMENTS ONLY
  const top5HighRisk = priorityQueue.slice(0, 5)

  // Risk Level Breakdown
  const riskCounts = {
    Emergency: priorityQueue.filter((p) => p.priority_level === "Emergency").length,
    High: priorityQueue.filter((p) => p.priority_level === "High").length,
    Medium: priorityQueue.filter((p) => p.priority_level === "Medium").length,
    Low: Math.max(0, totalEstablishments - highRiskCount - priorityQueue.filter((p) => p.priority_level === "Medium").length),
  }

  return (
    <section className="admin-dashboard">
      {/* Dashboard Page Header */}
      <div className="dashboard-page-header">
        <div>
          <p className="details-eyebrow">System Database Control</p>
          <h1>Food Safety Admin Dashboard</h1>
          <p>Real-time database records across registered establishments, civilian complaints, and priority audit queues.</p>
        </div>
        <span className="dashboard-live-status">
          <span /> Live Supabase Database
        </span>
      </div>

      {/* Metrics Summary Grid */}
      <div className="dashboard-summary-grid">
        <div className="summary-card">
          <div className="dashboard-summary-icon">
            <Building2 size={18} />
          </div>
          <span>Total Establishments</span>
          <strong>{totalEstablishments}</strong>
        </div>

        <div className="summary-card">
          <div className="dashboard-summary-icon dashboard-summary-icon--action">
            <Megaphone size={18} />
          </div>
          <span>Civilian Complaints</span>
          <strong>{totalComplaints}</strong>
        </div>

        <div className="summary-card">
          <div className="dashboard-summary-icon">
            <ClipboardList size={18} />
          </div>
          <span>Total Inspections</span>
          <strong>{totalInspections}</strong>
        </div>

        <div className="summary-card dashboard-summary--risk">
          <div className="dashboard-summary-icon dashboard-summary-icon--danger">
            <Flame size={18} />
          </div>
          <span>Emergency Risk Queue</span>
          <strong>{emergencyCount}</strong>
        </div>

        <div className="summary-card dashboard-summary--actions">
          <div className="dashboard-summary-icon dashboard-summary-icon--action">
            <ClipboardCheck size={18} />
          </div>
          <span>Active Inspections</span>
          <strong>{activeInspectionsCount}</strong>
        </div>
      </div>

      {/* Section Grid: Risk Breakdown & Recent Complaints (NO ANALYTICS) */}
      <div className="dashboard-section-grid dashboard-section-grid--top">
        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Risk Level Breakdown</h2>
              <p>Real database establishments by risk classification</p>
            </div>
            <Link to="/manager/priority-queue">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="dashboard-risk-list">
            {["Emergency", "High", "Medium", "Low"].map((level) => {
              const count = riskCounts[level] || 0
              const percentage = totalEstablishments > 0 ? Math.round((count / totalEstablishments) * 100) : 0
              return (
                <div className="dashboard-risk-row" key={level}>
                  <div>
                    <span className={`dashboard-risk-dot dashboard-risk-dot--${level.toLowerCase()}`} />
                    <span>{level}</span>
                  </div>
                  <strong>{count}</strong>
                  <div className="dashboard-risk-track">
                    <span
                      className={`dashboard-risk-fill dashboard-risk-fill--${level.toLowerCase()}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Recent Database Complaints</h2>
              <p>Active citizen reports requiring audit review</p>
            </div>
            <Link to="/complaints">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="dashboard-priority-list">
            {complaints.slice(0, 4).map((c, idx) => {
              const rName =
                c.restaurant_data?.restaurant_name ||
                c.restaurant_data?.["Restaurant Name"] ||
                c.establishment_name ||
                "Establishment"
              return (
                <Link to={`/complaints/${c.complaint_id || idx}`} key={c.complaint_id || idx}>
                  <Megaphone size={16} />
                  <span>
                    {c.hazard_type || c.context?.substring(0, 40) || "Civilian Complaint"}
                    <strong>{rName} · {c.status || "Under Review"}</strong>
                  </span>
                </Link>
              )
            })}
            {complaints.length === 0 && (
              <p style={{ fontSize: 13, color: "#64748b", margin: "12px 0" }}>No active complaints recorded in database.</p>
            )}
          </div>
        </article>
      </div>

      {/* Bottom Grid: TOP 5 HIGH-RISK ESTABLISHMENTS ONLY & Quick Actions */}
      <div className="dashboard-section-grid dashboard-section-grid--bottom">
        <article className="dashboard-panel dashboard-panel--wide">
          <div className="dashboard-panel-header">
            <div>
              <h2>High-Risk Establishments (Top 5 Only)</h2>
              <p>Top 5 critical risk establishments requiring immediate manager & inspector intervention</p>
            </div>
            <Link to="/manager/priority-queue">
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="dashboard-risk-table">
            <div className="dashboard-risk-table-header">
              <span>Establishment</span>
              <span>Risk Score</span>
              <span>Primary Risk Factor</span>
              <span>Priority Level</span>
            </div>

            {top5HighRisk.map((item) => (
              <div className="dashboard-risk-table-row" key={item.id}>
                <strong>
                  {item.restaurant_name}
                  <small>{item.city} · {item.address}</small>
                </strong>
                <b>{item.critical_score}/100</b>
                <span>{item.explainability_points?.[0] || "High active complaint density."}</span>
                <RiskBadge risk={item.priority_level} />
              </div>
            ))}

            {top5HighRisk.length === 0 && (
              <div style={{ padding: "20px", textAlign: "center", color: "#64748b", fontSize: 13 }}>
                No high-risk queue items found in database.
              </div>
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>High-priority operational workflows</p>
            </div>
          </div>

          <div className="dashboard-priority-list">
            <Link to="/manager/priority-queue">
              <Flame size={16} />
              <span>
                Priority Queue
                <strong>View Top 5 Critical Risk Items</strong>
              </span>
            </Link>
            <Link to="/admin/ai-assistant">
              <Sparkles size={16} />
              <span>
                AI RAG Assistant
                <strong>Ask AI grounded in live database</strong>
              </span>
            </Link>
            <Link to="/running-inspections">
              <ClipboardCheck size={16} />
              <span>
                Running Inspections
                <strong>Monitor active field audits</strong>
              </span>
            </Link>
            <Link to="/create-inspection">
              <CalendarClock size={16} />
              <span>
                Create Inspection
                <strong>Schedule new audit visit</strong>
              </span>
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}

export default AdminDashboard
