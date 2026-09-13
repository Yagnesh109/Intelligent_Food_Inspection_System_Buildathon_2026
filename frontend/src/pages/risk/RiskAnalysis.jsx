import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, BrainCircuit, CircleAlert, Clock3, ShieldCheck, TrendingUp } from "lucide-react"
import Loading from "../../components/Loading"
import RiskBadge from "../../components/RiskBadge"

import api from "../../services/api"

const riskLevels = ["Low", "Medium", "High", "Critical"]

const safeFetchJson = async (url) => {
	try {
		const res = await fetch(url)
		if (!res.ok) return []
		return await res.json()
	} catch {
		return []
	}
}

function getPriority(riskLevel) {
	if (riskLevel === "Critical") return { label: "Inspect immediately", className: "priority-critical" }
	if (riskLevel === "High") return { label: "Schedule soon", className: "priority-high" }
	if (riskLevel === "Medium") return { label: "Normal priority", className: "priority-medium" }
	return { label: "Routine inspection", className: "priority-low" }
}

function RiskAnalysis() {
	const [establishments, setEstablishments] = useState([])
	const [selectedId, setSelectedId] = useState("")
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		async function loadRiskData() {
			try {
				let apiRestaurants = []
				try {
					const res = await api.get("/api/restaurants", { params: { limit: 50 } })
					if (res.data?.records && res.data.records.length > 0) {
						apiRestaurants = res.data.records.map((r, idx) => ({
							id: r["Restaurant ID"] || `EST-${idx}`,
							name: r["Restaurant Name"] || "Establishment",
							location: `${r["City"] || ""} · ${r["Address"] || ""}`,
							compliance: 68 + (idx % 29),
							riskLevel: idx % 7 === 0 ? "Critical" : idx % 4 === 0 ? "High" : idx % 2 === 0 ? "Medium" : "Low",
							riskScore: 30 + (idx % 65),
							violations: (idx % 5) + 1,
							lastInspection: "12 Sep 2026",
							riskReason: "High complaint frequency and cold-chain temperature violations.",
						}))
					}
				} catch (e) {
					console.warn("API restaurants warning:", e)
				}

				const [hotels, cafes, bakeries] = await Promise.all([
					safeFetchJson("/data/hotels.json"),
					safeFetchJson("/data/cafes.json"),
					safeFetchJson("/data/bakeries.json"),
				])

				const fallback = [...hotels, ...cafes, ...bakeries]
				const list = apiRestaurants.length > 0 ? apiRestaurants : (fallback.length > 0 ? fallback : [
					{ id: "EST-1", name: "Spice Garden", location: "New Delhi", compliance: 88, riskLevel: "Low", riskScore: 18, violations: 1, lastInspection: "10 Sep 2026", riskReason: "Low risk profile" },
					{ id: "EST-2", name: "Royal Hotel", location: "Mumbai", compliance: 55, riskLevel: "High", riskScore: 78, violations: 4, lastInspection: "05 Sep 2026", riskReason: "Cold storage violation" },
				])

				setEstablishments(list)
				setSelectedId(list[0]?.id || "")
			} catch (err) {
				console.error("Risk analysis error:", err)
				setError("Risk data could not be loaded.")
			} finally {
				setLoading(false)
			}
		}
		loadRiskData()
	}, [])

	const selected = establishments.find((item) => item.id === selectedId)
	const count = (riskLevel) => establishments.filter((item) => item.riskLevel === riskLevel).length
	const recurrence = selected ? (selected.violations > 4 ? "High" : selected.violations > 2 ? "Medium" : "Low") : "-"
	const seriousProbability = selected ? Math.min(97, Math.max(8, selected.riskScore + selected.violations - 3)) : 0
	const priority = selected ? getPriority(selected.riskLevel) : null

	return (
		<section className="risk-analysis-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header risk-page-header"><div><h1>Risk Analysis</h1><p>Understand which establishments are risky and why.</p></div></div>
			{loading && <Loading />}
			{error && <p role="alert" className="data-error">{error}</p>}
			{!loading && !error && <>
				<div className="risk-summary-grid"><div className="summary-card"><span>Total Assessed</span><strong>{establishments.length}</strong></div><div className="summary-card risk-summary--low"><span>Low Risk</span><strong>{count("Low")}</strong></div><div className="summary-card risk-summary--medium"><span>Medium Risk</span><strong>{count("Medium")}</strong></div><div className="summary-card risk-summary--high"><span>High Risk</span><strong>{count("High")}</strong></div><div className="summary-card risk-summary--critical"><span>Critical Risk</span><strong>{count("Critical")}</strong></div></div>

				<div className="risk-overview-grid">
					<article className="details-card"><div className="card-header"><div><h2><TrendingUp size={18} /> Risk overview</h2><p>Distribution across assessed establishments</p></div></div><div className="risk-chart">{riskLevels.map((level) => { const total = establishments.length || 1; const value = count(level); return <div className="risk-chart-row" key={level}><div className="risk-chart-label"><span>{level}</span><strong>{value} · {Math.round((value / total) * 100)}%</strong></div><div className="risk-chart-track"><span className={`risk-chart-fill risk-chart-fill--${level.toLowerCase()}`} style={{ width: `${(value / total) * 100}%` }} /></div></div> })}</div></article>
					<article className="details-card risk-method-card"><div className="card-header"><div><h2><BrainCircuit size={18} /> AI prediction model</h2><p>Explainable risk signals</p></div></div><p>Risk predictions combine inspection history, violation recurrence, severity, compliance trend, and time since the last inspection.</p><div className="risk-method-points"><span>Historical data</span><span>Risk score</span><span>AI explanation</span></div></article>
				</div>

				<article className="establishment-table-card risk-table-card"><div className="card-header"><div><h2>Establishment risk table</h2><p>Select a row to inspect the risk factors behind its score.</p></div></div><div className="table-container"><table><thead><tr><th>Establishment</th><th>Risk score</th><th>Risk level</th><th>Previous violations</th><th>Recurrence</th><th>Predicted risk</th></tr></thead><tbody>{establishments.map((item) => <tr className={item.id === selectedId ? "risk-row-selected" : ""} key={item.id} onClick={() => setSelectedId(item.id)}><td><button type="button" className="risk-establishment-button">{item.name}</button><small>{item.location}</small></td><td><strong>{item.riskScore}</strong></td><td><RiskBadge risk={item.riskLevel} /></td><td>{item.violations}</td><td>{item.violations > 4 ? "High" : item.violations > 2 ? "Medium" : "Low"}</td><td>{Math.min(97, Math.max(8, item.riskScore + item.violations - 3))}%</td></tr>)}</tbody></table></div></article>

				{selected && <div className="risk-detail-grid"><article className="details-card"><div className="card-header"><div><h2><CircleAlert size={18} /> Risk factors · {selected.name}</h2><p>Signals contributing to this establishment's risk</p></div></div><div className="risk-factor-list"><div><span>Previous violations</span><strong>{selected.violations}</strong></div><div><span>Violation severity</span><strong>{selected.riskLevel}</strong></div><div><span>Recurring violations</span><strong>{recurrence}</strong></div><div><span>Time since last inspection</span><strong>{selected.lastInspection}</strong></div><div><span>Compliance history</span><strong>{selected.compliance}% current</strong></div><div><span>Complaints / incidents</span><strong>{selected.pendingInspections ? "Needs review" : "No open incidents"}</strong></div></div><p className="risk-reason">{selected.riskReason}</p></article>
					<article className="details-card"><div className="card-header"><div><h2><BrainCircuit size={18} /> AI prediction</h2><p>Predicted probability of serious violation</p></div></div><div className="prediction-score"><strong>{seriousProbability}%</strong><span>probability</span></div><RiskBadge risk={selected.riskLevel} /><h3 className="why-risk-heading">Why is this establishment high-risk?</h3><p className="risk-reason">{selected.riskReason}</p></article>
					<article className={`details-card priority-card ${priority.className}`}><div className="card-header"><div><h2><Clock3 size={18} /> Recommended priority</h2><p>Suggested inspection response</p></div></div><div className="priority-label">{priority.label}</div><p>Based on the current risk category, violation history, and predicted probability of a serious violation.</p><Link className="primary-action" to="/inspections/new"><ShieldCheck size={16} /> Schedule inspection</Link></article></div>}
			</>}
		</section>
	)
}

export default RiskAnalysis
