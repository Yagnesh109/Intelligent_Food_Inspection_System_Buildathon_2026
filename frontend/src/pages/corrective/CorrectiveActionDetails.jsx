import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, ClipboardList, FileCheck2, UserRound } from "lucide-react"
import Loading from "../../components/Loading"
import { getCorrectiveAction } from "../../services/correctiveActionsApi"

function CorrectiveActionDetails() {
  const { id } = useParams()
  const [action, setAction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    getCorrectiveAction(id).then(setAction).catch(() => setError("Corrective action could not be loaded.")).finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loading />
  if (error || !action) return <p role="alert" className="data-error">{error || "Corrective action not found."}</p>

  return (
    <section className="corrective-details-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/corrective-actions"><ArrowLeft size={16} /> All corrective actions</Link></div>
      <div className="details-heading"><div><p className="details-eyebrow">Corrective action record</p><h1>{action.id} · {action.action}</h1><p>{action.establishment} · Related violation {action.violationId}</p></div><span className={`inspection-status inspection-status--${action.status.toLowerCase().replace(" ", "-")}`}>{action.status}</span></div>
      <div className="detail-summary-grid corrective-detail-summary"><div className="summary-card"><span>Priority</span><strong className="summary-card__small">{action.priority}</strong></div><div className="summary-card"><span>Deadline</span><strong className="summary-card__small">{action.dueDate}</strong></div><div className="summary-card"><span>Responsible person</span><strong className="summary-card__small">{action.responsiblePerson}</strong></div><div className="summary-card"><span>Re-inspection result</span><strong className="summary-card__small">{action.reinspectionResult}</strong></div></div>
      <div className="details-grid corrective-details-grid"><article className="details-card"><div className="card-header"><div><h2><ClipboardList size={18} /> Violation details</h2><p>Issue requiring corrective action</p></div></div><div className="corrective-meta"><span>Violation</span><strong>{action.violation}</strong><span>Violation ID</span><strong>{action.violationId}</strong></div></article><article className="details-card"><div className="card-header"><div><h2><CheckCircle2 size={18} /> Required corrective action</h2><p>What must be fixed</p></div></div><p className="corrective-description">{action.requiredAction}</p></article><article className="details-card"><div className="card-header"><div><h2><UserRound size={18} /> Responsibility</h2><p>Assigned establishment contact</p></div></div><div className="corrective-meta"><span>Establishment</span><strong>{action.establishment}</strong><span>Responsible person</span><strong>{action.responsiblePerson}</strong></div></article><article className="details-card"><div className="card-header"><div><h2><FileCheck2 size={18} /> Proof / evidence</h2><p>Submitted documentation</p></div></div><div className="proof-panel"><strong>{action.proof}</strong><span>Inspector verification is required before completion.</span></div></article><article className="details-card details-card--wide"><div className="card-header"><div><h2>Action status timeline</h2><p>Violation to verified completion</p></div></div><div className="action-timeline"><span className="action-timeline__done">Violation found</span><span className="action-timeline__done">Action assigned</span><span className={action.status === "Pending" ? "" : "action-timeline__done"}>Establishment fix</span><span className={action.status === "Completed" ? "action-timeline__done" : ""}>Inspector verifies</span><span className={action.reinspectionResult === "Compliant" ? "action-timeline__done" : ""}>Re-inspection</span></div></article><article className="details-card details-card--wide"><div className="card-header"><div><h2>Re-inspection & resolution</h2><p>Follow-up result and compliance state</p></div></div><div className="reinspection-panel"><div><span>Re-inspection</span><strong>{action.reinspection}</strong></div><div><span>Result</span><strong>{action.reinspectionResult}</strong></div><div><span>Resolution status</span><strong>{action.status === "Completed" ? "Resolved" : "Open"}</strong></div></div></article></div>
    </section>
  )
}

export default CorrectiveActionDetails
