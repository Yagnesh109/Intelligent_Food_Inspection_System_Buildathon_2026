import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, CheckCircle2 } from "lucide-react"
import RiskBadge from "../../components/RiskBadge"

const inspectionTypes = ["Routine", "Follow-up", "Complaint-based"]
const priorities = ["Low", "Medium", "High", "Critical"]
const inspectors = ["Amit", "Priya", "Rahul"]
const scopes = [
	"Food Storage",
	"Temperature Control",
	"Food Handling",
	"Sanitation & Hygiene",
	"Pest Control",
	"Cross-Contamination",
	"Expired Food",
	"Facility Hygiene",
]

function CreateInspection() {
	const navigate = useNavigate()
	const [establishments, setEstablishments] = useState([])
	const [form, setForm] = useState({ establishment: "", type: "Routine", date: "", inspector: "", priority: "Medium", notes: "", scope: scopes })
	const [toastVisible, setToastVisible] = useState(false)

	useEffect(() => {
		fetch("/data/restaurants.json")
			.then((response) => response.json())
			.then(setEstablishments)
	}, [])

	const selectedEstablishment = establishments.find((item) => item.id === form.establishment)

	const updateField = (event) => {
		const { name, value } = event.target
		setForm((current) => ({ ...current, [name]: value }))
	}

	const toggleScope = (scope) => {
		setForm((current) => ({
			...current,
			scope: current.scope.includes(scope) ? current.scope.filter((item) => item !== scope) : [...current.scope, scope],
		}))
	}

	const handleSubmit = (event) => {
		event.preventDefault()
		setToastVisible(true)
		window.setTimeout(() => setToastVisible(false), 4000)
	}

	return (
		<section className="create-inspection-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/inspections"><ArrowLeft size={16} /> All inspections</Link></div>
			<div className="page-header create-inspection-header"><div><p className="details-eyebrow">Inspection lifecycle</p><h1>Create New Inspection</h1><p>Schedule the next inspection and define its safety scope.</p></div></div>

			<form className="inspection-form" onSubmit={handleSubmit}>
				<div className="form-section">
					<div className="form-section-heading"><span>01</span><div><h2>Establishment</h2><p>Select the location to inspect.</p></div></div>
					<div className="form-grid">
						<label className="form-field form-field--wide">Select Establishment<select name="establishment" value={form.establishment} onChange={updateField} required><option value="">Choose an establishment</option>{establishments.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
						<label className="form-field">Category<input value={selectedEstablishment ? "Restaurant" : ""} placeholder="Auto-filled" readOnly /></label>
						<label className="form-field">Address<input value={selectedEstablishment ? `${selectedEstablishment.location} · Food safety district` : ""} placeholder="Auto-filled" readOnly /></label>
						<div className="form-field"><span>Current Risk Level</span><div className="form-readonly">{selectedEstablishment ? <RiskBadge risk={selectedEstablishment.riskLevel} /> : <span className="form-muted">Select an establishment</span>}</div></div>
					</div>
				</div>

				<div className="form-section">
					<div className="form-section-heading"><span>02</span><div><h2>Inspection Details</h2><p>Set the schedule, owner, and priority.</p></div></div>
					<div className="form-grid">
						<label className="form-field">Inspection Type<select name="type" value={form.type} onChange={updateField}>{inspectionTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
						<label className="form-field">Inspection Date<input name="date" type="date" value={form.date} onChange={updateField} required /></label>
						<label className="form-field">Assigned Inspector<select name="inspector" value={form.inspector} onChange={updateField} required><option value="">Choose an inspector</option>{inspectors.map((inspector) => <option key={inspector}>{inspector}</option>)}</select></label>
						<label className="form-field">Priority<select name="priority" value={form.priority} onChange={updateField}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
					</div>
				</div>

				<div className="form-section">
					<div className="form-section-heading"><span>03</span><div><h2>Inspection Scope</h2><p>Select the safety areas to check.</p></div></div>
					<div className="scope-grid">{scopes.map((scope) => <label className="scope-option" key={scope}><input type="checkbox" checked={form.scope.includes(scope)} onChange={() => toggleScope(scope)} /><span>{scope}</span></label>)}</div>
				</div>

				<div className="form-section">
					<div className="form-section-heading"><span>04</span><div><h2>Additional Information</h2><p>Add context for the assigned inspector.</p></div></div>
					<div className="form-grid form-grid--single"><label className="form-field">Reason / Notes<textarea name="notes" value={form.notes} onChange={updateField} rows="4" placeholder="Add a reason or notes for this inspection" /></label><div className="previous-summary"><strong>Previous inspection summary</strong><p>{selectedEstablishment ? selectedEstablishment.riskReason : "Select an establishment to show its previous inspection summary."}</p></div></div>
				</div>

				<div className="form-actions"><button className="secondary-action" type="button" onClick={() => navigate("/inspections")}>Cancel</button><button className="primary-action" type="submit">Create Inspection</button></div>
			</form>

			{toastVisible && <div className="inspection-toast" role="status"><CheckCircle2 size={20} /><div><strong>Inspection created</strong><span>Inspection create type OK</span></div></div>}
		</section>
	)
}

export default CreateInspection
