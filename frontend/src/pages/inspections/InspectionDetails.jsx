import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Camera, CheckCircle2, ClipboardCheck, ClipboardList, TriangleAlert } from "lucide-react"
import Loading from "../../components/Loading"
import RiskBadge from "../../components/RiskBadge"
import { getInspection } from "../../services/inspectionsApi"

function InspectionDetails() {
	const { id } = useParams()
	const [inspection, setInspection] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => { getInspection(id).then(setInspection).catch(() => setError("Inspection could not be loaded.")).finally(() => setLoading(false)) }, [id])
	if (loading) return <Loading />
	if (error || !inspection) return <p role="alert" className="data-error">{error || "Inspection not found."}</p>

	return (
		<section className="inspection-details-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/inspections"><ArrowLeft size={16} /> All inspections</Link></div>
			<div className="details-heading"><div><p className="details-eyebrow">Inspection record</p><h1>{inspection.id} · {inspection.establishment}</h1><p>{inspection.establishmentCategory} · {inspection.address}</p></div><span className={`inspection-status inspection-status--${inspection.status.toLowerCase().replace(" ", "-")}`}>{inspection.status}</span></div>
			<div className="detail-summary-grid inspection-detail-summary"><div className="summary-card"><span>Inspector</span><strong className="summary-card__small">{inspection.inspector}</strong></div><div className="summary-card"><span>Date</span><strong className="summary-card__small">{inspection.date}</strong></div><div className="summary-card"><span>Inspection type</span><strong className="summary-card__small">{inspection.type}</strong></div><div className="summary-card"><span>Current risk</span><RiskBadge risk={inspection.riskLevel} /></div></div>
			<div className="details-grid inspection-details-grid">
				<article className="details-card details-card--wide"><div className="card-header"><div><h2><ClipboardCheck size={18} /> Safety checklist</h2><p>Inspection controls and completion status</p></div></div><div className="checklist-grid">{inspection.checklist.map((item) => <div className="checklist-item" key={item.name}><span>{item.name}</span><b className={`checklist-status checklist-status--${item.status.toLowerCase().replace(" ", "-")}`}>{item.status}</b></div>)}</div></article>
				<article className="details-card details-card--wide"><div className="card-header"><div><h2><TriangleAlert size={18} /> Findings & violations</h2><p>Issues recorded during this inspection</p></div></div><div className="finding-list">{inspection.findings.map((finding) => <div className="finding-row" key={finding.violation}><div><strong>{finding.violation}</strong><p>{finding.description}</p><small><Camera size={13} /> {finding.evidence}</small></div><span className={`severity severity--${finding.severity.toLowerCase()}`}>{finding.severity}</span></div>)}</div></article>
				<article className="details-card risk-explanation"><div className="card-header"><div><h2><TriangleAlert size={18} /> Risk assessment</h2><p>Risk score and contributing factors</p></div></div><div className="risk-score-display"><strong>{inspection.riskScore}</strong><span>/100</span></div><ul className="detail-list">{inspection.riskFactors.map((factor) => <li key={factor}>{factor}</li>)}</ul></article>
				<article className="details-card"><div className="card-header"><div><h2><CheckCircle2 size={18} /> Corrective actions</h2><p>Required action and submitted proof</p></div></div><div className="action-list">{inspection.correctiveActions.map((action) => <div className="action-row" key={action.action}><strong>{action.action}</strong><span>Deadline: {action.deadline}</span><span>Status: {action.status}</span><small>Proof: {action.proof}</small></div>)}</div></article>
				<article className="details-card details-card--wide"><div className="card-header"><div><h2><ClipboardList size={18} /> Re-inspection</h2><p>Follow-up schedule and compliance status</p></div></div><div className="reinspection-panel"><div><span>Follow-up date</span><strong>{inspection.reinspection.date}</strong></div><div><span>Status</span><strong>{inspection.reinspection.status}</strong></div><div><span>Compliance</span><strong>{inspection.reinspection.compliance}</strong></div></div></article>
			</div>
		</section>
	)
}

export default InspectionDetails
