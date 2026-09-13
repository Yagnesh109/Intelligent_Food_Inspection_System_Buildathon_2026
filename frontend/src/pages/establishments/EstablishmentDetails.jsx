import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Camera, CheckCircle2, ClipboardList, TriangleAlert } from "lucide-react"
import RiskBadge from "../../components/RiskBadge"
import Loading from "../../components/Loading"
import { getCategoryTitle } from "../../data/establishmentCategories"
import { getEstablishment } from "../../services/establishmentsApi"

function EstablishmentDetails() {
	const { category, id } = useParams()
	const [establishment, setEstablishment] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		let active = true
		getEstablishment(category, id)
			.then((data) => active && setEstablishment(data))
			.catch(() => active && setError("Establishment details could not be loaded."))
			.finally(() => active && setLoading(false))
		return () => { active = false }
	}, [category, id])

	if (loading) return <Loading />
	if (error || !establishment) return <p role="alert" className="data-error">{error || "Establishment not found."}</p>

	return (
		<section className="establishment-details-page">
			<div className="establishment-top-nav">
				<Link className="back-link" to={`/establishments/${category}`}><ArrowLeft size={16} /> Back to {getCategoryTitle(category)}</Link>
			</div>
			<div className="details-heading">
				<div><p className="details-eyebrow">{getCategoryTitle(category)} safety profile</p><h1>{establishment.name}</h1><p>{establishment.location} · Last inspection {establishment.lastInspection}</p></div>
				<RiskBadge risk={establishment.riskLevel} />
			</div>

			<div className="detail-summary-grid">
				<div className="summary-card"><span>Risk score</span><strong>{establishment.riskScore}/100</strong></div>
				<div className="summary-card"><span>Compliance</span><strong>{establishment.compliance}%</strong></div>
				<div className="summary-card"><span>Violations found</span><strong>{establishment.violations}</strong></div>
				<div className="summary-card"><span>Re-inspection</span><strong className="summary-card__small">{establishment.reinspectionStatus}</strong></div>
			</div>

			<div className="details-card directory-details-card"><div className="card-header"><div><h2>Directory details</h2><p>Imported restaurant directory record</p></div></div><div className="directory-details-grid"><div><span>Category</span><strong>{establishment.category || getCategoryTitle(category)}</strong></div><div><span>Complaint count</span><strong>{establishment.complaints}</strong></div><div><span>Restaurant ID</span><strong>{establishment.id}</strong></div><div><span>Country code</span><strong>{establishment["Country Code"] || "Not listed"}</strong></div><div><span>Address</span><strong>{establishment["Address"] || establishment.location}</strong></div><div><span>Locality</span><strong>{establishment["Locality Verbose"] || "Not listed"}</strong></div><div><span>Longitude</span><strong>{establishment["Longitude"] || "Not listed"}</strong></div><div><span>Latitude</span><strong>{establishment["Latitude"] || "Not listed"}</strong></div></div></div>

			<div className="details-grid">
				<article className="details-card details-card--wide"><div className="card-header"><div><h2><ClipboardList size={18} /> Inspection history</h2><p>Recorded inspection outcomes</p></div></div><div className="inspection-history">{establishment.inspections.map((inspection) => <div className="inspection-row" key={inspection.date}><strong>{inspection.date}</strong><span>{inspection.result}</span><b>{inspection.score}%</b></div>)}</div></article>
				<article className="details-card risk-explanation"><div className="card-header"><div><h2><TriangleAlert size={18} /> Why is risk high?</h2><p>Risk assessment explanation</p></div></div><p>{establishment.riskReason}</p></article>
				<article className="details-card"><div className="card-header"><div><h2>Violations found</h2><p>Open and recent findings</p></div></div><ul className="detail-list">{establishment.violationDetails.map((item) => <li key={item}>{item}</li>)}</ul></article>
				<article className="details-card"><div className="card-header"><div><h2><CheckCircle2 size={18} /> Corrective actions</h2><p>Recommended next steps</p></div></div><ul className="detail-list">{establishment.correctiveActions.map((item) => <li key={item}>{item}</li>)}</ul></article>
				<article className="details-card details-card--wide"><div className="card-header"><div><h2>Compliance history</h2><p>Recent compliance scores</p></div></div><div className="compliance-history">{establishment.complianceHistory.map((score, index) => <div className="compliance-history__bar" key={`${score}-${index}`}><span style={{ height: `${score}%` }}></span><small>{score}%</small></div>)}</div></article>
				<article className="details-card details-card--wide"><div className="card-header"><div><h2><Camera size={18} /> Inspection photos/evidence</h2><p>Evidence captured during inspections</p></div></div><div className="evidence-grid">{establishment.photos.map((photo) => <div className="evidence-placeholder" key={photo}><Camera size={20} /><span>{photo}</span></div>)}</div></article>
			</div>
		</section>
	)
}

export default EstablishmentDetails
