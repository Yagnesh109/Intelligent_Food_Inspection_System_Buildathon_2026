import React, { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  Building2,
  ClipboardList,
  Plus,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

const checklistOptions = [
  "Temperature control",
  "Food storage & labeling",
  "Hygiene & food handling",
  "Sanitation & washing area",
  "Pest control & prevention",
  "Cross-contamination controls",
  "Expired & spoiled food check",
  "Facility cleanliness",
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
  const [availableChecklist, setAvailableChecklist] = useState(checklistOptions)
  const [checklist, setChecklist] = useState(checklistOptions)
  const [newItemText, setNewItemText] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedInspectors, setSelectedInspectors] = useState([])
  const [form, setForm] = useState({ date: "", time: "" })
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api
      .get("/api/auth/inspectors")
      .then((response) => setInspectors(response.data || []))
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

  const toggle = (value, setter) =>
    setter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    )

  const handleAddCustomItem = (e) => {
    if (e) e.preventDefault()
    const trimmed = newItemText.trim()
    if (!trimmed) return

    if (!availableChecklist.includes(trimmed)) {
      setAvailableChecklist((prev) => [...prev, trimmed])
    }
    if (!checklist.includes(trimmed)) {
      setChecklist((prev) => [...prev, trimmed])
    }
    setNewItemText("")
    setShowAddForm(false)
  }

  const submit = async (event) => {
    event.preventDefault()

    if (!selectedRestaurant) {
      setError("Please search and select an establishment to inspect.")
      return
    }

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
      }, 1000)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Inspection could not be scheduled.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px", fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Top Back Navigation */}
      <div style={{ marginBottom: 16 }}>
        <Link
          to="/running-inspections"
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#475569",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <ArrowLeft size={16} /> Return to Running Inspections
        </Link>
      </div>

      {/* Header Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          padding: "24px",
          background: "#ffffff",
          borderRadius: 14,
          border: "1px solid #e2e8f0",
          marginBottom: 24,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <div>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#2563eb", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Inspection Operations Console
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0 6px 0", color: "#0f172a", letterSpacing: "-0.02em" }}>
            Schedule New Inspection
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
            Select an establishment, assign field inspectors, and set food safety audit parameters.
          </p>
        </div>

        {complaintId && (
          <span style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
            Linked Complaint: {complaintId}
          </span>
        )}
      </div>

      {/* Error & Success Notices */}
      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", color: "#b91c1c", padding: "14px 18px", borderRadius: 10, fontSize: 14, fontWeight: 600, marginBottom: 20 }}>
          {error}
        </div>
      )}
      {message && (
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#15803d", padding: "14px 18px", borderRadius: 10, fontSize: 14, fontWeight: 600, marginBottom: 20 }}>
          ✓ {message}
        </div>
      )}

      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Step 1: Select Establishment */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <Building2 size={20} style={{ color: "#2563eb" }} />
            <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              1. Select Food Establishment
            </h2>
          </div>

          {/* Search Box */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", border: "1px solid #e2e8f0", padding: "12px 16px", borderRadius: 10, marginBottom: 16 }}>
            <Search size={18} style={{ color: "#64748b" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search establishment by name, city, or address..."
              style={{ border: "none", outline: "none", width: "100%", fontSize: 14, background: "transparent" }}
            />
          </div>

          {/* Active Selection Indicator */}
          {selectedRestaurant ? (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "16px 20px", borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", textTransform: "uppercase" }}>
                  Selected Establishment
                </span>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "2px 0" }}>
                  {selectedRestaurant["Restaurant Name"]}
                </h3>
                <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>
                  <MapPin size={13} style={{ color: "#0284c7" }} /> {selectedRestaurant.City} · {selectedRestaurant.Address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRestaurant(null)}
                style={{ background: "#ffffff", border: "1px solid #cbd5e1", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                Change
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12, maxHeight: 220, overflowY: "auto" }}>
              {restaurants.map((item) => (
                <div
                  key={item["Restaurant ID"]}
                  onClick={() => setSelectedRestaurant(item)}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: "12px 14px",
                    cursor: "pointer",
                    background: "#ffffff",
                    transition: "border 0.2s ease",
                  }}
                >
                  <strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>{item["Restaurant Name"]}</strong>
                  <span style={{ fontSize: 12, color: "#64748b" }}>{item.City} · {item.Locality}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 2: Assign Inspectors */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <UserRound size={20} style={{ color: "#2563eb" }} />
            <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              2. Assign Food Safety Inspectors
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {inspectors.map((inspector) => {
              const isSelected = selectedInspectors.includes(inspector.user_id)
              return (
                <div
                  key={inspector.user_id}
                  onClick={() => toggle(inspector.user_id, setSelectedInspectors)}
                  style={{
                    padding: "14px 16px",
                    borderRadius: 10,
                    border: isSelected ? "2px solid #2563eb" : "1px solid #e2e8f0",
                    background: isSelected ? "#eff6ff" : "#ffffff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: isSelected ? "#2563eb" : "#f1f5f9", color: isSelected ? "#ffffff" : "#64748b", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>
                    {inspector.username?.[0]?.toUpperCase() || "I"}
                  </div>
                  <div>
                    <strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>{inspector.username}</strong>
                    <span style={{ fontSize: 12, color: "#64748b" }}>ID: {inspector.user_id}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Step 3: Configure Audit Checklist */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ClipboardList size={20} style={{ color: "#2563eb" }} />
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
                3. Audit Checklist Scope
              </h2>
            </div>

            {!showAddForm && (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                style={{
                  background: "#eff6ff",
                  color: "#2563eb",
                  border: "1px solid #bfdbfe",
                  padding: "6px 14px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  cursor: "pointer",
                }}
              >
                <Plus size={15} /> Add Custom Item
              </button>
            )}
          </div>

          {/* Add Custom Item Form */}
          {showAddForm && (
            <div
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                padding: "12px 14px",
                borderRadius: 10,
                marginBottom: 16,
              }}
            >
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddCustomItem(e)
                  }
                }}
                placeholder="Type custom checklist requirement (e.g. Oil quality check, Ventilation hygiene)..."
                autoFocus
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  fontSize: 14,
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomItem}
                style={{
                  background: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Add Item
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false)
                  setNewItemText("")
                }}
                style={{
                  background: "#ffffff",
                  color: "#64748b",
                  border: "1px solid #cbd5e1",
                  padding: "8px 14px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          )}

          {/* Checklist Tag Pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {availableChecklist.map((item) => {
              const isChecked = checklist.includes(item)
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggle(item, setChecklist)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 600,
                    border: isChecked ? "1px solid #2563eb" : "1px solid #cbd5e1",
                    background: isChecked ? "#eff6ff" : "#ffffff",
                    color: isChecked ? "#2563eb" : "#475569",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {isChecked && <CheckCircle2 size={14} />} {item}
                </button>
              )
            })}
          </div>
        </div>

        {/* Step 4: Schedule Date & Time */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <Calendar size={20} style={{ color: "#2563eb" }} />
            <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
              4. Scheduled Date & Time
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 700, color: "#334155" }}>
              Inspection Date
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                required
                style={{ padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 14 }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 700, color: "#334155" }}>
              Inspection Time
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
                required
                style={{ padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 14 }}
              />
            </label>
          </div>
        </div>

        {/* Submit Action */}
        <div>
          <button
            type="submit"
            disabled={loading}
            style={{
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              padding: "14px 28px",
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.25)",
            }}
          >
            <CalendarPlus size={18} /> {loading ? "Scheduling Inspection..." : "Schedule & Dispatch Inspection"}
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateInspectionPage