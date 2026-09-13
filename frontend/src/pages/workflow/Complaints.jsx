import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowUpRight, FileImage, MapPin, RefreshCw, ShieldCheck } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"

function Complaints() {
	const [complaints, setComplaints] = useState(null)
	const [error, setError] = useState("")
	const loadComplaints = () => { setError(""); api.get("/api/complaints").then((response) => setComplaints(response.data)).catch((requestError) => setError(requestError.response?.data?.detail || "Complaints could not be loaded from Supabase.")) }
	useEffect(() => { loadComplaints() }, [])
	if (!complaints && !error) return <Loading />

	return <section className="manager-complaints-page"><div className="establishment-top-nav"><Link className="back-link" to="/manager"><ArrowLeft size={16} /> Dashboard</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Complaint screening</p><h1>Civilian complaints</h1><p>Review reports submitted by members of the public and open a report for its complete record.</p></div><span className="dashboard-live-status"><span /> {complaints?.length || 0} reports</span></div>{error ? <div className="complaint-history-error"><p role="alert">{error}</p><button className="secondary-action" onClick={loadComplaints}><RefreshCw size={15} /> Retry</button></div> : complaints.length === 0 ? <div className="complaint-empty"><h2>No civilian complaints yet</h2><p>New reports will appear here after a civilian submits a complaint.</p></div> : <div className="manager-complaint-list">{complaints.map((complaint) => { const restaurant = complaint.restaurant_data || {}; return <Link className="manager-complaint-card" to={`/complaints/${complaint.complaint_id}`} key={complaint.complaint_id}><div className="manager-complaint-summary"><div className="manager-complaint-icon"><ShieldCheck size={19} /></div><div className="manager-complaint-summary-copy"><span className="complaint-id">{complaint.complaint_id}</span><h2>{restaurant.restaurant_name || "Unknown restaurant"}</h2><p><MapPin size={13} /> {restaurant.city || "Unknown city"} · Reported by {complaint.username}</p></div><div className="manager-complaint-summary-meta"><span className="complaint-status">{complaint.status}</span><small>{new Date(complaint.created_at).toLocaleDateString()}</small></div><ArrowUpRight className="manager-complaint-chevron" size={18} /></div></Link> })}</div>}</section>
}

export default Complaints
