import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CalendarClock, MapPin, RefreshCw, UserRound, ArrowUpRight } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"

function AssignInspector() {
  const [inspections, setInspections] = useState(null)
  const [inspectors, setInspectors] = useState([])
  const [error, setError] = useState("")

  const loadData = () => {
    setError("")
    Promise.all([
      api.get("/api/inspections"),
      api.get("/api/auth/inspectors")
    ]).then(([inspRes, inspListRes]) => {
      setInspections(inspRes.data)
      setInspectors(inspListRes.data)
    }).catch((err) => setError(err.response?.data?.detail || "Could not load inspections and inspectors."))
  }

  useEffect(() => {
    loadData()
  }, [])

  if (!inspections && !error) return <Loading />

  return (
    <section className="workflow-page manager-assign-page">
      <div className="establishment-top-nav">
        <Link className="back-link" to="/manager">
          <ArrowLeft size={16} /> Dashboard
        </Link>
      </div>

      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">Inspector assignments</p>
          <h1>Assign Inspector</h1>
          <p>Assign field officers to scheduled inspection visits and manage team assignments.</p>
        </div>
        <Link className="primary-action" to="/inspections">
          <CalendarClock size={16} /> Manage Inspections
        </Link>
      </div>

      {error ? (
        <div className="complaint-history-error">
          <p role="alert">{error}</p>
          <button className="secondary-action" onClick={loadData}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      ) : inspections.length === 0 ? (
        <div className="complaint-empty">
          <h2>No scheduled inspections needing assignment</h2>
          <p>Create a scheduled inspection in the Inspections Workspace to assign field inspectors.</p>
          <Link className="primary-action" to="/inspections">
            Go to Inspections Workspace
          </Link>
        </div>
      ) : (
        <div className="manager-complaint-list" style={{ display: "grid", gap: 16 }}>
          {inspections.map((item) => {
            const restaurant = item.restaurant_data || {}
            return (
              <div 
                className="manager-complaint-card" 
                key={item.inspection_id}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 20 }}
              >
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <div className="manager-complaint-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
                    <UserRound size={20} />
                  </div>
                  <div>
                    <span className="complaint-id">{item.inspection_id}</span>
                    <h3 style={{ margin: "4px 0 2px", fontSize: 17 }}>{restaurant["Restaurant Name"] || item.restaurant}</h3>
                    <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
                      <MapPin size={13} style={{ display: "inline", marginRight: 4 }} />
                      {restaurant.City || item.location} · Scheduled for {item.scheduled_date} at {item.scheduled_time}
                    </p>
                    <p style={{ marginTop: 6, fontSize: 13, color: "#334155" }}>
                      <strong>Assigned Inspectors:</strong> {item.inspector_ids?.join(", ") || "None"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                  <span className="complaint-status">{item.status}</span>
                  <Link className="primary-action" to="/inspections?tab=running" style={{ fontSize: 13, padding: "6px 12px" }}>
                    Manage Inspector <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default AssignInspector
