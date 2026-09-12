import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react"

const initialComplaints = [
	{ id: "CMP-001", title: "Spice Garden", description: "Improper food storage reported with photo evidence.", status: "Pending" },
	{ id: "CMP-002", title: "Food Hub", description: "Sanitation concern submitted for officer review.", status: "Accepted" },
	{ id: "CMP-003", title: "Green Bites", description: "Pest activity report awaiting screening.", status: "Pending" },
]

function Complaints() {
	const [complaints, setComplaints] = useState(initialComplaints)
	const updateStatus = (id, status) => setComplaints((current) => current.map((complaint) => complaint.id === id ? { ...complaint, status } : complaint))

	return <section className="workflow-page"><div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Complaint screening</p><h1>Complaints</h1><p>Review civilian reports and decide whether they become inspection requests.</p></div><Link className="primary-action" to="/raise-complaint">Raise complaint</Link></div><div className="workflow-list">{complaints.map((complaint) => <article className="workflow-item" key={complaint.id}><div className="workflow-item-icon"><CheckCircle2 size={18} /></div><div><h2>{complaint.id} · {complaint.title}</h2><p>{complaint.description}</p></div><span className={`inspection-status inspection-status--${complaint.status.toLowerCase().replace(" ", "-")}`}>{complaint.status}</span>{complaint.status === "Pending" && <div className="complaint-review-actions"><button type="button" className="complaint-accept" onClick={() => updateStatus(complaint.id, "Accepted")}><CheckCircle2 size={14} /> Accept</button><button type="button" className="complaint-reject" onClick={() => updateStatus(complaint.id, "Rejected")}><XCircle size={14} /> Reject</button></div>}{complaint.status === "Accepted" && <Link className="complaint-request-link" to="/inspection-requests">Inspection request</Link>}</article>)}</div></section>
}

export default Complaints
