import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CheckCircle2, FileImage, Search, Send, ShieldCheck } from "lucide-react"
import api from "../../services/api"
import { useAuth } from "../../context/AuthContext"

const csvColumns = [["Restaurant ID", "restaurant_id"], ["Restaurant Name", "restaurant_name"], ["Country Code", "country_code"], ["City", "city"], ["Address", "address"], ["Locality", "locality"], ["Locality Verbose", "locality_verbose"], ["Longitude", "longitude"], ["Latitude", "latitude"]]

function fileToEvidence(file) {
	return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ filename: file.name, content_type: file.type || "application/octet-stream", data: reader.result }); reader.onerror = reject; reader.readAsDataURL(file) })
}

function RaiseComplaint() {
	const { user } = useAuth()
	const [restaurants, setRestaurants] = useState([])
	const [search, setSearch] = useState("")
	const [selectedId, setSelectedId] = useState("")
	const [pickerOpen, setPickerOpen] = useState(false)
	const [context, setContext] = useState("")
	const [files, setFiles] = useState([])
	const [message, setMessage] = useState("")
	const [error, setError] = useState("")
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		const timer = setTimeout(() => {
			api.get("/api/restaurants", { params: { search, limit: 50 } }).then((response) => setRestaurants(response.data.records || [])).catch(() => setError("Restaurant directory could not be loaded from Supabase."))
		}, 250)
		return () => clearTimeout(timer)
	}, [search])
	const visibleRestaurants = useMemo(() => restaurants, [restaurants])
	const selectedRestaurant = restaurants.find((restaurant) => restaurant["Restaurant ID"] === selectedId)

	const submit = async (event) => {
		event.preventDefault(); setMessage(""); setError("")
		if (!selectedRestaurant) return setError("Select a restaurant from the directory.")
		if (context.trim().length < 10) return setError("Please provide at least 10 characters describing the concern.")
		setSubmitting(true)
		try {
			const evidence = await Promise.all(files.map(fileToEvidence))
			const restaurantData = Object.fromEntries(csvColumns.map(([label, key]) => [key, selectedRestaurant[label]]))
			const response = await api.post("/api/complaints", { user_id: user.user_id, username: user.username, user_role: user.role, restaurant_data: restaurantData, context, evidence })
			setMessage(`Complaint ${response.data.complaint_id} submitted for review.`); setContext(""); setFiles([])
		} catch (requestError) { setError(requestError.response?.data?.detail || "Complaint could not be submitted.") } finally { setSubmitting(false) }
	}

	return <section className="complaint-form-page"><div className="establishment-top-nav"><Link className="back-link" to="/civilian"><ArrowLeft size={16} /> Home</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Community reporting</p><h1>Raise a food-safety complaint</h1><p>Find the restaurant, confirm its directory details, and tell the inspection team what happened.</p></div></div><form className="complaint-form complaint-form--directory" onSubmit={submit}><div className="complaint-form-section"><div className="complaint-section-heading"><span>01</span><div><h2>Find the restaurant</h2><p>Type a name such as “Le pe” and choose an available restaurant.</p></div></div><label>Search and select restaurant<div className="restaurant-picker"><div className={`complaint-search ${pickerOpen ? "complaint-search--open" : ""}`}><Search size={17} /><input value={search} onFocus={() => setPickerOpen(true)} onChange={(event) => { setSearch(event.target.value); setSelectedId(""); setPickerOpen(true) }} placeholder="Search restaurant name" role="combobox" aria-expanded={pickerOpen} aria-controls="restaurant-options" aria-autocomplete="list" /></div>{pickerOpen && <div className="restaurant-picker-options" id="restaurant-options" role="listbox">{visibleRestaurants.map((restaurant) => <button type="button" key={restaurant["Restaurant ID"]} role="option" className="restaurant-picker-option" onClick={() => { setSelectedId(restaurant["Restaurant ID"]); setSearch(restaurant["Restaurant Name"]); setPickerOpen(false) }}><strong>{restaurant["Restaurant Name"]}</strong><span>{restaurant.City} · {restaurant.Address}</span></button>)}{visibleRestaurants.length === 0 && <p className="restaurant-picker-empty">No restaurant names found.</p>}</div>}</div></label>{selectedRestaurant && <div className="restaurant-directory-grid">{csvColumns.map(([label, key]) => <div className="restaurant-directory-field" key={key}><span>{label}</span><strong>{selectedRestaurant[label] || "Not listed"}</strong></div>)}</div>}</div><div className="complaint-form-section"><div className="complaint-section-heading"><span>02</span><div><h2>Describe the concern</h2><p>This report will be attached to your civilian account.</p></div></div><label>Complaint context<textarea value={context} onChange={(event) => setContext(event.target.value)} required minLength="10" maxLength="5000" rows="6" placeholder="Tell us what you observed, when it happened, and why it may be unsafe." /></label></div><div className="complaint-form-section"><div className="complaint-section-heading"><span>03</span><div><h2>Add evidence</h2><p>Photos help officers understand and verify the concern.</p></div></div><label className="evidence-upload"><FileImage size={20} /><span>Choose up to 5 photos<input type="file" accept="image/*" multiple onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 5))} /></span></label>{files.length > 0 && <div className="evidence-file-list">{files.map((file) => <span key={file.name}><CheckCircle2 size={14} /> {file.name}</span>)}</div>}</div>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status"><CheckCircle2 size={16} /> {message}</p>}<div className="complaint-form-actions"><span><ShieldCheck size={15} /> Submitted as {user.username}</span><button className="primary-action" type="submit" disabled={submitting}><Send size={16} /> {submitting ? "Submitting..." : "Submit complaint"}</button></div></form></section>
}
export default RaiseComplaint
