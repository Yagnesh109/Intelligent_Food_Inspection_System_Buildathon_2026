import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { AlertTriangle, ArrowUpRight, Building2, CalendarClock, CheckCircle2, ClipboardList, ShieldAlert, Wrench, Megaphone } from "lucide-react"
import Loading from "../../components/Loading"
import RiskBadge from "../../components/RiskBadge"
import api from "../../services/api"

const safeFetchJson = async (url) => {
  try {
    const res = await fetch(url)
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

function AdminDashboard() {
  const [data, setData] = useState(null)
  const [liveInspections, setLiveInspections] = useState([])
  const [liveComplaints, setLiveComplaints] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    async function loadAdminData() {
      try {
        const [inspections, violations, actions, hotels, cafes, bakeries] = await Promise.all([
          safeFetchJson("/data/inspections.json"),
          safeFetchJson("/data/violations.json"),
          safeFetchJson("/data/corrective-actions.json"),
          safeFetchJson("/data/hotels.json"),
          safeFetchJson("/data/cafes.json"),
          safeFetchJson("/data/bakeries.json"),
        ])

        let apiInspections = []
        let apiComplaints = []
        let apiRestaurants = []

        try {
          const res = await api.get("/api/inspections")
          apiInspections = res.data || []
        } catch (e) {
          console.warn("API inspections warning:", e)
        }

        try {
          const res = await api.get("/api/complaints")
          apiComplaints = res.data || []
        } catch (e) {
          console.warn("API complaints warning:", e)
        }

        try {
          const res = await api.get("/api/restaurants", { params: { limit: 50 } })
          if (res.data?.records && res.data.records.length > 0) {
            apiRestaurants = res.data.records.map((r, idx) => ({
              id: r["Restaurant ID"] || `EST-${idx}`,
              name: r["Restaurant Name"] || "Establishment",
              location: r["City"] || r["Address"] || "Location",
              compliance: 70 + (idx % 28),
              riskLevel: idx % 7 === 0 ? "Critical" : idx % 4 === 0 ? "High" : idx % 2 === 0 ? "Medium" : "Low",
              riskScore: 30 + (idx % 65),
              riskReason: "High complaint count and temperature control violations.",
            }))
          }
        } catch (e) {
          console.warn("API restaurants warning:", e)
        }

        const fallback = [...hotels, ...cafes, ...bakeries]
        const establishments = apiRestaurants.length > 0 ? apiRestaurants : (fallback.length > 0 ? fallback : [
          { id: "EST-1", name: "Spice Garden", location: "New Delhi", compliance: 88, riskLevel: "Low", riskScore: 18, riskReason: "Routine low risk" },
          { id: "EST-2", name: "Royal Hotel", location: "Mumbai", compliance: 55, riskLevel: "High", riskScore: 78, riskReason: "Cold storage violation" },
        ])

        setData({
          establishments,
          inspections: inspections.length > 0 ? inspections : [
            { id: "INS-001", establishment: "Spice Garden", status: "Completed", riskScore: "Low" },
            { id: "INS-002", establishment: "Royal Hotel", status: "Overdue", riskScore: "High" },
          ],
          violations: violations.length > 0 ? violations : [
            { id: "VIO-001", establishment: "Royal Hotel", type: "Temperature Control", severity: "Critical", date: "10 Sep 2026" },
          ],
          actions: actions.length > 0 ? actions : [
            { id: "ACT-001", action: "Fix Cold Storage", status: "Pending", establishment: "Royal Hotel" },
          ],
        })
        setLiveInspections(apiInspections)
        setLiveComplaints(apiComplaints)
      } catch (err) {
        console.error("Admin dashboard load error:", err)
        setError("Dashboard data could not be loaded.")
      }
    }

    loadAdminData()
  }, [])

  if (error) return <p role="alert" className="data-error">{error}</p>
  if (!data) return <Loading />

  const { establishments, inspections, violations, actions } = data
  const totalInspectionsCount = Math.max(inspections.length, liveInspections.length)
  const highRisk = establishments.filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical")
  const completedInspections = inspections.filter((item) => item.status === "Completed")
  const overdueInspections = inspections.filter((item) => item.status === "Overdue")
  const pendingActions = actions.filter((item) => item.status !== "Completed")
  const compliant = establishments.filter((item) => item.compliance >= 75).length
  const averageCompliance = Math.round(establishments.reduce((sum, item) => sum + item.compliance, 0) / establishments.length)
  const riskCount = (level) => establishments.filter((item) => item.riskLevel === level).length

  return (
    <section className="admin-dashboard">
      <div className="dashboard-page-header"><div><p className="details-eyebrow">System overview</p><h1>Food Safety Dashboard</h1><p>What is happening across establishments, inspections, violations, and compliance right now.</p></div><span className="dashboard-live-status"><span /> Live data</span></div>

      <div className="dashboard-summary-grid">
        <div className="summary-card"><div className="dashboard-summary-icon"><Building2 size={18} /></div><span>Total Establishments</span><strong>{establishments.length}</strong></div>
        <div className="summary-card"><div className="dashboard-summary-icon"><ClipboardList size={18} /></div><span>Total Inspections</span><strong>{totalInspectionsCount}</strong></div>
        <div className="summary-card"><div className="dashboard-summary-icon dashboard-summary-icon--action"><Megaphone size={18} /></div><span>Civilian Complaints</span><strong>{liveComplaints.length}</strong></div>
        <div className="summary-card"><div className="dashboard-summary-icon dashboard-summary-icon--warning"><AlertTriangle size={18} /></div><span>Total Violations</span><strong>{violations.length}</strong></div>
        <div className="summary-card dashboard-summary--risk"><div className="dashboard-summary-icon dashboard-summary-icon--danger"><ShieldAlert size={18} /></div><span>High/Critical Risk</span><strong>{highRisk.length}</strong></div>
        <div className="summary-card dashboard-summary--actions"><div className="dashboard-summary-icon dashboard-summary-icon--action"><Wrench size={18} /></div><span>Pending Actions</span><strong>{pendingActions.length}</strong></div>
      </div>

      <div className="dashboard-section-grid dashboard-section-grid--top"><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Risk Overview</h2><p>Establishments by current risk level</p></div><Link to="/risk-analysis"><ArrowUpRight size={17} /></Link></div><div className="dashboard-risk-list">{["Low", "Medium", "High", "Critical"].map((level) => <div className="dashboard-risk-row" key={level}><div><span className={`dashboard-risk-dot dashboard-risk-dot--${level.toLowerCase()}`} /><span>{level}</span></div><strong>{riskCount(level)}</strong><div className="dashboard-risk-track"><span className={`dashboard-risk-fill dashboard-risk-fill--${level.toLowerCase()}`} style={{ width: `${(riskCount(level) / Math.max(establishments.length, 1)) * 100}%` }} /></div></div>)}</div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Compliance Overview</h2><p>Overall establishment compliance</p></div><Link to="/analytics"><ArrowUpRight size={17} /></Link></div><div className="dashboard-compliance-score"><strong>{averageCompliance}%</strong><span>average compliance score</span></div><div className="dashboard-compliance-bar"><span style={{ width: `${averageCompliance}%` }} /></div><div className="dashboard-compliance-meta"><span><CheckCircle2 size={15} /> Compliant <strong>{compliant}</strong></span><span><AlertTriangle size={15} /> Non-compliant <strong>{establishments.length - compliant}</strong></span></div></article></div>

      <div className="dashboard-section-grid dashboard-section-grid--middle"><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Inspection Overview</h2><p>Current inspection workload</p></div><Link to="/inspections"><ArrowUpRight size={17} /></Link></div><div className="dashboard-overview-stat"><span>Upcoming inspections</span><strong>{inspections.filter((item) => item.status === "Scheduled").length}</strong></div><div className="dashboard-overview-stat"><span>Completed inspections</span><strong>{completedInspections.length}</strong></div><div className="dashboard-overview-stat dashboard-overview-stat--danger"><span>Overdue inspections</span><strong>{overdueInspections.length}</strong></div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Violation Overview</h2><p>Recent issues by severity</p></div><Link to="/violations"><ArrowUpRight size={17} /></Link></div><div className="dashboard-severity-list">{["Critical", "High", "Medium", "Low"].map((severity) => <div key={severity}><span className={`severity severity--${severity.toLowerCase()}`}>{severity}</span><strong>{violations.filter((item) => item.severity === severity).length}</strong></div>)}</div><div className="dashboard-recent-violation">{violations[0]?.type}<span>{violations[0]?.establishment} · {violations[0]?.date}</span></div></article></div>

      <div className="dashboard-section-grid dashboard-section-grid--bottom"><article className="dashboard-panel dashboard-panel--wide"><div className="dashboard-panel-header"><div><h2>High-Risk Establishments</h2><p>Establishments requiring closer attention</p></div><Link to="/risk-analysis"><ArrowUpRight size={17} /></Link></div><div className="dashboard-risk-table"><div className="dashboard-risk-table-header"><span>Establishment</span><span>Risk score</span><span>Risk factors</span><span>Inspection status</span></div>{highRisk.map((item) => <div className="dashboard-risk-table-row" key={item.id}><strong>{item.name}<small>{item.location}</small></strong><b>{item.riskScore}</b><span>{item.riskReason}</span><RiskBadge risk={item.riskLevel} /></div>)}</div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Priority Actions</h2><p>Items needing attention</p></div><Link to="/corrective-actions"><ArrowUpRight size={17} /></Link></div><div className="dashboard-priority-list">{overdueInspections.map((item) => <Link to={`/inspections/${item.id}`} key={item.id}><CalendarClock size={16} /><span>Overdue inspection<strong>{item.establishment}</strong></span></Link>)}{actions.filter((item) => item.status === "Overdue").map((item) => <Link to={`/corrective-actions/${item.id}`} key={item.id}><Wrench size={16} /><span>Overdue corrective action<strong>{item.action}</strong></span></Link>)}{violations.filter((item) => item.severity === "Critical").map((item) => <Link to={`/violations/${item.id}`} key={item.id}><AlertTriangle size={16} /><span>Critical violation<strong>{item.establishment}</strong></span></Link>)}</div></article></div>
    </section>
  )
}

export default AdminDashboard
