import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { MapPin, ShieldCheck, Wrench } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

function RunningInspectionsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [running, setRunning] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    api
      .get("/api/inspections")
      .then((response) => setRunning(response.data))
      .catch(() => setError("Running inspections could not be loaded."))
  }, [])

  return (
    <section className="inspections-workspace">
      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">{isAdmin ? "Admin monitoring console" : "Inspection operations"}</p>
          <h1>Running Inspections</h1>
          <p>Monitor active inspection queue, scheduled visits, and track progress.</p>
        </div>
        <span className="dashboard-live-status">
          <span /> Live monitoring queue
        </span>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="running-inspection-list">
        {running === null ? (
          <Loading />
        ) : running.length === 0 ? (
          <div className="complaint-empty">
            <h2>No running inspections</h2>
            <p>Scheduled inspections will appear here once submitted.</p>
          </div>
        ) : (
          running.map((inspection) => (
            <article
              className="running-inspection-card"
              key={inspection.inspection_id}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div className="running-inspection-icon">
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <span className="complaint-id">{inspection.inspection_id}</span>
                  <h2>
                    {inspection.restaurant_data?.["Restaurant Name"] || inspection.restaurant}
                  </h2>
                  <p>
                    <MapPin size={13} /> {inspection.restaurant_data?.City || inspection.location} ·{" "}
                    {inspection.scheduled_date || inspection.assigned_date} at{" "}
                    {inspection.scheduled_time || "Scheduled"}
                  </p>
                  <small>
                    {inspection.inspector_ids?.length || 1} inspector(s) ·{" "}
                    {inspection.checklist?.length || 0} checklist items
                  </small>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                <span className="complaint-status">{inspection.status}</span>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default RunningInspectionsPage
