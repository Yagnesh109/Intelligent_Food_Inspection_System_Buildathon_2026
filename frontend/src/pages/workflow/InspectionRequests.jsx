import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CalendarPlus, MapPin, RefreshCw, ShieldAlert, ArrowUpRight } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"

function InspectionRequests() {
  const [complaints, setComplaints] = useState(null)
  const [error, setError] = useState("")

  const loadRequests = () => {
    setError("")
    api.get("/api/complaints")
      .then((res) => setComplaints(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Could not load inspection requests."))
  }

  useEffect(() => {
    loadRequests()
  }, [])

  if (!complaints && !error) return <Loading />

  return (
    <section className="workflow-page manager-requests-page">
      <div className="establishment-top-nav">
        <Link className="back-link" to="/manager">
          <ArrowLeft size={16} /> Dashboard
        </Link>
      </div>

      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">Inspection operations</p>
          <h1>Inspection Requests</h1>
          <p>Prioritize civilian complaints and schedule targeted inspections.</p>
        </div>
        <Link className="primary-action" to="/inspections">
          <CalendarPlus size={16} /> Create Inspection
        </Link>
      </div>

      {error ? (
        <div className="complaint-history-error">
          <p role="alert">{error}</p>
          <button className="secondary-action" onClick={loadRequests}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div className="complaint-empty">
          <h2>No pending inspection requests</h2>
          <p>When civilians report food safety issues, they will appear here for scheduling.</p>
        </div>
      ) : (
        <div className="manager-complaint-list" style={{ display: "grid", gap: 16 }}>
          {complaints.map((item) => {
            const restaurant = item.restaurant_data || {}
            return (
              <div 
                className="manager-complaint-card" 
                key={item.complaint_id}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 20 }}
              >
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <div className="manager-complaint-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
                    <ShieldAlert size={20} />
                  </div>
                  <div>
                    <span className="complaint-id">{item.complaint_id}</span>
                    <h3 style={{ margin: "4px 0 2px", fontSize: 17 }}>{restaurant.restaurant_name || "Establishment"}</h3>
                    <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
                      <MapPin size={13} style={{ display: "inline", marginRight: 4 }} />
                      {restaurant.city || ""} · {restaurant.address || ""}
                    </p>
                    <p style={{ marginTop: 8, fontSize: 13, color: "#334155" }}>
                      <strong>Context:</strong> {item.context}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                  <span className="complaint-status">{item.status}</span>
                  <Link className="primary-action" to={`/inspections?complaintId=${item.complaint_id}`} style={{ fontSize: 13, padding: "6px 12px" }}>
                    Schedule Inspection <ArrowUpRight size={14} />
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

export default InspectionRequests
