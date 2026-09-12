import { Link } from "react-router-dom"
import { ArrowLeft, CheckCircle2 } from "lucide-react"

function WorkflowPage({ title, description, items = [], actionLabel, actionTo }) {
  return (
    <section className="workflow-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
      <div className="page-header workflow-page-header"><div><p className="details-eyebrow">NirmalAhar workflow</p><h1>{title}</h1><p>{description}</p></div>{actionLabel && <Link className="primary-action" to={actionTo}>{actionLabel}</Link>}</div>
      <div className="workflow-list">{items.map((item) => <article className="workflow-item" key={item.title}><div className="workflow-item-icon"><CheckCircle2 size={18} /></div><div><h2>{item.title}</h2><p>{item.description}</p></div><span className={`inspection-status inspection-status--${(item.status || "In Progress").toLowerCase().replace(" ", "-")}`}>{item.status || "In Progress"}</span></article>)}</div>
    </section>
  )
}

export default WorkflowPage
