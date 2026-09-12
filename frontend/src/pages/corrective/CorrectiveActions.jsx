import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Search } from "lucide-react"
import Loading from "../../components/Loading"
import { getCorrectiveActions } from "../../services/correctiveActionsApi"

const statuses = ["Pending", "In Progress", "Completed", "Overdue"]
const priorities = ["Low", "Medium", "High", "Critical"]

function CorrectiveActions() {
	const [actions, setActions] = useState([])
	const [filters, setFilters] = useState({ search: "", priority: "", status: "" })
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		getCorrectiveActions().then(setActions).catch(() => setError("Corrective actions could not be loaded.")).finally(() => setLoading(false))
	}, [])

	const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
	const filteredActions = actions.filter((action) => {
		const search = filters.search.toLowerCase()
		return (!search || action.action.toLowerCase().includes(search) || action.establishment.toLowerCase().includes(search) || action.violation.toLowerCase().includes(search)) &&
			(!filters.priority || action.priority === filters.priority) && (!filters.status || action.status === filters.status)
	})
	const count = (status) => actions.filter((action) => action.status === status).length

	return (
		<section className="corrective-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header corrective-page-header"><div><h1>Corrective Actions</h1><p>Manage actions assigned to resolve food-safety violations.</p></div></div>
			{loading && <Loading />}
			{error && <p role="alert" className="data-error">{error}</p>}
			{!loading && !error && <>
				<div className="corrective-summary-grid"><div className="summary-card"><span>Total Actions</span><strong>{actions.length}</strong></div><div className="summary-card corrective-summary--pending"><span>Pending</span><strong>{count("Pending")}</strong></div><div className="summary-card corrective-summary--progress"><span>In Progress</span><strong>{count("In Progress")}</strong></div><div className="summary-card corrective-summary--completed"><span>Completed</span><strong>{count("Completed")}</strong></div><div className="summary-card corrective-summary--overdue"><span>Overdue</span><strong>{count("Overdue")}</strong></div></div>
				<div className="corrective-filters"><label className="inspection-search"><Search size={16} /><input name="search" value={filters.search} onChange={updateFilter} placeholder="Search action, establishment, or violation" /></label><select name="priority" value={filters.priority} onChange={updateFilter}><option value="">All priorities</option>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select><select name="status" value={filters.status} onChange={updateFilter}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div>
				<div className="establishment-table-card corrective-table-card"><div className="card-header"><div><h2>Action list</h2><p>{filteredActions.length} action{filteredActions.length === 1 ? "" : "s"} shown</p></div></div><div className="table-container"><table><thead><tr><th>Action</th><th>Establishment</th><th>Violation</th><th>Priority</th><th>Due date</th><th>Status</th></tr></thead><tbody>{filteredActions.map((action) => <tr key={action.id}><td><Link className="establishment-name" to={`/corrective-actions/${action.id}`}>{action.action}</Link></td><td>{action.establishment}</td><td>{action.violation}</td><td><span className={`severity severity--${action.priority.toLowerCase()}`}>{action.priority}</span></td><td>{action.dueDate}</td><td><span className={`inspection-status inspection-status--${action.status.toLowerCase().replace(" ", "-")}`}>{action.status}</span></td></tr>)}</tbody></table></div></div>
			</>}
		</section>
	)
}

export default CorrectiveActions
