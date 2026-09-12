import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Camera, CheckCircle2, ClipboardList, MapPin, TriangleAlert } from "lucide-react"
import Loading from "../../components/Loading"
import { getViolation } from "../../services/violationsApi"

function ViolationDetails() {
  const { id } = useParams()
  const [violation, setViolation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    getViolation(id).then(setViolation).catch(() => setError("Violation could not be loaded.")).finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loading />
  if (error || !violation) return <p role="alert" className="data-error">{error || "Violation not found."}</p>

  return (
    <section className="violation-details-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/violations"><ArrowLeft size={16} /> All violations</Link></div>
      <div className="details-heading"><div><p className="details-eyebrow">Violation details</p><h1>{violation.id} · {violation.type}</h1><p>{violation.establishment} · Inspection {violation.inspectionId}</p></div><div className="violation-detail-badges"><span className={`severity severity--${violation.severity.toLowerCase()}`}>{violation.severity}</span><span className={`inspection-status inspection-status--${violation.status.toLowerCase().replace(" ", "-")}`}>{violation.status}</span></div></div>
      <div className="details-grid violation-details-grid">
        <article className="details-card details-card--wide"><div className="card-header"><div><h2><MapPin size={18} /> Establishment & inspection</h2><p>Where and when the violation was found</p></div></div><div className="violation-meta-grid"><div><span>Establishment</span><strong>{violation.establishment}</strong></div><div><span>Inspection</span><strong>{violation.inspectionId}</strong></div><div><span>Inspection date</span><strong>{violation.date}</strong></div><div><span>Inspector</span><strong>{violation.inspector}</strong></div></div></article>
        <article className="details-card"><div className="card-header"><div><h2><TriangleAlert size={18} /> Violation type & severity</h2><p>Classification of the issue</p></div></div><div className="violation-classification"><strong>{violation.type}</strong><span className={`severity severity--${violation.severity.toLowerCase()}`}>{violation.severity} severity</span></div></article>
        <article className="details-card"><div className="card-header"><div><h2>Description / inspector remarks</h2><p>Inspection notes</p></div></div><p className="violation-description">{violation.description}</p><p className="violation-remarks">{violation.remarks}</p></article>
        <article className="details-card details-card--wide"><div className="card-header"><div><h2><Camera size={18} /> Photos / evidence</h2><p>Evidence attached to this violation</p></div></div><div className="evidence-grid">{violation.evidence.map((item) => <div className="evidence-placeholder" key={item}><Camera size={20} /><span>{item}</span></div>)}</div></article>
        <article className="details-card"><div className="card-header"><div><h2><CheckCircle2 size={18} /> Required corrective action</h2><p>Action needed to resolve the issue</p></div></div><p className="violation-description">{violation.correctiveAction}</p><div className="deadline-block"><span>Deadline</span><strong>{violation.deadline}</strong></div></article>
        <article className="details-card"><div className="card-header"><div><h2><ClipboardList size={18} /> Re-inspection</h2><p>Follow-up and compliance status</p></div></div><div className="deadline-block"><span>Re-inspection</span><strong>{violation.reinspection}</strong><span>Resolution / compliance</span><strong>{violation.compliance}</strong></div></article>
      </div>
    </section>
  )
}

export default ViolationDetails
