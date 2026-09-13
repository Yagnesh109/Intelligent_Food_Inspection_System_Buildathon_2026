import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { ShieldCheck } from "lucide-react"
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import "../styles/auth.css"

const destinationFor = (role) => {
  if (role === "civilian") return "/civilian"
  if (role === "inspector") return "/assigned"
  if (role === "manager") return "/manager"
  return "/admin"
}

function SignIn() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: "", password: "" })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={destinationFor(user.role)} replace />

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const response = await api.post("/api/auth/signin", form)
      login(response.data.user)
      navigate(destinationFor(response.data.user.role), { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Unable to sign in. Check your details and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="auth-page"><section className="auth-card"><div className="auth-brand"><div className="auth-brand-mark"><ShieldCheck size={22} /></div><div><strong>NirmalAhar</strong><span>Food safety network</span></div></div><div className="auth-heading"><p className="details-eyebrow">Secure access</p><h1>Welcome back</h1><p>Sign in to continue to your inspection workspace.</p></div><form className="auth-form" onSubmit={submit}><label>Username<input name="username" value={form.username} onChange={update} autoComplete="username" required placeholder="Enter your username" /></label><label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" required placeholder="Enter your password" /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</button></form><p className="auth-switch">New to NirmalAhar? <Link to="/signup">Create an account</Link></p></section></main>
}

export default SignIn
