import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
<<<<<<< Updated upstream
import logoImg from "../assets/nirmalahar-logo.png"
=======
import { User, Lock, Eye, EyeOff, Shield, ArrowRight } from "lucide-react"
>>>>>>> Stashed changes
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import logoImg from "../assets/nirmalahar-logo.png"
import heroBg from "../assets/auth-hero-bg.jpg"
import "../styles/auth.css"

const destinationFor = (role) => (role === "civilian" ? "/my-complaints" : `/${role}`)

const roles = [
  { value: "civilian", label: "Civilian (Citizen Account)" },
  { value: "inspector", label: "Food Inspector" },
  { value: "manager", label: "Safety Manager" },
]

function SignUp() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: "", password: "", confirmPassword: "", role: "civilian" })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={destinationFor(user.role)} replace />

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError("")
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match. Please re-enter your password.")
      return
    }
    setSubmitting(true)
    try {
      const response = await api.post("/api/auth/signup", {
        username: form.username,
        password: form.password,
        role: form.role,
      })
      login(response.data.user)
      navigate(destinationFor(response.data.user.role), { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Unable to create your account. Try another username.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
<<<<<<< Updated upstream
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
          <h1 className="auth-heading-title">Join NirmalAhar</h1>
          <p className="auth-heading-sub">Safer Food. Healthier Communities.</p>
        </div>

        {/* Error Alert */}
        {error && <div className="auth-error-alert" role="alert">{error}</div>}

        {/* Sign Up Form */}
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
              minLength={3}
              maxLength={50}
              placeholder="Choose a Username"
              className="auth-input-field"
            />
          </div>

          {/* Role Selection Dropdown */}
          <div className="auth-input-group">
            <Shield size={18} className="auth-input-icon" />
            <select name="role" value={form.role} onChange={update} className="auth-select-field">
              {roles.map((role) => (
                <option value={role.value} key={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          {/* Password Input */}
          <div className="auth-input-group">
            <Lock size={18} className="auth-input-icon" />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={update}
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Create Password (min 8 chars)"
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

          {/* Confirm Password Input */}
          <div className="auth-input-group">
            <Lock size={18} className="auth-input-icon" />
            <input
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={form.confirmPassword}
              onChange={update}
              autoComplete="new-password"
              required
              placeholder="Confirm Password"
              className="auth-input-field"
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Submit Button */}
          <button type="submit" className="auth-primary-btn" disabled={submitting}>
            {submitting ? "Creating Account..." : "Create Account"}
            {!submitting && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Switch to SignIn */}
        <p className="auth-switch-text">
          Already registered? <Link to="/signin">Sign In</Link>
        </p>
      </div>

      {/* Right Hero Image Panel */}
      <div className="auth-right-column" style={{ backgroundImage: `url(${heroBg})` }} />
    </div>
>>>>>>> Stashed changes
  )
}

export default SignUp
