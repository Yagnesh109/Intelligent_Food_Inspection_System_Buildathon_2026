import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Search } from "lucide-react"
import Loading from "../../components/Loading"
import { getUsers } from "../../services/usersApi"

const roles = ["Inspector", "Inspection Manager", "Establishment Manager", "Administrator"]

function Users() {
  const [users, setUsers] = useState([])
  const [filters, setFilters] = useState({ search: "", role: "", status: "" })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    getUsers().then(setUsers).catch(() => setError("Users could not be loaded.")).finally(() => setLoading(false))
  }, [])

  const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
  const filteredUsers = users.filter((user) => {
    const search = filters.search.toLowerCase()
    return (!search || user.name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search)) && (!filters.role || user.role === filters.role) && (!filters.status || user.status === filters.status)
  })
  const count = (role) => users.filter((user) => user.role === role).length

  return (
    <section className="users-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
      <div className="page-header users-page-header"><div><h1>Users</h1><p>Manage system users, roles, permissions, and assignments.</p></div></div>
      {loading && <Loading />}
      {error && <p role="alert" className="data-error">{error}</p>}
      {!loading && !error && <>
        <div className="users-summary-grid"><div className="summary-card"><span>Total Users</span><strong>{users.length}</strong></div><div className="summary-card users-summary--inspector"><span>Inspectors</span><strong>{count("Inspector")}</strong></div><div className="summary-card users-summary--manager"><span>Managers</span><strong>{count("Inspection Manager")}</strong></div><div className="summary-card users-summary--establishment"><span>Establishment Managers</span><strong>{count("Establishment Manager")}</strong></div><div className="summary-card users-summary--admin"><span>Administrators</span><strong>{count("Administrator")}</strong></div></div>
        <div className="users-filters"><label className="inspection-search"><Search size={16} /><input name="search" value={filters.search} onChange={updateFilter} placeholder="Search name or email" /></label><select name="role" value={filters.role} onChange={updateFilter}><option value="">All roles</option>{roles.map((role) => <option key={role}>{role}</option>)}</select><select name="status" value={filters.status} onChange={updateFilter}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select></div>
        <div className="establishment-table-card users-table-card"><div className="card-header"><div><h2>User directory</h2><p>{filteredUsers.length} user{filteredUsers.length === 1 ? "" : "s"} shown</p></div></div><div className="table-container"><table><thead><tr><th>User</th><th>Role</th><th>Assigned area / establishments</th><th>Status</th><th>Last active</th></tr></thead><tbody>{filteredUsers.map((user) => <tr key={user.id}><td><Link className="establishment-name" to={`/users/${user.id}`}>{user.name}</Link><small>{user.email}</small></td><td>{user.role}</td><td>{user.assignedArea}</td><td><span className={`user-status user-status--${user.status.toLowerCase()}`}>{user.status}</span></td><td>{user.lastActive}</td></tr>)}</tbody></table></div></div>
      </>}
    </section>
  )
}

export default Users