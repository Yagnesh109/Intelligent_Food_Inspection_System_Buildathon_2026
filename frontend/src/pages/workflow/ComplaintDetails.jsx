import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, FileImage, MapPin, RefreshCw, UserRound } from "lucide-react"
import api from "../../services/api"
import Loading from "../../components/Loading"

function ComplaintDetails() {
  const { complaintId } = useParams()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState("")

  const loadComplaint = () => {
    setError("")
    api.get(`/api/complaints/${complaintId}`).then((response) => setComplaint(response.data)).catch((requestError) => setError(requestError.response?.data?.detail || "Complaint details could not be loaded."))
  }

  useEffect(() => { loadComplaint() }, [complaintId])

  const updateStatus = async (status) => {
    setSaving(status)
    setError("")
    try {
      const response = await api.patch(`/api/complaints/${complaintId}/status`, { status })
      setComplaint(response.data)
      if (status === "under inspection") navigate(`/inspections?complaintId=${complaintId}`)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Complaint status could not be updated.")
    } finally { setSaving("") }
  }

  if (!complaint && !error) return <Loading />
  if (error && !complaint) return <section className="complaint-detail-page"><Link className="back-link" to="/complaints"><ArrowLeft size={16} /> Complaints</Link><div className="complaint-history-error"><p role="alert">{error}</p><button className="secondary-action" onClick={loadComplaint}><RefreshCw size={15} /> Retry</button></div></section>

  const restaurant = complaint.restaurant_data || {}
  return <section className="complaint-detail-page"><div className="establishment-top-nav"><Link className="back-link" to="/complaints"><ArrowLeft size={16} /> Complaints</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Complaint record</p><h1>{complaint.complaint_id}</h1><p>{restaurant.restaurant_name} · Submitted {new Date(complaint.created_at).toLocaleDateString()}</p></div><span className="complaint-status">{complaint.status}</span></div>{error && <p className="form-error" role="alert">{error}</p>}<div className="complaint-detail-layout"><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Submitted by</h2><p>Authenticated civilian account</p></div></div><div className="manager-complaint-detail-grid complaint-detail-grid"><div><span>Username</span><strong><UserRound size={14} /> {complaint.username}</strong></div><div><span>User ID</span><strong>{complaint.user_id}</strong></div></div><div className="manager-complaint-context"><span>Complaint context</span><p>{complaint.context}</p></div></article><article className="dashboard-panel"><div className="dashboard-panel-header"><div><h2>Restaurant details</h2><p>Snapshot from the directory at submission time</p></div></div><div className="manager-complaint-detail-grid complaint-detail-grid"><div><span>Restaurant</span><strong>{restaurant.restaurant_name}</strong><small>Restaurant ID: {restaurant.restaurant_id}</small></div><div><span>Location</span><strong><MapPin size={14} /> {restaurant.city}</strong><small>{restaurant.address}</small></div><div><span>Locality</span><strong>{restaurant.locality}</strong><small>{restaurant.locality_verbose}</small></div><div><span>Coordinates</span><strong>{restaurant.latitude}, {restaurant.longitude}</strong></div></div></article></div>{complaint.evidence?.length > 0 && <article className="dashboard-panel manager-complaint-evidence complaint-detail-evidence"><span><FileImage size={14} /> Evidence ({complaint.evidence.length})</span><div>{complaint.evidence.map((evidence) => <figure key={evidence.filename}><img src={evidence.data} alt={evidence.filename} /><figcaption>{evidence.filename}</figcaption></figure>)}</div></article>}<div className="complaint-manager-actions"><span>Update complaint tracking status</span><div><button className="secondary-action" type="button" onClick={() => updateStatus("action taken")} disabled={Boolean(saving) || complaint.status === "action taken"}><CheckCircle2 size={16} /> {saving === "action taken" ? "Saving..." : "Take action"}</button><button className="primary-action" type="button" onClick={() => updateStatus("under inspection")} disabled={Boolean(saving) || complaint.status === "under inspection"}><RefreshCw size={16} /> {saving === "under inspection" ? "Saving..." : "Take inspection"}</button></div></div></section>
}

export default ComplaintDetails
