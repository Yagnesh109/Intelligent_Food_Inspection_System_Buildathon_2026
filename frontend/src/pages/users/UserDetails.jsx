import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Building2, CheckCircle2, ClipboardList, KeyRound, UserRound } from "lucide-react"
import Loading from "../../components/Loading"
import { getUser } from "../../services/usersApi"

function UserDetails() {
  const { id } = useParams()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    getUser(id).then(setUser).catch(() => setError("User could not be loaded.")).finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loading />
  if (error || !user) return <p role="alert" className="data-error">{error || "User not found."}</p>
  const toggleStatus = () => {
    const nextStatus = user.status === "Active" ? "Inactive" : "Active"
    setUser((current) => ({ ...current, status: nextStatus }))
    setMessage(`${user.name} is now ${nextStatus.toLowerCase()}.`)
  }

  return (
    <section className="user-details-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/users"><ArrowLeft size={16} /> All users</Link></div>
      <div className="details-heading"><div><p className="details-eyebrow">User profile</p><h1>{user.name}</h1><p>{user.email} · Last active {user.lastActive}</p></div><span className={`user-status user-status--${user.status.toLowerCase()}`}>{user.status}</span></div>
      <div className="user-detail-layout"><div className="details-grid user-details-grid"><article className="details-card"><div className="card-header"><div><h2><UserRound size={18} /> User profile</h2><p>Account and assigned area</p></div></div><div className="user-profile-meta"><div><span>Full name</span><strong>{user.name}</strong></div><div><span>Role</span><strong>{user.role}</strong></div><div><span>Assigned area</span><strong>{user.assignedArea}</strong></div><div><span>Last active</span><strong>{user.lastActive}</strong></div></div></article><article className="details-card"><div className="card-header"><div><h2><KeyRound size={18} /> Role & permissions</h2><p>Access granted to this user</p></div></div><ul className="permission-list">{(user.permissions || ["Access system workflow based on role permissions"]).map((permission) => <li key={permission}><CheckCircle2 size={15} /> {permission}</li>)}</ul></article><article className="details-card"><div className="card-header"><div><h2><Building2 size={18} /> Assigned establishments</h2><p>Locations this user can manage</p></div></div>{(user.assignedEstablishments || []).length ? <ul className="assignment-list">{user.assignedEstablishments.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="empty-assignment">No establishments assigned.</p>}</article><article className="details-card"><div className="card-header"><div><h2><ClipboardList size={18} /> Assigned inspections</h2><p>Inspection records in this user’s workload</p></div></div>{(user.assignedInspections || []).length ? <ul className="assignment-list">{user.assignedInspections.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="empty-assignment">No inspections assigned.</p>}</article></div><aside className="user-actions-card"><h2>Account actions</h2><p>{user.accountNote || "Review this user's access and assignment settings."}</p><button className="secondary-action" type="button">Edit user</button><button className={user.status === "Active" ? "danger-action" : "primary-action"} type="button" onClick={toggleStatus}>{user.status === "Active" ? "Deactivate user" : "Activate user"}</button>{message && <div className="user-action-feedback" role="status">{message}</div>}</aside></div>
    </section>
  )
}

export default UserDetails
