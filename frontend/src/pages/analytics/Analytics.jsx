import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Activity, ArrowLeft, BarChart3, CheckCircle2, ShieldAlert, Users } from "lucide-react"
import Loading from "../../components/Loading"

const riskLevels = ["Low", "Medium", "High", "Critical"]
const severities = ["Low", "Medium", "High", "Critical"]

function Analytics() {
	const [data, setData] = useState(null)
	const [error, setError] = useState("")

	useEffect(() => {
		Promise.all([
			fetch("/data/inspections.json").then((response) => response.json()),
			fetch("/data/violations.json").then((response) => response.json()),
			fetch("/data/corrective-actions.json").then((response) => response.json()),
			fetch("/data/restaurants.json").then((response) => response.json()),
		])
			.then(([inspections, violations, actions, establishments]) => setData({ inspections, violations, actions, establishments }))
			.catch(() => setError("Analytics data could not be loaded."))
	}, [])

	if (error) return <p role="alert" className="data-error">{error}</p>
	if (!data) return <Loading />

	const { inspections, violations, actions, establishments } = data
	const completedInspections = inspections.filter((item) => item.status === "Completed").length
	const overdueInspections = inspections.filter((item) => item.status === "Overdue").length
	const averageCompliance = Math.round(establishments.reduce((sum, item) => sum + item.compliance, 0) / establishments.length)
	const highRisk = establishments.filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical").length
	const count = (items, field, value) => items.filter((item) => item[field] === value).length
	const typeCounts = [...new Set(violations.map((item) => item.type))].map((type) => ({ type, count: count(violations, "type", type) })).sort((a, b) => b.count - a.count)
	const maxTypeCount = Math.max(...typeCounts.map((item) => item.count), 1)
	const inspectors = [...new Set(inspections.map((item) => item.inspector))].map((inspector) => ({ inspector, completed: count(inspections, "inspector", inspector) && count(inspections.filter((item) => item.status === "Completed"), "inspector", inspector), pending: inspections.filter((item) => item.inspector === inspector && item.status !== "Completed").length, followups: inspections.filter((item) => item.inspector === inspector && item.type === "Follow-up").length }))

	return (
		<section className="analytics-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header analytics-page-header"><div><h1>Analytics</h1><p>Track inspection trends, risk movement, compliance, and operational performance.</p></div></div>

			<div className="analytics-summary-grid"><div className="summary-card"><span>Total Inspections</span><strong>{inspections.length}</strong></div><div className="summary-card"><span>Total Violations</span><strong>{violations.length}</strong></div><div className="summary-card"><span>Average Compliance Score</span><strong>{averageCompliance}%</strong></div><div className="summary-card analytics-summary--risk"><span>High-Risk Establishments</span><strong>{highRisk}</strong></div></div>

			<div className="analytics-grid analytics-grid--top"><article className="details-card"><div className="card-header"><div><h2><Activity size={18} /> Inspection trends</h2><p>Monthly activity and completion status</p></div></div><div className="trend-chart"><div className="trend-axis"><span>Sep 2026</span><span>Inspections</span></div><div className="trend-bars"><div className="trend-bar-group"><span className="trend-bar trend-bar--total" style={{ height: `${Math.max(25, inspections.length * 26)}%` }} /><span className="trend-bar trend-bar--completed" style={{ height: `${Math.max(12, completedInspections * 26)}%` }} /><span className="trend-bar trend-bar--overdue" style={{ height: `${Math.max(12, overdueInspections * 26)}%` }} /><small>Current month</small></div></div><div className="chart-legend"><span><i className="legend-dot legend-dot--total" /> Total</span><span><i className="legend-dot legend-dot--completed" /> Completed</span><span><i className="legend-dot legend-dot--overdue" /> Overdue</span></div></div></article><article className="details-card"><div className="card-header"><div><h2><BarChart3 size={18} /> Violation trends</h2><p>Most common violation types</p></div></div><div className="horizontal-bars">{typeCounts.map((item) => <div className="horizontal-bar-row" key={item.type}><div><span>{item.type}</span><strong>{item.count}</strong></div><div className="horizontal-bar-track"><span style={{ width: `${(item.count / maxTypeCount) * 100}%` }} /></div></div>)}</div></article></div>

			<div className="analytics-grid analytics-grid--middle"><article className="details-card"><div className="card-header"><div><h2><ShieldAlert size={18} /> Risk trends</h2><p>Current risk distribution</p></div></div><div className="analytics-risk-list">{riskLevels.map((level) => <div key={level}><span className={`risk-dot risk-dot--${level.toLowerCase()}`} /><span>{level}</span><strong>{count(establishments, "riskLevel", level)}</strong></div>)}</div></article><article className="details-card"><div className="card-header"><div><h2>Violations by severity</h2><p>Severity mix across findings</p></div></div><div className="severity-list">{severities.map((severity) => <div key={severity}><span className={`severity severity--${severity.toLowerCase()}`}>{severity}</span><div className="severity-track"><span style={{ width: `${(count(violations, "severity", severity) / Math.max(violations.length, 1)) * 100}%` }} /></div><strong>{count(violations, "severity", severity)}</strong></div>)}</div></article><article className="details-card"><div className="card-header"><div><h2><CheckCircle2 size={18} /> Corrective actions</h2><p>Resolution performance</p></div></div><div className="analytics-stat-list"><div><span>Pending</span><strong>{count(actions, "status", "Pending")}</strong></div><div><span>In Progress</span><strong>{count(actions, "status", "In Progress")}</strong></div><div><span>Completed</span><strong>{count(actions, "status", "Completed")}</strong></div><div><span>Overdue</span><strong>{count(actions, "status", "Overdue")}</strong></div><small>Average resolution time: 3.5 days</small></div></article></div>

			<div className="analytics-grid analytics-grid--bottom"><article className="establishment-table-card analytics-table-card"><div className="card-header"><div><h2>Establishment performance</h2><p>Compliance score and risk movement</p></div></div><div className="table-container"><table><thead><tr><th>Establishment</th><th>Compliance</th><th>Risk score</th><th>Trend</th></tr></thead><tbody>{[...establishments].sort((a, b) => b.compliance - a.compliance).map((item) => <tr key={item.id}><td>{item.name}</td><td><div className="performance-cell"><span className="performance-track"><i style={{ width: `${item.compliance}%` }} /></span><strong>{item.compliance}%</strong></div></td><td>{item.riskScore}</td><td><span className={item.compliance >= 80 ? "trend-up" : "trend-down"}>{item.compliance >= 80 ? "Improving" : "Needs attention"}</span></td></tr>)}</tbody></table></div></article><article className="details-card"><div className="card-header"><div><h2><Users size={18} /> Inspector performance</h2><p>Workload and follow-up statistics</p></div></div><div className="inspector-list">{inspectors.map((item) => <div className="inspector-row" key={item.inspector}><div><strong>{item.inspector}</strong><span>{item.followups} follow-up inspections</span></div><div><b>{item.completed}</b><span>completed</span></div><div><b>{item.pending}</b><span>pending</span></div></div>)}</div></article></div>
		</section>
	)
}

export default Analytics
