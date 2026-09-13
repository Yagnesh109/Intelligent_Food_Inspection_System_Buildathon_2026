import React, { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { CheckCircle2, Search, UserRound, ArrowLeft } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

const checklistOptions = [
  "Temperature control",
  "Food storage",
  "Food handling",
  "Sanitation & hygiene",
  "Pest control",
  "Cross-contamination",
  "Expired food",
  "Facility hygiene",
]

function CreateInspectionPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const complaintId = searchParams.get("complaintId") || ""

  const [restaurants, setRestaurants] = useState([])
  const [inspectors, setInspectors] = useState([])
  const [search, setSearch] = useState("")
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [checklist, setChecklist] = useState(checklistOptions)
  const [selectedInspectors, setSelectedInspectors] = useState([])
  const [form, setForm] = useState({ date: "", time: "" })
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api
      .get("/api/auth/inspectors")
      .then((response) => setInspectors(response.data))
      .catch(() => setError("Available inspectors could not be loaded."))

    if (complaintId) {
      api
        .get(`/api/complaints/${complaintId}`)
        .then((response) => {
          const restaurant = response.data.restaurant_data
          setSelectedRestaurant({
            "Restaurant ID": restaurant.restaurant_id,
            "Restaurant Name": restaurant.restaurant_name,
            City: restaurant.city,
            Address: restaurant.address,
            Locality: restaurant.locality,
            "Locality Verbose": restaurant.locality_verbose,
            Longitude: restaurant.longitude,
            Latitude: restaurant.latitude,
            category: restaurant.category,
            complaints: restaurant.complaints,
          })
        })
        .catch(() => setError("Complaint details could not be loaded."))
    }
  }, [complaintId])

  useEffect(() => {
    api
      .get("/api/restaurants", { params: { search, limit: 20 } })
      .then((response) => setRestaurants(response.data.records || []))
      .catch(() => setError("Restaurant directory could not be loaded."))
  }, [search])

  const visibleRestaurants = useMemo(() => restaurants, [restaurants])

  const toggle = (value, setter) =>
    setter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    )

  const submit = async (event) => {
    event.preventDefault()
    
    // Explicit Validation Check
    if (selectedInspectors.length === 0) {
      setError("Please assign at least one inspector before scheduling.")
      return
    }

    setLoading(true)
    setError("")
    setMessage("")
    try {
      await api.post("/api/inspections", {
        restaurant_data: selectedRestaurant,
        complaint_id: complaintId || null,
        checklist,
        inspector_ids: selectedInspectors,
        scheduled_date: form.date,
        scheduled_time: form.time,
      })
      setMessage("Inspection scheduled successfully.")
      setTimeout(() => {
        navigate("/running-inspections")
      }, 1200)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Inspection could not be scheduled.")
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <section className="inspections-workspace">
      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">Inspection operations</p>
          <h1>Create Inspection</h1>
          <p>Schedule new food safety inspection and assign qualified inspectors.</p>
        </div>
        <span className="dashboard-live-status">
          <span /> Inspection scheduler
        </span>
      </div>

      {message && (
        <p className="form-success">
          <CheckCircle2 size={16} /> {message} Redirecting to Running Inspections...
        </p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <form className="inspection-workspace-form" onSubmit={submit}>
        <div className="inspection-workspace-section">
          <div className="complaint-section-heading">
            <span>01</span>
            <div>
              <h2>Establishment</h2>
              <p>Select the hotel or food establishment to inspect.</p>
            </div>
          </div>
          <label className="form-field">
            Search establishment
            <div className="complaint-search">
              <Search size={16} />
              <input
                value={selectedRestaurant ? selectedRestaurant["Restaurant Name"] : search}
                onChange={(event) => {
                  setSelectedRestaurant(null)
                  setSearch(event.target.value)
                }}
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
                  onClick={() => {
                    setSelectedRestaurant(restaurant)
                    setSearch(restaurant["Restaurant Name"])
                  }}
                >
                  <strong>{restaurant["Restaurant Name"]}</strong>
                  <span>
                    {restaurant.City} · {restaurant.Address}
                  </span>
                </button>
              ))}
            </div>
          )}
          {selectedRestaurant && (
            <div className="inspection-selected-establishment">
              <div>
                <span>Restaurant ID</span>
                <strong>{selectedRestaurant["Restaurant ID"]}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{selectedRestaurant.category || "Directory establishment"}</strong>
              </div>
              <div>
                <span>City</span>
                <strong>{selectedRestaurant.City}</strong>
              </div>
              <div>
                <span>Address</span>
                <strong>{selectedRestaurant.Address}</strong>
              </div>
              <div>
                <span>Locality</span>
                <strong>{selectedRestaurant.Locality}</strong>
              </div>
              <div>
                <span>Complaints</span>
                <strong>{selectedRestaurant.complaints ?? 0}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="inspection-workspace-section">
          <div className="complaint-section-heading">
            <span>02</span>
            <div>
              <h2>Checklist</h2>
              <p>Select safety items inspectors must verify.</p>
            </div>
          </div>
          <div className="inspection-checklist-grid">
            {checklistOptions.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={checklist.includes(item)}
                  onChange={() => toggle(item, setChecklist)}
                />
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
              <p>Assign available inspectors and select visit time.</p>
            </div>
          </div>
          <div className="inspection-inspector-grid">
            {inspectors.map((inspector) => (
              <label key={inspector.user_id}>
                <input
                  type="checkbox"
                  checked={selectedInspectors.includes(inspector.user_id)}
                  onChange={() => toggle(inspector.user_id, setSelectedInspectors)}
                />
                <UserRound size={15} />
                <span>
                  {inspector.username}
                  <small>{inspector.user_id}</small>
                </span>
              </label>
            ))}
          </div>
          <div className="form-grid">
            <label className="form-field">
              Schedule date
              <input
                className="schedule-input"
                type="date"
                min={today}
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({ ...current, date: event.target.value }))
                }
                onClick={(event) => event.currentTarget.showPicker?.()}
                required
              />
            </label>
            <label className="form-field">
              Schedule time
              <input
                className="schedule-input"
                type="time"
                value={form.time}
                onChange={(event) =>
                  setForm((current) => ({ ...current, time: event.target.value }))
                }
                onClick={(event) => event.currentTarget.showPicker?.()}
                required
              />
            </label>
          </div>
        </div>

        <div className="inspection-workspace-actions">
          <Link className="secondary-action" to="/manager">
            Cancel
          </Link>
          <button
            className="primary-action"
            type="submit"
            disabled={loading || !selectedRestaurant || selectedInspectors.length === 0}
          >
            {loading ? "Saving..." : "Submit inspection"}
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateInspectionPage