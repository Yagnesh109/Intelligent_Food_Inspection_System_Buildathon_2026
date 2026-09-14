import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import logoImg from "../assets/nirmalahar-logo.png"
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import "../styles/auth.css"

const destinationFor = (role) => role === "civilian" ? "/my-complaints" : `/${role}`

const roles = [
  { value: "manager", label: "Manager" },
  { value: "inspector", label: "Inspector" },
  { value: "civilian", label: "Civilian" },
]

function SignUp() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: "", password: "", confirmPassword: "", role: "civilian" })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={destinationFor(user.role)} replace />

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setError("")
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    setSubmitting(true)
    try {
      const response = await api.post("/api/auth/signup", { username: form.username, password: form.password, role: form.role })
      login(response.data.user)
      navigate(destinationFor(response.data.user.role), { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Unable to create your account. Try another username.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card--signup">
        <div className="auth-brand" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginBottom: 24, textAlign: "center" }}>
          <img src={logoImg} alt="NirmalAhar Logo" style={{ height: 46, objectFit: "contain" }} />
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Food Safety & Inspection Network</span>
        </div>
        <div className="auth-heading">
          <p className="details-eyebrow">Create access</p>
          <h1>Join the network</h1>
          <p>Set up your account and choose the workspace that matches your role.</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Username
            <input name="username" value={form.username} onChange={update} autoComplete="username" required minLength="3" maxLength="50" placeholder="Choose a username" />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" required minLength="8" placeholder="At least 8 characters" />
          </label>
          <label>
            Confirm password
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={update} autoComplete="new-password" required placeholder="Re-enter your password" />
          </label>
          <label>
            Role
            <select name="role" value={form.role} onChange={update}>
              {roles.map((role) => <option value={role.value} key={role.value}>{role.label}</option>)}
            </select>
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/signin">Sign in</Link></p>
      </section>
    </main>
  )
}

export default SignUp
