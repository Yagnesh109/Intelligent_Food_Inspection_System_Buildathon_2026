import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { AlertTriangle, ArrowUpRight, CalendarClock, CheckCircle2, ClipboardList, Megaphone, UserRoundCheck, Wrench } from "lucide-react"
import Loading from "../../components/Loading"

const safeFetchJson = async (url) => {
	try {
		const res = await fetch(url)
		if (!res.ok) return []
		return await res.json()
	} catch {
		return []
	}
}

function ManagerDashboard() {
	const [data, setData] = useState(null)
	const [error, setError] = useState("")

	useEffect(() => {
		async function loadManagerData() {
			try {
				const [inspections, actions, hotels, cafes, bakeries] = await Promise.all([
					safeFetchJson("/data/inspections.json"),
					safeFetchJson("/data/corrective-actions.json"),
					safeFetchJson("/data/hotels.json"),
					safeFetchJson("/data/cafes.json"),
					safeFetchJson("/data/bakeries.json"),
				])
				const fallback = [...hotels, ...cafes, ...bakeries]
				const establishments = fallback.length > 0 ? fallback : [
					{ id: "EST-1", name: "Spice Garden", location: "New Delhi", compliance: 88 },
					{ id: "EST-2", name: "Royal Hotel", location: "Mumbai", compliance: 55 },
				]
				setData({
					establishments,
					inspections: inspections.length > 0 ? inspections : [],
					actions: actions.length > 0 ? actions : [],
				})
			} catch (err) {
				console.error("Manager dashboard error:", err)
				setError("Manager dashboard data could not be loaded.")
			}
		}
		loadManagerData()
	}, [])

	if (error) return <p role="alert" className="data-error">{error}</p>
	if (!data) return <Loading />

	const { establishments, inspections, actions } = data
	const scheduled = inspections.filter((item) => item.status === "Scheduled")
	const overdue = inspections.filter((item) => item.status === "Overdue")
	const openActions = actions.filter((item) => item.status !== "Completed")
	const averageCompliance = Math.round(establishments.reduce((sum, item) => sum + item.compliance, 0) / Math.max(establishments.length, 1))

	return <section className="manager-dashboard">
		<div className="dashboard-page-header"><div><p className="details-eyebrow">Operations control room</p><h1>Manager Dashboard</h1><p>Coordinate inspection work, respond to public concerns, and keep corrective actions moving.</p></div><span className="dashboard-live-status"><span /> Operations live</span></div>
		<div className="dashboard-summary-grid"><div className="summary-card"><div className="dashboard-summary-icon"><Megaphone size={18} /></div><span>Complaints to review</span><strong>6</strong></div><div className="summary-card"><div className="dashboard-summary-icon dashboard-summary-icon--action"><ClipboardList size={18} /></div><span>Inspection requests</span><strong>{scheduled.length + 2}</strong></div><div className="summary-card"><div className="dashboard-summary-icon dashboard-summary-icon--warning"><UserRoundCheck size={18} /></div><span>Unassigned visits</span><strong>2</strong></div><div className="summary-card dashboard-summary--risk"><div className="dashboard-summary-icon dashboard-summary-icon--danger"><CalendarClock size={18} /></div><span>Overdue inspections</span><strong>{overdue.length}</strong></div><div className="summary-card dashboard-summary--actions"><div className="dashboard-summary-icon dashboard-summary-icon--action"><Wrench size={18} /></div><span>Open actions</span><strong>{openActions.length}</strong></div></div>
		<div className="dashboard-section-grid dashboard-section-grid--top"><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Workload overview</h2><p>Current operational queues</p></div><Link to="/running-inspections"><ArrowUpRight size={17} /></Link></div><div className="dashboard-overview-stat"><span>Average compliance</span><strong>{averageCompliance}%</strong></div><div className="dashboard-overview-stat"><span>Scheduled inspections</span><strong>{scheduled.length}</strong></div><div className="dashboard-overview-stat dashboard-overview-stat--danger"><span>Overdue inspections</span><strong>{overdue.length}</strong></div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Running Inspections</h2><p>Active inspection queue</p></div><Link to="/running-inspections"><ArrowUpRight size={17} /></Link></div><div className="dashboard-priority-list">{scheduled.slice(0, 3).map((item) => <Link to={`/running-inspections`} key={item.id}><ClipboardList size={16} /><span>{item.status}<strong>{item.establishment} · {item.inspector}</strong></span></Link>)}</div></article></div>
		<div className="dashboard-section-grid dashboard-section-grid--bottom"><article className="dashboard-panel dashboard-panel--wide"><div className="dashboard-panel-header"><div><h2>Inspection pipeline</h2><p>Visits that need coordination today</p></div><Link to="/create-inspection"><ArrowUpRight size={17} /></Link></div><div className="dashboard-risk-table"><div className="dashboard-risk-table-header"><span>Establishment</span><span>Risk</span><span>Inspector</span><span>Status</span></div>{inspections.slice(0, 4).map((item) => <div className="dashboard-risk-table-row" key={item.id}><strong>{item.establishment}<small>{item.address}</small></strong><b>{item.riskScore}</b><span>{item.inspector}</span><span className={item.status === "Overdue" ? "inspection-status inspection-status--overdue" : "inspection-status inspection-status--scheduled"}>{item.status}</span></div>)}</div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Quick actions</h2><p>Move work forward</p></div></div><div className="dashboard-priority-list"><Link to="/complaints"><Megaphone size={16} /><span>Review complaints<strong>6 waiting for screening</strong></span></Link><Link to="/create-inspection"><CalendarClock size={16} /><span>Create inspection<strong>Schedule new visits</strong></span></Link><Link to="/running-inspections"><ClipboardList size={16} /><span>Running inspections<strong>View active queue</strong></span></Link></div></article></div>
	</section>
}
export default ManagerDashboard
