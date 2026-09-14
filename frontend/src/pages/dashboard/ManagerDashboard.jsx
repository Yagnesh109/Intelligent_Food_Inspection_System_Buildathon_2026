import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Flame,
  Megaphone,
  RefreshCw,
  Sparkles,
  UserRoundCheck,
  Wrench,
} from "lucide-react"
import Loading from "../../components/Loading"
import api from "../../services/api"

function ManagerDashboard() {
  const [complaints, setComplaints] = useState([])
  const [inspections, setInspections] = useState([])
  const [priorityQueue, setPriorityQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadManagerData = async () => {
    setLoading(true)
    setError("")
    try {
      const [compRes, inspRes, prioRes] = await Promise.allSettled([
        api.get("/api/complaints"),
        api.get("/api/inspections"),
        api.get("/api/ai/priority-queue"),
      ])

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
      console.error("Manager dashboard data load error:", err)
      setError("Failed to load live manager dashboard database records.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadManagerData()
  }, [])

  if (loading) return <Loading />
  if (error) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p className="data-error" style={{ color: "#dc2626", marginBottom: 12 }}>{error}</p>
        <button
          onClick={loadManagerData}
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

  const complaintsToReview = complaints.filter((c) =>
    ["review", "under review"].includes((c.status || "").toLowerCase().trim())
  ).length
  const totalComplaints = complaints.length
  const scheduledCount = inspections.filter((i) => (i.status || "").toLowerCase().includes("schedul")).length
  const runningCount = inspections.filter((i) =>
    ["in progress", "under inspection", "active"].includes((i.status || "").toLowerCase().trim())
  ).length
  const topPriorityCount = priorityQueue.length

  return (
    <section className="manager-dashboard">
      <div className="dashboard-page-header">
        <div>
          <p className="details-eyebrow">Operations control room</p>
          <h1>Manager Dashboard</h1>
          <p>Coordinate inspection work, respond to public concerns, and manage priority risk queues.</p>
        </div>
        <span className="dashboard-live-status">
          <span /> Supabase Live Database
        </span>
      </div>

      <div className="dashboard-summary-grid">
        <div className="summary-card">
          <div className="dashboard-summary-icon">
            <Megaphone size={18} />
          </div>
          <span>Complaints to Review</span>
          <strong>{complaintsToReview}</strong>
        </div>

        <div className="summary-card">
          <div className="dashboard-summary-icon dashboard-summary-icon--action">
            <ClipboardList size={18} />
          </div>
          <span>Total Complaints</span>
          <strong>{totalComplaints}</strong>
        </div>

        <div className="summary-card">
          <div className="dashboard-summary-icon dashboard-summary-icon--warning">
            <ClipboardCheck size={18} />
          </div>
          <span>Scheduled Inspections</span>
          <strong>{scheduledCount}</strong>
        </div>

        <div className="summary-card dashboard-summary--risk">
          <div className="dashboard-summary-icon dashboard-summary-icon--danger">
            <Flame size={18} />
          </div>
          <span>Priority Queue Items</span>
          <strong>{topPriorityCount}</strong>
        </div>

        <div className="summary-card dashboard-summary--actions">
          <div className="dashboard-summary-icon dashboard-summary-icon--action">
            <CalendarClock size={18} />
          </div>
          <span>Active / Running Audits</span>
          <strong>{runningCount}</strong>
        </div>
      </div>

      <div className="dashboard-section-grid dashboard-section-grid--top">
        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Operational Workload</h2>
              <p>Real database queue metrics</p>
            </div>
            <Link to="/running-inspections">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="dashboard-overview-stat">
            <span>Total Civilian Complaints</span>
            <strong>{totalComplaints}</strong>
          </div>
          <div className="dashboard-overview-stat">
            <span>Scheduled Field Visits</span>
            <strong>{scheduledCount}</strong>
          </div>
          <div className="dashboard-overview-stat dashboard-overview-stat--danger">
            <span>Priority Queue (Top 5)</span>
            <strong>{topPriorityCount} / 5</strong>
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Recent Civilian Complaints</h2>
              <p>Active citizen reports</p>
            </div>
            <Link to="/complaints">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="dashboard-priority-list">
            {complaints.slice(0, 3).map((c, idx) => {
              const rName =
                c.restaurant_data?.restaurant_name ||
                c.restaurant_data?.["Restaurant Name"] ||
                c.establishment_name ||
                "Establishment"
              return (
                <Link to={`/complaints/${c.complaint_id || idx}`} key={c.complaint_id || idx}>
                  <Megaphone size={16} />
                  <span>
                    {c.hazard_type || "Food Safety Complaint"}
                    <strong>{rName} · {c.status || "Under Review"}</strong>
                  </span>
                </Link>
              )
            })}
            {complaints.length === 0 && (
              <p style={{ fontSize: 13, color: "#64748b", margin: "12px 0" }}>No complaints recorded in database.</p>
            )}
          </div>
        </article>
      </div>

      <div className="dashboard-section-grid dashboard-section-grid--bottom">
        <article className="dashboard-panel dashboard-panel--wide">
          <div className="dashboard-panel-header">
            <div>
              <h2>Priority Inspection Queue (Top 5)</h2>
              <p>Top critical establishments requiring manager action</p>
            </div>
            <Link to="/manager/priority-queue">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="dashboard-risk-table">
            <div className="dashboard-risk-table-header">
              <span>Establishment</span>
              <span>Risk Score</span>
              <span>Primary Reason</span>
              <span>Priority Level</span>
            </div>
            {priorityQueue.slice(0, 4).map((item) => (
              <div className="dashboard-risk-table-row" key={item.id}>
                <strong>
                  {item.restaurant_name}
                  <small>{item.city} · {item.address}</small>
                </strong>
                <b>{item.critical_score}/100</b>
                <span>{item.explainability_points?.[0] || "Active complaint density."}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 8px",
                    borderRadius: 6,
                    background: item.priority_level === "Emergency" ? "#fef2f2" : "#fff7ed",
                    color: item.priority_level === "Emergency" ? "#dc2626" : "#ea580c",
                  }}
                >
                  {item.priority_level}
                </span>
              </div>
            ))}
            {priorityQueue.length === 0 && (
              <div style={{ padding: "20px", textAlign: "center", color: "#64748b", fontSize: 13 }}>
                No priority queue items found in database.
              </div>
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Move operations forward</p>
            </div>
          </div>
          <div className="dashboard-priority-list">
            <Link to="/manager/ai-assistant">
              <Sparkles size={16} />
              <span>
                AI RAG Assistant
                <strong>Ask AI grounded in database</strong>
              </span>
            </Link>
            <Link to="/manager/priority-queue">
              <Flame size={16} />
              <span>
                Priority Queue
                <strong>View Top 5 Critical Items</strong>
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

export default ManagerDashboard
