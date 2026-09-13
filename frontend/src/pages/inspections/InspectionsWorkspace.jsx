import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { CalendarClock, CheckCircle2, ClipboardCheck, Clock3, MapPin, Search, ShieldCheck, UserRound, Wrench } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

const checklistOptions = ["Temperature control", "Food storage", "Food handling", "Sanitation & hygiene", "Pest control", "Cross-contamination", "Expired food", "Facility hygiene"]

function InspectionsWorkspace() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get("tab") || "create")
  const [restaurants, setRestaurants] = useState([])
  const [inspectors, setInspectors] = useState([])
  const [running, setRunning] = useState(null)
  const [search, setSearch] = useState("")
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [checklist, setChecklist] = useState(checklistOptions)
  const [selectedInspectors, setSelectedInspectors] = useState([])
  const [form, setForm] = useState({ date: "", time: "" })
  const [complaintId, setComplaintId] = useState(searchParams.get("complaintId") || "")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get("/api/auth/inspectors").then((response) => setInspectors(response.data)).catch(() => setError("Available inspectors could not be loaded."))
    api.get("/api/inspections").then((response) => setRunning(response.data)).catch(() => setError("Running inspections could not be loaded."))
    if (complaintId) api.get(`/api/complaints/${complaintId}`).then((response) => { const restaurant = response.data.restaurant_data; setSelectedRestaurant({ "Restaurant ID": restaurant.restaurant_id, "Restaurant Name": restaurant.restaurant_name, City: restaurant.city, Address: restaurant.address, Locality: restaurant.locality, "Locality Verbose": restaurant.locality_verbose, Longitude: restaurant.longitude, Latitude: restaurant.latitude, category: restaurant.category, complaints: restaurant.complaints }); setTab("create") }).catch(() => setError("Complaint details could not be loaded."))
  }, [complaintId])

  useEffect(() => { api.get("/api/restaurants", { params: { search, limit: 20 } }).then((response) => setRestaurants(response.data.records || [])).catch(() => setError("Restaurant directory could not be loaded.")) }, [search])
  const visibleRestaurants = useMemo(() => restaurants, [restaurants])
  const selectTab = (nextTab) => { setTab(nextTab); setSearchParams(nextTab === "create" ? {} : { tab: nextTab }) }
  const toggle = (value, setter) => setter((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("")
    try { await api.post("/api/inspections", { restaurant_data: selectedRestaurant, complaint_id: complaintId || null, checklist, inspector_ids: selectedInspectors, scheduled_date: form.date, scheduled_time: form.time }); setMessage("Inspection scheduled successfully."); setTab("running"); setSearchParams({ tab: "running" }); const response = await api.get("/api/inspections"); setRunning(response.data) } catch (requestError) { setError(requestError.response?.data?.detail || "Inspection could not be scheduled.") } finally { setLoading(false) }
  }

  const today = new Date().toISOString().slice(0, 10)
  return (
    <section className="inspections-workspace">
      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">{isAdmin ? "Admin inspection monitor" : "Inspection operations"}</p>
          <h1>Inspections</h1>
          <p>Schedule new inspections and track running inspections.</p>
        </div>
        <span className="dashboard-live-status"><span /> {isAdmin ? "Admin monitoring console" : "Manager workspace"}</span>
      </div>

      <div className="inspection-tabs">
        <button
          className={tab === "create" ? "inspection-tab inspection-tab--active" : "inspection-tab"}
          onClick={() => selectTab("create")}
        >
          <CalendarClock size={16} /> Create inspection
        </button>
        <button
          className={tab === "running" ? "inspection-tab inspection-tab--active" : "inspection-tab"}
          onClick={() => selectTab("running")}
        >
          <ClipboardCheck size={16} /> Running inspections ({running?.length || 0})
        </button>
      </div>

      {message && <p className="form-success"><CheckCircle2 size={16} /> {message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      {tab === "create" ? (
        <form className="inspection-workspace-form" onSubmit={submit}>
          <div className="inspection-workspace-section">
            <div className="complaint-section-heading">
              <span>01</span>
              <div>
                <h2>Establishment</h2>
                <p>Select the hotel or other directory establishment to inspect.</p>
              </div>
            </div>
            <label className="form-field">
              Search establishment
              <div className="complaint-search">
                <Search size={16} />
                <input
                  value={selectedRestaurant ? selectedRestaurant["Restaurant Name"] : search}
                  onChange={(event) => { setSelectedRestaurant(null); setSearch(event.target.value) }}
                  placeholder="Search hotel or restaurant name"
                />
              </div>
            </label>
            {!selectedRestaurant && (
              <div className="inspection-restaurant-options">
                {visibleRestaurants.map((restaurant) => (
                  <button
                    type="button"
                    key={restaurant["Restaurant ID"]}
                    onClick={() => { setSelectedRestaurant(restaurant); setSearch(restaurant["Restaurant Name"]) }}
                  >
                    <strong>{restaurant["Restaurant Name"]}</strong>
                    <span>{restaurant.City} · {restaurant.Address}</span>
                  </button>
                ))}
              </div>
            )}
            {selectedRestaurant && (
              <div className="inspection-selected-establishment">
                <div><span>Restaurant ID</span><strong>{selectedRestaurant["Restaurant ID"]}</strong></div>
                <div><span>Category</span><strong>{selectedRestaurant.category || "Directory establishment"}</strong></div>
                <div><span>City</span><strong>{selectedRestaurant.City}</strong></div>
                <div><span>Address</span><strong>{selectedRestaurant.Address}</strong></div>
                <div><span>Locality</span><strong>{selectedRestaurant.Locality}</strong></div>
                <div><span>Complaints</span><strong>{selectedRestaurant.complaints ?? 0}</strong></div>
              </div>
            )}
          </div>

          <div className="inspection-workspace-section">
            <div className="complaint-section-heading">
              <span>02</span>
              <div>
                <h2>Checklist</h2>
                <p>Select exactly what inspectors should check.</p>
              </div>
            </div>
            <div className="inspection-checklist-grid">
              {checklistOptions.map((item) => (
                <label key={item}>
                  <input type="checkbox" checked={checklist.includes(item)} onChange={() => toggle(item, setChecklist)} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="inspection-workspace-section">
            <div className="complaint-section-heading">
              <span>03</span>
              <div>
                <h2>Inspectors and schedule</h2>
                <p>Assign one or more available inspectors.</p>
              </div>
            </div>
            <div className="inspection-inspector-grid">
              {inspectors.map((inspector) => (
                <label key={inspector.user_id}>
                  <input type="checkbox" checked={selectedInspectors.includes(inspector.user_id)} onChange={() => toggle(inspector.user_id, setSelectedInspectors)} />
                  <UserRound size={15} />
                  <span>{inspector.username}<small>{inspector.user_id}</small></span>
                </label>
              ))}
            </div>
            <div className="form-grid">
              <label className="form-field">
                Schedule date
                <input className="schedule-input" type="date" min={today} value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} onClick={(event) => event.currentTarget.showPicker?.()} required />
              </label>
              <label className="form-field">
                Schedule time
                <input className="schedule-input" type="time" value={form.time} onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))} onClick={(event) => event.currentTarget.showPicker?.()} required />
              </label>
            </div>
          </div>

          <div className="inspection-workspace-actions">
            <Link className="secondary-action" to="/manager">Cancel</Link>
            <button className="primary-action" type="submit" disabled={loading || !selectedRestaurant || selectedInspectors.length === 0}>
              {loading ? "Saving..." : "Submit inspection"}
            </button>
          </div>
        </form>
      ) : (
        <div className="running-inspection-list">
          {running === null ? (
            <Loading />
          ) : running.length === 0 ? (
            <div className="complaint-empty">
              <h2>No running inspections</h2>
              <p>Scheduled inspections will appear here after submission.</p>
            </div>
          ) : (
            running.map((inspection) => (
              <article className="running-inspection-card" key={inspection.inspection_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div className="running-inspection-icon"><ShieldCheck size={19} /></div>
                  <div>
                    <span className="complaint-id">{inspection.inspection_id}</span>
                    <h2>{inspection.restaurant_data?.["Restaurant Name"] || inspection.restaurant}</h2>
                    <p><MapPin size={13} /> {inspection.restaurant_data?.City || inspection.location} · {inspection.scheduled_date || inspection.assigned_date} at {inspection.scheduled_time || "Scheduled"}</p>
                    <small>{inspection.inspector_ids?.length || 1} inspector(s) · {inspection.checklist?.length || 0} checklist items</small>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                  <span className="complaint-status">{inspection.status}</span>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  )
}

export default InspectionsWorkspace
