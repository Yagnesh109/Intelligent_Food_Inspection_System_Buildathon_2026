import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CalendarPlus, Search } from "lucide-react"
import Loading from "../../components/Loading"
import { getInspections } from "../../services/inspectionsApi"

const statuses = ["Scheduled", "In Progress", "Completed", "Overdue"]
const types = ["Routine", "Follow-up"]

function Inspections() {
	const [inspections, setInspections] = useState([])
	const [filters, setFilters] = useState({ search: "", inspector: "", date: "", status: "", type: "" })
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		getInspections().then(setInspections).catch(() => setError("Inspections could not be loaded.")).finally(() => setLoading(false))
	}, [])

	const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
	const filteredInspections = inspections.filter((inspection) => {
		const search = filters.search.toLowerCase()
		return (!search || inspection.id.toLowerCase().includes(search) || inspection.establishment.toLowerCase().includes(search)) &&
			(!filters.inspector || inspection.inspector === filters.inspector) &&
			(!filters.date || inspection.date.includes(filters.date)) &&
			(!filters.status || inspection.status === filters.status) &&
			(!filters.type || inspection.type === filters.type)
	})
	const count = (status) => inspections.filter((inspection) => inspection.status === status).length

	return (
		<section className="inspection-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header inspection-page-header"><div><h1>Inspections</h1><p>Schedule, conduct, and track every food safety inspection.</p></div><Link className="primary-action" to="/inspections/new"><CalendarPlus size={17} /> New inspection</Link></div>
			{loading && <Loading />}
			{error && <p role="alert" className="data-error">{error}</p>}
			{!loading && !error && <>
				<div className="inspection-summary-grid"><div className="summary-card"><span>Total Inspections</span><strong>{inspections.length}</strong></div><div className="summary-card"><span>Scheduled</span><strong>{count("Scheduled")}</strong></div><div className="summary-card"><span>Completed</span><strong>{count("Completed")}</strong></div><div className="summary-card"><span>Overdue</span><strong>{count("Overdue")}</strong></div></div>
				<div className="inspection-filters"><label className="inspection-search"><Search size={16} /><input name="search" value={filters.search} onChange={updateFilter} placeholder="Search ID or establishment" /></label><select name="inspector" value={filters.inspector} onChange={updateFilter}><option value="">All inspectors</option>{[...new Set(inspections.map((item) => item.inspector))].map((inspector) => <option key={inspector}>{inspector}</option>)}</select><input name="date" value={filters.date} onChange={updateFilter} placeholder="Date, e.g. Sep 2026" /><select name="status" value={filters.status} onChange={updateFilter}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><select name="type" value={filters.type} onChange={updateFilter}><option value="">All types</option>{types.map((type) => <option key={type}>{type}</option>)}</select></div>
				<div className="establishment-table-card inspection-table-card"><div className="card-header"><div><h2>Inspection list</h2><p>{filteredInspections.length} inspection{filteredInspections.length === 1 ? "" : "s"} shown</p></div></div><div className="table-container"><table><thead><tr><th>Inspection ID</th><th>Establishment</th><th>Inspector</th><th>Date</th><th>Type</th><th>Status</th></tr></thead><tbody>{filteredInspections.map((inspection) => <tr key={inspection.id}><td><Link className="establishment-name" to={`/inspections/${inspection.id}`}>{inspection.id}</Link></td><td>{inspection.establishment}</td><td>{inspection.inspector}</td><td>{inspection.date}</td><td>{inspection.type}</td><td><span className={`inspection-status inspection-status--${inspection.status.toLowerCase().replace(" ", "-")}`}>{inspection.status}</span></td></tr>)}</tbody></table></div></div>
			</>}
		</section>
	)
}

export default Inspections
