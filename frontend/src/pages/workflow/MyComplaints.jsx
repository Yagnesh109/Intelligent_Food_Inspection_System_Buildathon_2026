import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, FileImage, MapPin, RefreshCw } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"
import { useAuth } from "../../context/AuthContext"

function MyComplaints() {
	const { user } = useAuth()
	const [complaints, setComplaints] = useState(null)
	const [error, setError] = useState("")

	const loadComplaints = () => { setError(""); api.get("/api/complaints", { params: { user_id: user.user_id } }).then((response) => setComplaints(response.data)).catch((requestError) => setError(requestError.response?.data?.detail || "Complaint history could not be loaded.")) }
	useEffect(() => { loadComplaints() }, [user.user_id])
	if (!complaints && !error) return <Loading />
	const civilianStatus = (status) => status === "review" ? "Not accepted" : "Accepted"

	return <section className="my-complaints-page"><div className="establishment-top-nav"><Link className="back-link" to="/civilian"><ArrowLeft size={16} /> Home</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Your community reports</p><h1>My complaints</h1><p>Track the food-safety concerns raised by {user.username}.</p></div><Link className="primary-action" to="/raise-complaint">Raise a complaint</Link></div>{error ? <div className="complaint-history-error"><p role="alert">{error}</p><button className="secondary-action" onClick={loadComplaints}><RefreshCw size={15} /> Retry</button></div> : complaints.length === 0 ? <div className="complaint-empty"><h2>No complaints yet</h2><p>Your submitted reports will appear here with their unique IDs and review status.</p><Link className="primary-action" to="/raise-complaint">Raise your first complaint</Link></div> : <div className="complaint-history-list">{complaints.map((complaint) => <article className="complaint-history-card" key={complaint.complaint_id}><div className="complaint-history-card__top"><div><span className="complaint-id">{complaint.complaint_id}</span><h2>{complaint.restaurant_data.restaurant_name}</h2><p><MapPin size={13} /> {complaint.restaurant_data.city} · {complaint.restaurant_data.address}</p></div><span className="complaint-status">{civilianStatus(complaint.status)}</span></div><p className="complaint-history-context">{complaint.context}</p><div className="complaint-history-meta"><span>Submitted {new Date(complaint.created_at).toLocaleDateString()}</span><span><FileImage size={14} /> {complaint.evidence?.length || 0} photos</span></div></article>)}</div>}</section>
}

export default MyComplaints
