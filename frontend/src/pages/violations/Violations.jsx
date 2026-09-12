import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Search } from "lucide-react"
import Loading from "../../components/Loading"
import { getViolations } from "../../services/violationsApi"

const severities = ["Critical", "High", "Medium", "Low"]
const statuses = ["Open", "In Progress", "Resolved"]

function Violations() {
	const [violations, setViolations] = useState([])
	const [filters, setFilters] = useState({ establishment: "", type: "", severity: "", status: "", date: "" })
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		getViolations().then(setViolations).catch(() => setError("Violations could not be loaded.")).finally(() => setLoading(false))
	}, [])

	const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
	const filteredViolations = violations.filter((violation) =>
		(!filters.establishment || violation.establishment === filters.establishment) &&
		(!filters.type || violation.type === filters.type) &&
		(!filters.severity || violation.severity === filters.severity) &&
		(!filters.status || violation.status === filters.status) &&
		(!filters.date || violation.date.includes(filters.date)),
	)
	const count = (field, value) => violations.filter((violation) => violation[field] === value).length

	return (
		<section className="violation-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header violation-page-header"><div><h1>Violations</h1><p>Track every food-safety issue found during inspections.</p></div></div>
			{loading && <Loading />}
			{error && <p role="alert" className="data-error">{error}</p>}
			{!loading && !error && <>
				<div className="violation-summary-grid">
					<div className="summary-card"><span>Total Violations</span><strong>{violations.length}</strong></div>
					<div className="summary-card summary-card--critical"><span>Critical</span><strong>{count("severity", "Critical")}</strong></div>
					<div className="summary-card summary-card--high"><span>High</span><strong>{count("severity", "High")}</strong></div>
					<div className="summary-card summary-card--medium"><span>Medium</span><strong>{count("severity", "Medium")}</strong></div>
					<div className="summary-card summary-card--low"><span>Low</span><strong>{count("severity", "Low")}</strong></div>
					<div className="summary-card"><span>Unresolved</span><strong>{violations.filter((violation) => violation.status !== "Resolved").length}</strong></div>
				</div>
				<div className="violation-filters"><label className="inspection-search"><Search size={16} /><input name="type" value={filters.type} onChange={updateFilter} placeholder="Search violation type" /></label><select name="establishment" value={filters.establishment} onChange={updateFilter}><option value="">All establishments</option>{[...new Set(violations.map((item) => item.establishment))].map((name) => <option key={name}>{name}</option>)}</select><select name="severity" value={filters.severity} onChange={updateFilter}><option value="">All severities</option>{severities.map((severity) => <option key={severity}>{severity}</option>)}</select><select name="status" value={filters.status} onChange={updateFilter}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><input name="date" value={filters.date} onChange={updateFilter} placeholder="Date, e.g. Sep 2026" /></div>
				<div className="establishment-table-card violation-table-card"><div className="card-header"><div><h2>Violation list</h2><p>{filteredViolations.length} issue{filteredViolations.length === 1 ? "" : "s"} shown</p></div></div><div className="table-container"><table><thead><tr><th>Violation ID</th><th>Establishment</th><th>Violation</th><th>Severity</th><th>Inspection date</th><th>Status</th></tr></thead><tbody>{filteredViolations.map((violation) => <tr key={violation.id}><td><Link className="establishment-name" to={`/violations/${violation.id}`}>{violation.id}</Link></td><td>{violation.establishment}</td><td>{violation.type}</td><td><span className={`severity severity--${violation.severity.toLowerCase()}`}>{violation.severity}</span></td><td>{violation.date}</td><td><span className={`inspection-status inspection-status--${violation.status.toLowerCase().replace(" ", "-")}`}>{violation.status}</span></td></tr>)}</tbody></table></div></div>
			</>}
		</section>
	)
}

export default Violations
