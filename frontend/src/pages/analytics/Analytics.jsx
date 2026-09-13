import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Activity, ArrowLeft, BarChart3, CheckCircle2, ShieldAlert, Users, Filter, Calendar, TrendingUp, AlertTriangle, Building2, Megaphone } from "lucide-react"
import Loading from "../../components/Loading"
import RiskBadge from "../../components/RiskBadge"
import api from "../../services/api"

const riskLevels = ["Low", "Medium", "High", "Critical"]

function Analytics() {
  const [inspections, setInspections] = useState([])
  const [complaints, setComplaints] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [inspectors, setInspectors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Filter States
  const [timeRange, setTimeRange] = useState("30days")
  const [selectedRisk, setSelectedRisk] = useState("All")
  const [searchCity, setSearchCity] = useState("")

  useEffect(() => {
    async function loadRealAnalytics() {
      setLoading(true)
      setError("")
      try {
        const [inspRes, compRes, restRes, inspectorRes] = await Promise.all([
          api.get("/api/inspections").catch(() => ({ data: [] })),
          api.get("/api/complaints").catch(() => ({ data: [] })),
          api.get("/api/restaurants", { params: { limit: 100 } }).catch(() => ({ data: { records: [] } })),
          api.get("/api/auth/inspectors").catch(() => ({ data: [] })),
        ])

        setInspections(inspRes.data || [])
        setComplaints(compRes.data || [])
        setRestaurants(restRes.data?.records || [])
        setInspectors(inspectorRes.data || [])
      } catch (err) {
        console.error("Analytics load error:", err)
        setError("Analytics data could not be loaded from backend.")
      } finally {
        setLoading(false)
      }
    }

    loadRealAnalytics()
  }, [])

  if (loading) return <Loading />
  if (error) return <p role="alert" className="data-error">{error}</p>

  // Compute metrics from REAL API data
  const totalInspections = inspections.length
  const completedInspections = inspections.filter((i) => i.status === "Completed").length
  const scheduledInspections = inspections.filter((i) => i.status === "Scheduled" || i.status === "Pending").length
  const completionRate = totalInspections > 0 ? Math.round((completedInspections / totalInspections) * 100) : 0

  const totalComplaints = complaints.length
  const resolvedComplaints = complaints.filter((c) => c.status === "resolved" || c.status === "completed" || c.status === "action taken").length
  const complaintResolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 100

  // Derive real establishment metrics from database
  const mappedEstablishments = restaurants.map((r, idx) => {
    const complaintCount = r.complaints ?? 0
    const riskLevel = complaintCount > 3 ? "Critical" : complaintCount > 1 ? "High" : complaintCount > 0 ? "Medium" : "Low"
    const complianceScore = Math.max(35, 100 - (complaintCount * 15))
    return {
      id: r["Restaurant ID"] || `EST-${idx}`,
      name: r["Restaurant Name"] || "Establishment",
      city: r["City"] || "Unknown",
      address: r["Address"] || "",
      complaintCount,
      complianceScore,
      riskLevel,
    }
  })

  // Filter establishments based on UI controls
  const filteredEstablishments = mappedEstablishments.filter((est) => {
    const matchesRisk = selectedRisk === "All" || est.riskLevel === selectedRisk
    const matchesCity = !searchCity || est.city.toLowerCase().includes(searchCity.toLowerCase()) || est.name.toLowerCase().includes(searchCity.toLowerCase())
    return matchesRisk && matchesCity
  })

  const averageCompliance = mappedEstablishments.length
    ? Math.round(mappedEstablishments.reduce((sum, item) => sum + item.complianceScore, 0) / mappedEstablishments.length)
    : 100

  // Count risk distribution from real directory
  const riskDistribution = riskLevels.map((lvl) => ({
    level: lvl,
    count: mappedEstablishments.filter((e) => e.riskLevel === lvl).length,
  }))

  // Derive checklist inspection objectives frequency from real inspections
  const checklistCountsMap = {}
  inspections.forEach((insp) => {
    const list = insp.checklist || []
    list.forEach((item) => {
      checklistCountsMap[item] = (checklistCountsMap[item] || 0) + 1
    })
  })
  const topChecklistItems = Object.entries(checklistCountsMap)
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => b.count - a.count)
  const maxChecklistCount = Math.max(...topChecklistItems.map((c) => c.count), 1)

  // Inspector efficiency derived from real inspectors list
  const inspectorPerformance = inspectors.map((insp) => {
    const assigned = inspections.filter((i) => i.inspector_ids?.includes(insp.user_id) || i.inspector_id === insp.user_id)
    const completed = assigned.filter((i) => i.status === "Completed").length
    return {
      id: insp.user_id,
      name: insp.username || insp.user_id,
      assignedCount: assigned.length,
      completedCount: completed,
      pendingCount: assigned.length - completed,
    }
  })

  return (
    <section className="analytics-page" style={{ paddingBottom: 40 }}>
      {/* Top Navigation */}
      <div className="establishment-top-nav">
        <Link className="back-link" to="/admin">
          <ArrowLeft size={16} /> Admin Dashboard
        </Link>
      </div>

      <div className="page-header analytics-page-header">
        <div>
          <p className="details-eyebrow">Executive Intelligence & Database Reporting</p>
          <h1>Analytics & System Intelligence</h1>
          <p>Real-time analytics computed directly from your live Supabase food inspection database.</p>
        </div>
        <span className="dashboard-live-status">
          <span /> Live database telemetry
        </span>
      </div>

      {/* Control & Filter Toolbar */}
      <div className="inspector-toolbar" style={{ marginBottom: 24, gap: 16 }}>
        <div className="toolbar-filter-group">
          <Calendar size={16} color="#64748b" />
          <span className="toolbar-label">Time Horizon:</span>
          <select 
            className="toolbar-select" 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="ytd">Year to Date (YTD)</option>
          </select>
        </div>

        <div className="toolbar-filter-group">
          <Filter size={16} color="#64748b" />
          <span className="toolbar-label">Risk Category:</span>
          <select 
            className="toolbar-select" 
            value={selectedRisk} 
            onChange={(e) => setSelectedRisk(e.target.value)}
          >
            <option value="All">All Risk Categories</option>
            {riskLevels.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl} Risk</option>
            ))}
          </select>
        </div>

        <div className="toolbar-search" style={{ flex: 1, maxWidth: 280 }}>
          <input 
            type="text"
            placeholder="Search city or establishment..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
          />
        </div>
      </div>

      {/* Real API Metric Cards */}
      <div className="analytics-summary-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div className="summary-card" style={{ borderLeft: "4px solid #2563eb" }}>
          <div className="dashboard-summary-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
            <Activity size={18} />
          </div>
          <span>Total Inspections</span>
          <strong style={{ fontSize: 24 }}>{totalInspections}</strong>
          <small style={{ color: "#2563eb", fontWeight: 600 }}>{completedInspections} completed · {scheduledInspections} scheduled</small>
        </div>

        <div className="summary-card" style={{ borderLeft: "4px solid #059669" }}>
          <div className="dashboard-summary-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
            <TrendingUp size={18} />
          </div>
          <span>Average Compliance Score</span>
          <strong style={{ fontSize: 24 }}>{averageCompliance}%</strong>
          <small style={{ color: "#475569" }}>Across {restaurants.length} directory establishments</small>
        </div>

        <div className="summary-card" style={{ borderLeft: "4px solid #dc2626" }}>
          <div className="dashboard-summary-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
            <Megaphone size={18} />
          </div>
          <span>Civilian Complaints</span>
          <strong style={{ fontSize: 24 }}>{totalComplaints}</strong>
          <small style={{ color: "#dc2626", fontWeight: 600 }}>{complaintResolutionRate}% resolution rate</small>
        </div>

        <div className="summary-card" style={{ borderLeft: "4px solid #7c3aed" }}>
          <div className="dashboard-summary-icon" style={{ background: "#f5f3ff", color: "#7c3aed" }}>
            <Users size={18} />
          </div>
          <span>Active Inspectors</span>
          <strong style={{ fontSize: 24 }}>{inspectors.length}</strong>
          <small style={{ color: "#6d28d9", fontWeight: 600 }}>Field officers on staff</small>
        </div>
      </div>

      {/* Main Charts & Analytics Grid */}
      <div className="analytics-grid analytics-grid--top" style={{ marginTop: 24 }}>
        {/* Real Inspection Activity Breakdown */}
        <article className="details-card">
          <div className="card-header">
            <div>
              <h2><Activity size={18} /> Real Inspection Activity</h2>
              <p>Database inspection count by execution status</p>
            </div>
          </div>
          <div className="trend-chart">
            <div className="trend-axis">
              <span>Database Queue</span>
              <span>Audits Count</span>
            </div>
            <div className="trend-bars">
              <div className="trend-bar-group">
                <span className="trend-bar trend-bar--total" style={{ height: `${Math.max(25, Math.min(100, totalInspections * 20))}%` }} title="Total Inspections" />
                <span className="trend-bar trend-bar--completed" style={{ height: `${Math.max(15, Math.min(100, completedInspections * 20))}%` }} title="Completed" />
                <span className="trend-bar trend-bar--overdue" style={{ height: `${Math.max(10, Math.min(100, scheduledInspections * 20))}%` }} title="Scheduled / Pending" />
                <small>Live Inspections Table</small>
              </div>
            </div>
            <div className="chart-legend">
              <span><i className="legend-dot legend-dot--total" /> Total Audits ({totalInspections})</span>
              <span><i className="legend-dot legend-dot--completed" /> Completed ({completedInspections})</span>
              <span><i className="legend-dot legend-dot--overdue" /> Scheduled/Pending ({scheduledInspections})</span>
            </div>
          </div>
        </article>

        {/* Real Inspection Checklist Objectives Frequency */}
        <article className="details-card">
          <div className="card-header">
            <div>
              <h2><BarChart3 size={18} /> Top Inspection Checklist Focus</h2>
              <p>Frequency of inspection checklist items assigned in database</p>
            </div>
          </div>
          {topChecklistItems.length === 0 ? (
            <p style={{ color: "#64748b", padding: "20px 0" }}>No checklist data recorded in scheduled inspections yet.</p>
          ) : (
            <div className="horizontal-bars">
              {topChecklistItems.map((item) => (
                <div className="horizontal-bar-row" key={item.item}>
                  <div>
                    <span>{item.item}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="horizontal-bar-track">
                    <span style={{ width: `${(item.count / maxChecklistCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      {/* Establishment Risk Breakdown & Complaint Telemetry */}
      <div className="analytics-grid analytics-grid--middle" style={{ marginTop: 24 }}>
        <article className="details-card">
          <div className="card-header">
            <div>
              <h2><ShieldAlert size={18} /> Establishment Risk Tier Profile</h2>
              <p>Risk classification calculated from directory complaints</p>
            </div>
          </div>
          <div className="analytics-risk-list">
            {riskDistribution.map((item) => (
              <div key={item.level} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className={`risk-dot risk-dot--${item.level.toLowerCase()}`} />
                  <span style={{ fontWeight: 600 }}>{item.level} Risk</span>
                </div>
                <strong style={{ fontSize: 16 }}>
                  {item.count} ({mappedEstablishments.length ? Math.round((item.count / mappedEstablishments.length) * 100) : 0}%)
                </strong>
              </div>
            ))}
          </div>
        </article>

        <article className="details-card" style={{ gridColumn: "span 2" }}>
          <div className="card-header">
            <div>
              <h2><Megaphone size={18} /> Live Civilian Complaints Log ({complaints.length})</h2>
              <p>Real-time reports submitted by citizens</p>
            </div>
          </div>
          {complaints.length === 0 ? (
            <p style={{ color: "#64748b", padding: "20px 0" }}>No complaints recorded in database.</p>
          ) : (
            <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
              {complaints.slice(0, 4).map((c) => (
                <div key={c.complaint_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, background: "#f8fafc", borderRadius: 8 }}>
                  <div>
                    <span className="complaint-id">{c.complaint_id}</span>
                    <strong style={{ display: "block", color: "#0f172a", fontSize: 14 }}>{c.restaurant_data?.restaurant_name || "Establishment"}</strong>
                    <span style={{ fontSize: 12, color: "#64748b" }}>Reported by {c.username} · {c.restaurant_data?.city || ""}</span>
                  </div>
                  <span className="complaint-status">{c.status}</span>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      {/* Real Establishment Rankings & Inspector Workload Table */}
      <div className="analytics-grid analytics-grid--bottom" style={{ marginTop: 24 }}>
        <article className="establishment-table-card analytics-table-card" style={{ gridColumn: "span 2" }}>
          <div className="card-header">
            <div>
              <h2><Building2 size={18} /> Directory Establishment Compliance ({filteredEstablishments.length})</h2>
              <p>Real compliance scores derived from complaint metrics</p>
            </div>
          </div>
          {filteredEstablishments.length === 0 ? (
            <p style={{ padding: 20, color: "#64748b" }}>No establishments match filter criteria.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Establishment</th>
                    <th>City / Location</th>
                    <th>Complaints Count</th>
                    <th>Compliance Score</th>
                    <th>Risk Category</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEstablishments.slice(0, 15).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong style={{ color: "#0f172a" }}>{item.name}</strong>
                      </td>
                      <td>{item.city}</td>
                      <td><strong>{item.complaintCount}</strong></td>
                      <td>
                        <div className="performance-cell">
                          <span className="performance-track">
                            <i style={{ width: `${item.complianceScore}%`, background: item.complianceScore >= 80 ? "#059669" : item.complianceScore >= 60 ? "#d97706" : "#dc2626" }} />
                          </span>
                          <strong>{item.complianceScore}%</strong>
                        </div>
                      </td>
                      <td>
                        <RiskBadge risk={item.riskLevel} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="details-card">
          <div className="card-header">
            <div>
              <h2><Users size={18} /> Registered Inspectors Workload</h2>
              <p>Live inspector task assignments</p>
            </div>
          </div>
          {inspectorPerformance.length === 0 ? (
            <p style={{ padding: 20, color: "#64748b" }}>No inspectors registered in database.</p>
          ) : (
            <div className="inspector-list">
              {inspectorPerformance.map((item) => (
                <div className="inspector-row" key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <div>
                    <strong style={{ color: "#0f172a", fontSize: 14 }}>{item.name}</strong>
                    <span style={{ display: "block", fontSize: 12, color: "#64748b" }}>User ID: {item.id}</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <b style={{ color: "#059669", fontSize: 14 }}>{item.assignedCount} Inspections</b>
                    <span style={{ display: "block", fontSize: 12, color: "#64748b" }}>{item.completedCount} Completed</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  )
}

export default Analytics
