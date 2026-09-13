import { Link } from "react-router-dom"
import { ArrowLeft, ShieldCheck, UserRound } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import "../styles/profile.css"

const roleLabels = {
  admin: "Administrator",
  manager: "Manager",
  inspector: "Inspector",
  civilian: "Civilian",
}

function RoleProfile() {
  const { user } = useAuth()
  const roleLabel = roleLabels[user?.role] || user?.role || "User"
  const dashboardPath = `/${user?.role || "civilian"}`

  return <section className="role-profile-page">
    <div className="establishment-top-nav"><Link className="back-link" to={dashboardPath}><ArrowLeft size={16} /> Dashboard</Link></div>
    <div className="page-header workflow-page-header"><div><p className="details-eyebrow">Account profile</p><h1>Your profile</h1><p>Review the account details for the user currently signed in.</p></div></div>
    <div className="role-profile-grid">
      <article className="role-profile-identity">
        <div className="role-profile-avatar"><UserRound size={34} /></div>
        <h2>{user?.username}</h2>
        <span className="role-profile-role">{roleLabel}</span>
        <div className="role-profile-verified"><ShieldCheck size={16} /><span>Authenticated account</span></div>
      </article>
      <article className="dashboard-panel role-profile-details">
        <div className="dashboard-panel-header"><div><h2>Account details</h2><p>Details belonging to this signed-in account</p></div></div>
        <div className="role-profile-detail"><span>Username</span><strong>{user?.username}</strong></div>
        <div className="role-profile-detail"><span>User ID</span><strong>{user?.user_id || "Not available"}</strong></div>
        <div className="role-profile-detail"><span>Role</span><strong>{roleLabel}</strong></div>
        <div className="role-profile-detail"><span>Access status</span><strong className="role-profile-status">Active</strong></div>
      </article>
    </div>
  </section>
}

export default RoleProfile
