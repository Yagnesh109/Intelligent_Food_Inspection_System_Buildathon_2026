import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
<<<<<<< Updated upstream
import logoImg from "../assets/nirmalahar-logo.png"
=======
import { User, Lock, Eye, EyeOff, ArrowRight } from "lucide-react"
>>>>>>> Stashed changes
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import logoImg from "../assets/nirmalahar-logo.png"
import heroBg from "../assets/auth-hero-bg.jpg"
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
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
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

  return (
<<<<<<< Updated upstream
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginBottom: 24, textAlign: "center" }}>
          <img src={logoImg} alt="NirmalAhar Logo" style={{ height: 46, objectFit: "contain" }} />
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Food Safety & Inspection Network</span>
        </div>
        <div className="auth-heading">
          <p className="details-eyebrow">Secure access</p>
          <h1>Welcome back</h1>
          <p>Sign in to continue to your inspection workspace.</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Username
            <input name="username" value={form.username} onChange={update} autoComplete="username" required placeholder="Enter your username" />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" required placeholder="Enter your password" />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</button>
        </form>
        <p className="auth-switch">New to NirmalAhar? <Link to="/signup">Create an account</Link></p>
      </section>
    </main>
=======
    <div className="auth-split-container">
      {/* Left Form Panel */}
      <div className="auth-left-column">
        {/* Brand Logo Header */}
        <div className="auth-logo-container">
          <img src={logoImg} alt="NirmalAhar Logo" className="auth-logo-img" />
        </div>

        {/* Heading */}
        <div>
          <h1 className="auth-heading-title">Welcome to NirmalAhar</h1>
          <p className="auth-heading-sub">Safer Food. Healthier Communities.</p>
        </div>

        {/* Error Alert */}
        {error && <div className="auth-error-alert" role="alert">{error}</div>}

        {/* Sign In Form */}
        <form onSubmit={submit}>
          {/* Username Input */}
          <div className="auth-input-group">
            <User size={18} className="auth-input-icon" />
            <input
              name="username"
              value={form.username}
              onChange={update}
              autoComplete="username"
              required
              placeholder="Email / Username"
              className="auth-input-field"
            />
          </div>

          {/* Password Input */}
          <div className="auth-input-group">
            <Lock size={18} className="auth-input-icon" />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={update}
              autoComplete="current-password"
              required
              placeholder="Password"
              className="auth-input-field"
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div className="auth-options-row">
            <label className="auth-remember-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="auth-checkbox"
              />
              Remember me
            </label>
            <a
              href="#forgot"
              onClick={(e) => {
                e.preventDefault()
                alert("Please contact your administrator or system manager to reset your password.")
              }}
              className="auth-forgot-link"
            >
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button type="submit" className="auth-primary-btn" disabled={submitting}>
            {submitting ? "Signing In..." : "Sign In"}
            {!submitting && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Switch to SignUp */}
        <p className="auth-switch-text">
          New to NirmalAhar? <Link to="/signup">Create an account</Link>
        </p>
      </div>

      {/* Right Hero Image Panel */}
      <div className="auth-right-column" style={{ backgroundImage: `url(${heroBg})` }} />
    </div>
>>>>>>> Stashed changes
  )
}

export default SignIn
