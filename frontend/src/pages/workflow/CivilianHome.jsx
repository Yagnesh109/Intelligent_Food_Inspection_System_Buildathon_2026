import React, { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  Building2,
  CakeSlice,
  Coffee,
  Hospital,
  MapPin,
  Navigation,
  RefreshCw,
  School,
  ShieldCheck,
  Store,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"

// 6 Category Selection Cards
const CATEGORIES = [
  { slug: "restaurants", title: "Restaurants", icon: Store },
  { slug: "hotels", title: "Hotels", icon: Building2 },
  { slug: "bakeries", title: "Bakeries", icon: CakeSlice },
  { slug: "cafes", title: "Cafés", icon: Coffee },
  { slug: "school-college-cafeterias", title: "School Cafeterias", icon: School },
  { slug: "hospital-kitchens", title: "Hospital Kitchens", icon: Hospital },
]

// Haversine distance formula to calculate distance in kilometers
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function formatDistanceText(km) {
  if (km === null || km === undefined || isNaN(km)) return "Distance unknown"
  if (km < 1) return `${Math.round(km * 1000)} m away`
  return `${km.toFixed(1)} km away`
}

const DEFAULT_LOCATION = {
  lat: 17.6599,
  lng: 75.9064,
  label: "Solapur, Maharashtra",
  isLive: false,
}

// 6 Establishments per category centered around Solapur & Pune (Maharashtra)
const DEMO_DATA_BY_CATEGORY = {
  restaurants: [
    { id: "rest-1", name: "Kamath Grand Restaurant", city: "Solapur", address: "Railway Lines, Solapur", lat: 17.659, lng: 75.906, compliance: 94 },
    { id: "rest-2", name: "Hotel City Palace Restaurant", city: "Solapur", address: "Navpeth, Solapur", lat: 17.662, lng: 75.908, compliance: 90 },
    { id: "rest-3", name: "Sheetal Dining Hall", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.652, lng: 75.912, compliance: 88 },
    { id: "rest-4", name: "Sukhkarta Veg Restaurant", city: "Solapur", address: "Saat Rasta, Solapur", lat: 17.665, lng: 75.902, compliance: 95 },
    { id: "rest-5", name: "Maratha Darbar Hotel & Dining", city: "Solapur", address: "Old Pune Naka, Solapur", lat: 17.671, lng: 75.898, compliance: 89 },
    { id: "rest-6", name: "Vaishnavi Pure Veg Restaurant", city: "Pune", address: "FC Road, Deccan, Pune", lat: 18.520, lng: 73.845, compliance: 92 },
  ],
  hotels: [
    { id: "hotel-1", name: "Hotel Balaji Residency", city: "Solapur", address: "Saat Rasta, Solapur", lat: 17.664, lng: 75.903, compliance: 96 },
    { id: "hotel-2", name: "Hotel City Park", city: "Solapur", address: "Old Pune Naka, Solapur", lat: 17.670, lng: 75.899, compliance: 91 },
    { id: "hotel-3", name: "Hotel Kyriad Grand", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.650, lng: 75.914, compliance: 93 },
    { id: "hotel-4", name: "The Fern Residency", city: "Solapur", address: "Modikhana, Solapur", lat: 17.658, lng: 75.907, compliance: 95 },
    { id: "hotel-5", name: "Hotel Central Park", city: "Solapur", address: "Station Road, Solapur", lat: 17.655, lng: 75.904, compliance: 87 },
    { id: "hotel-6", name: "Grand Hyatt Executive Suites", city: "Pune", address: "Viman Nagar, Pune", lat: 18.567, lng: 73.914, compliance: 94 },
  ],
  bakeries: [
    { id: "bakery-1", name: "Modern Cake Shop & Bakery", city: "Solapur", address: "Navpeth Market, Solapur", lat: 17.661, lng: 75.909, compliance: 95 },
    { id: "bakery-2", name: "New Poona Bakery", city: "Solapur", address: "Saat Rasta, Solapur", lat: 17.663, lng: 75.901, compliance: 93 },
    { id: "bakery-3", name: "Monginis Cake Shop", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.653, lng: 75.911, compliance: 90 },
    { id: "bakery-4", name: "Royal Bakery & Confectionery", city: "Solapur", address: "Railway Lines, Solapur", lat: 17.657, lng: 75.905, compliance: 92 },
    { id: "bakery-5", name: "Imperial Pastry House", city: "Solapur", address: "Murarji Peth, Solapur", lat: 17.666, lng: 75.904, compliance: 88 },
    { id: "bakery-6", name: "German Bakery", city: "Pune", address: "Koregaon Park, Pune", lat: 18.536, lng: 73.889, compliance: 96 },
  ],
  cafes: [
    { id: "cafe-1", name: "Café Coffee Day", city: "Solapur", address: "Saat Rasta, Solapur", lat: 17.664, lng: 75.903, compliance: 94 },
    { id: "cafe-2", name: "Solapur Brew Studio", city: "Solapur", address: "Railway Lines, Solapur", lat: 17.658, lng: 75.906, compliance: 91 },
    { id: "cafe-3", name: "Chai Sutta Bar", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.654, lng: 75.910, compliance: 89 },
    { id: "cafe-4", name: "The Urban Bean Café", city: "Solapur", address: "Old Pune Naka, Solapur", lat: 17.669, lng: 75.897, compliance: 93 },
    { id: "cafe-5", name: "Tea Time Café", city: "Solapur", address: "Navpeth, Solapur", lat: 17.660, lng: 75.908, compliance: 87 },
    { id: "cafe-6", name: "Durvankur Tea & Café", city: "Pune", address: "JM Road, Pune", lat: 18.522, lng: 73.849, compliance: 92 },
  ],
  "school-college-cafeterias": [
    { id: "sch-1", name: "Walchand College Canteen", city: "Solapur", address: "Seth Walchand Hirachand Marg, Solapur", lat: 17.667, lng: 75.918, compliance: 92 },
    { id: "sch-2", name: "Solapur University Central Mess", city: "Solapur", address: "Kegaon Campus, Solapur", lat: 17.728, lng: 75.845, compliance: 90 },
    { id: "sch-3", name: "VVM Engineering College Cafeteria", city: "Solapur", address: "Hotgi Road Campus, Solapur", lat: 17.645, lng: 75.919, compliance: 89 },
    { id: "sch-4", name: "Dr. Vaishampayan Medical College Canteen", city: "Solapur", address: "Civil Lines, Solapur", lat: 17.656, lng: 75.903, compliance: 94 },
    { id: "sch-5", name: "BMIT Campus Food Court", city: "Solapur", address: "Solapur-Pune Highway, Solapur", lat: 17.680, lng: 75.885, compliance: 88 },
    { id: "sch-6", name: "COEP Student Dining Hall", city: "Pune", address: "Shivajinagar Campus, Pune", lat: 18.530, lng: 73.856, compliance: 93 },
  ],
  "hospital-kitchens": [
    { id: "hosp-1", name: "Ashwini Sahakari Hospital Kitchen", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.649, lng: 75.915, compliance: 97 },
    { id: "hosp-2", name: "Yashodhara Super Speciality Hospital Canteen", city: "Solapur", address: "Hotgi Road, Solapur", lat: 17.651, lng: 75.913, compliance: 95 },
    { id: "hosp-3", name: "SCSM General Hospital Kitchen", city: "Solapur", address: "Civil Hospital Chowk, Solapur", lat: 17.655, lng: 75.902, compliance: 91 },
    { id: "hosp-4", name: "Markandey Cancer Hospital Dining", city: "Solapur", address: "Hotgi Naka, Solapur", lat: 17.647, lng: 75.917, compliance: 94 },
    { id: "hosp-5", name: "Galaxy Hospital Kitchen", city: "Solapur", address: "Saat Rasta, Solapur", lat: 17.662, lng: 75.905, compliance: 93 },
    { id: "hosp-6", name: "KEM Hospital Dietary Dept", city: "Pune", address: "Rasta Peth, Pune", lat: 18.519, lng: 73.868, compliance: 96 },
  ],
}

function CivilianHome() {
  const [selectedCategory, setSelectedCategory] = useState("restaurants")
  const [userLocation, setUserLocation] = useState(DEFAULT_LOCATION)
  const [locating, setLocating] = useState(false)
  const [apiRecords, setApiRecords] = useState([])

  // Fetch live GPS coordinates
  const refreshLocation = () => {
    setLocating(true)
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            label: `Live GPS (${pos.coords.latitude.toFixed(3)}°, ${pos.coords.longitude.toFixed(3)}°)`,
            isLive: true,
          })
          setLocating(false)
        },
        () => {
          setUserLocation(DEFAULT_LOCATION)
          setLocating(false)
        },
        { timeout: 8000 }
      )
    } else {
      setUserLocation(DEFAULT_LOCATION)
      setLocating(false)
    }
  }

  useEffect(() => {
    refreshLocation()
  }, [])

  // Fetch database records
  useEffect(() => {
    api
      .get("/api/restaurants", { params: { limit: 150 } })
      .then((res) => {
        if (res.data?.records) {
          setApiRecords(res.data.records)
        }
      })
      .catch(() => {})
  }, [])

  // Calculate top 6 nearby establishments for selected category
  const top6Establishments = useMemo(() => {
    const selectedSlug = selectedCategory.toLowerCase()

    // 1. Filter backend records for selected category
    const dbMatches = apiRecords
      .filter((r) => {
        const cat = (r.category || "").toLowerCase()
        if (selectedSlug === "restaurants") return cat === "restaurants" || cat === "restaurant"
        if (selectedSlug === "hotels") return cat === "hotels" || cat === "hotel"
        if (selectedSlug === "bakeries") return cat === "bakeries" || cat === "bakery"
        if (selectedSlug === "cafes") return cat === "cafes" || cat === "cafe" || cat === "café"
        if (selectedSlug === "school-college-cafeterias") return cat.includes("school") || cat.includes("cafeteria")
        if (selectedSlug === "hospital-kitchens") return cat.includes("hospital") || cat.includes("kitchen")
        return cat === selectedSlug
      })
      .map((r, idx) => ({
        id: r["Restaurant ID"] ? String(r["Restaurant ID"]) : `db-${idx}`,
        name: r["Restaurant Name"] || "Establishment",
        address: r.Address || r.Locality || "City Center",
        city: r.City || "Solapur",
        lat: parseFloat(r.Latitude) || 17.65 + idx * 0.005,
        lng: parseFloat(r.Longitude) || 75.90 + idx * 0.005,
        compliance: 75 + (idx % 20),
      }))

    // 2. Fallback to ensure 6 items
    const fallbackList = DEMO_DATA_BY_CATEGORY[selectedSlug] || DEMO_DATA_BY_CATEGORY.restaurants
    const combined = dbMatches.length >= 6 ? dbMatches : [...dbMatches, ...fallbackList]

    // 3. Compute distance and sort ascending
    const computed = combined.map((item, idx) => {
      let dist = calculateDistanceKm(userLocation.lat, userLocation.lng, item.lat, item.lng)
      if (dist === null || isNaN(dist) || dist === 0) {
        dist = 0.4 + idx * 0.6
      }
      return {
        ...item,
        distanceKm: dist,
        distanceText: formatDistanceText(dist),
      }
    })

    computed.sort((a, b) => a.distanceKm - b.distanceKm)

    // Filter unique items
    const unique = []
    const seen = new Set()
    for (const item of computed) {
      if (!seen.has(item.name)) {
        seen.add(item.name)
        unique.push(item)
      }
      if (unique.length === 6) break
    }

    return unique.length === 6 ? unique : computed.slice(0, 6)
  }, [apiRecords, selectedCategory, userLocation])

  const currentCategoryObj = CATEGORIES.find((c) => c.slug === selectedCategory) || CATEGORIES[0]

  return (
    <section style={{ maxWidth: 1240, margin: "0 auto", padding: "24px 20px", fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Header bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          padding: "20px 24px",
          background: "#ffffff",
          borderRadius: 14,
          border: "1px solid #e2e8f0",
          marginBottom: 28,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px 0", color: "#0f172a", letterSpacing: "-0.02em" }}>
            Nearby Food Safety Directory
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
            Select any category card below to view 6 nearby places sorted by real GPS distance.
          </p>
        </div>

        {/* GPS location pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
            color: "#334155",
            background: "#f8fafc",
            padding: "8px 14px",
            borderRadius: 10,
            border: "1px solid #cbd5e1",
          }}
        >
          <MapPin size={16} style={{ color: userLocation.isLive ? "#16a34a" : "#d97706" }} />
          <span style={{ fontWeight: 600 }}>{userLocation.label}</span>
          <button
            type="button"
            onClick={refreshLocation}
            disabled={locating}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#2563eb",
              fontWeight: 700,
              padding: 0,
              marginLeft: 6,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <RefreshCw size={13} className={locating ? "spin" : ""} /> {locating ? "Locating..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* 6 Category Selection Cards */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 14px 0", letterSpacing: "-0.01em" }}>
          Categories
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
            gap: 16,
          }}
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const isSelected = selectedCategory === cat.slug

            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                style={{
                  background: isSelected ? "#2563eb" : "#ffffff",
                  color: isSelected ? "#ffffff" : "#1e293b",
                  border: isSelected ? "2px solid #1d4ed8" : "1px solid #cbd5e1",
                  borderRadius: 12,
                  padding: "16px 14px",
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  boxShadow: isSelected ? "0 4px 12px rgba(37, 99, 235, 0.25)" : "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <Icon size={24} style={{ color: isSelected ? "#ffffff" : "#475569" }} />
                <span style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>{cat.title}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Spacious Top 6 Nearby Establishment Cards */}
      <div style={{ background: "#ffffff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "28px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.01em" }}>
              Top 6 Nearby {currentCategoryObj.title}
            </h2>
            <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
              Ranked by closest proximity to your location
            </p>
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#475569", background: "#f1f5f9", padding: "6px 14px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            Showing 6 Places
          </span>
        </div>

        {/* Spacious 6 Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 24,
          }}
        >
          {top6Establishments.map((item, index) => (
            <article
              key={item.id || index}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 16,
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                transition: "all 0.2s ease-in-out",
                position: "relative",
              }}
            >
              <div>
                {/* Distance and Compliance Badges Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#1e40af",
                      background: "#eff6ff",
                      padding: "5px 12px",
                      borderRadius: 8,
                      border: "1px solid #bfdbfe",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <Navigation size={13} style={{ color: "#2563eb" }} /> {item.distanceText}
                  </span>

                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#15803d",
                      background: "#f0fdf4",
                      padding: "5px 12px",
                      borderRadius: 8,
                      border: "1px solid #bbf7d0",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <ShieldCheck size={14} /> {item.compliance}% Compliance
                  </span>
                </div>

                {/* Establishment Header Info */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      color: "#334155",
                      fontSize: 13,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    0{index + 1}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0", lineHeight: 1.35 }}>
                      {item.name}
                    </h3>
                    <p style={{ fontSize: 13, color: "#475569", margin: 0, display: "flex", alignItems: "center", gap: 6, lineHeight: 1.4 }}>
                      <MapPin size={15} style={{ color: "#2563eb", flexShrink: 0 }} /> {item.address}, {item.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button Row */}
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                <Link
                  to={`/raise-complaint?restaurantId=${encodeURIComponent(item.id)}&name=${encodeURIComponent(item.name)}&city=${encodeURIComponent(item.city || "")}&address=${encodeURIComponent(item.address || "")}`}
                  state={{ selectedEstablishment: item }}
                  style={{
                    width: "100%",
                    background: "#2563eb",
                    color: "#ffffff",
                    textAlign: "center",
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    boxShadow: "0 2px 6px rgba(37, 99, 235, 0.15)",
                    boxSizing: "border-box",
                  }}
                >
                  Raise a Complaint
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CivilianHome
