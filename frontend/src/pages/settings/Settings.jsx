import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Bell, Building2, Check, Languages, LockKeyhole, Moon, Palette, Save, Sparkles, Sun, UserRound, Users } from "lucide-react"

function Settings() {
  const [saved, setSaved] = useState(false)
  const [appearance, setAppearance] = useState("light")
  const [settings, setSettings] = useState({
    name: "Admin User",
    email: "admin@foodsafety.local",
    phone: "+91 98765 43210",
    language: "English",
    timezone: "Asia/Kolkata",
    dateFormat: "DD MMM YYYY",
    organization: "FoodSafe Inspection Authority",
    inspectionWindow: "09:00 - 18:00",
    emailAlerts: true,
    overdueAlerts: true,
    riskAlerts: true,
    assistantSources: true,
    aiConfidence: "Balanced",
  })

  const update = (event) => {
    const { name, value, type, checked } = event.target
    setSettings((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }))
    setSaved(false)
  }

  const saveSettings = (event) => {
    event.preventDefault()
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3500)
  }

  return (
    <section className={`settings-page settings-page--${appearance}`}>
      <div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
      <div className="page-header settings-page-header"><div><p className="details-eyebrow">System preferences</p><h1>Settings</h1><p>Manage your profile, workspace preferences, security, and AI behavior.</p></div><button className="primary-action" type="submit" form="settings-form"><Save size={16} /> Save changes</button></div>

      <form id="settings-form" className="settings-layout" onSubmit={saveSettings}>
        <div className="settings-main">
          <article className="settings-section"><div className="settings-section-heading"><UserRound size={19} /><div><h2>Profile Settings</h2><p>Personal details used across the inspection workspace.</p></div></div><div className="settings-form-grid"><label>Full name<input name="name" value={settings.name} onChange={update} /></label><label>Email address<input name="email" type="email" value={settings.email} onChange={update} /></label><label>Phone number<input name="phone" value={settings.phone} onChange={update} /></label></div></article>
          <article className="settings-section"><div className="settings-section-heading"><LockKeyhole size={19} /><div><h2>Security</h2><p>Keep your account access protected.</p></div></div><div className="settings-form-grid"><label>Current password<input type="password" placeholder="Enter current password" /></label><label>New password<input type="password" placeholder="Enter new password" /></label></div><button className="secondary-action settings-inline-action" type="button">Change password</button></article>
          <article className="settings-section"><div className="settings-section-heading"><Bell size={19} /><div><h2>Notifications</h2><p>Choose which operational alerts you receive.</p></div></div><div className="settings-toggle-list"><label><span><strong>Inspection alerts</strong><small>Notify me about new and assigned inspections</small></span><input name="emailAlerts" type="checkbox" checked={settings.emailAlerts} onChange={update} /></label><label><span><strong>Overdue action alerts</strong><small>Notify me when corrective actions pass their deadline</small></span><input name="overdueAlerts" type="checkbox" checked={settings.overdueAlerts} onChange={update} /></label><label><span><strong>Risk alerts</strong><small>Notify me when a high-risk establishment needs attention</small></span><input name="riskAlerts" type="checkbox" checked={settings.riskAlerts} onChange={update} /></label></div></article>
          <article className="settings-section"><div className="settings-section-heading"><Palette size={19} /><div><h2>Appearance</h2><p>Choose the visual mode for this workspace.</p></div></div><div className="appearance-options"><button className={appearance === "light" ? "appearance-option active" : "appearance-option"} type="button" onClick={() => setAppearance("light")}><Sun size={19} /><strong>Light</strong><span>Clean and bright</span></button><button className={appearance === "dark" ? "appearance-option active" : "appearance-option"} type="button" onClick={() => setAppearance("dark")}><Moon size={19} /><strong>Dark</strong><span>Lower light interface</span></button></div></article>
          <article className="settings-section"><div className="settings-section-heading"><Languages size={19} /><div><h2>Language & Region</h2><p>Format dates and times for your region.</p></div></div><div className="settings-form-grid"><label>Language<select name="language" value={settings.language} onChange={update}><option>English</option><option>Hindi</option><option>Marathi</option></select></label><label>Timezone<select name="timezone" value={settings.timezone} onChange={update}><option>Asia/Kolkata</option><option>UTC</option><option>Asia/Dubai</option></select></label><label>Date format<select name="dateFormat" value={settings.dateFormat} onChange={update}><option>DD MMM YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></label></div></article>
          <article className="settings-section"><div className="settings-section-heading"><Building2 size={19} /><div><h2>Organization Settings</h2><p>Configure the inspection authority and working hours.</p></div></div><div className="settings-form-grid"><label className="settings-field-wide">Organization name<input name="organization" value={settings.organization} onChange={update} /></label><label>Inspection window<input name="inspectionWindow" value={settings.inspectionWindow} onChange={update} /></label><label>Default inspection type<select><option>Routine</option><option>Follow-up</option></select></label></div></article>
          <article className="settings-section"><div className="settings-section-heading"><Users size={19} /><div><h2>Roles & Permissions</h2><p>Review access levels available in the system.</p></div></div><div className="role-permission-grid"><div><strong>Administrator</strong><span>All records and system configuration</span></div><div><strong>Inspection Manager</strong><span>Inspections, violations, and analytics</span></div><div><strong>Inspector</strong><span>Assigned inspections and findings</span></div><div><strong>Establishment Manager</strong><span>Own establishment and corrective actions</span></div></div><Link className="settings-text-link" to="/users">Manage users and permissions</Link></article>
          <article className="settings-section"><div className="settings-section-heading"><Sparkles size={19} /><div><h2>AI Settings</h2><p>Configure detection and assistant preferences.</p></div></div><div className="settings-form-grid"><label>AI confidence display<select name="aiConfidence" value={settings.aiConfidence} onChange={update}><option>Conservative</option><option>Balanced</option><option>Detailed</option></select></label></div><label className="settings-toggle-single"><span><strong>Ground assistant answers in records</strong><small>Only use inspections, violations, risk, and corrective-action data</small></span><input name="assistantSources" type="checkbox" checked={settings.assistantSources} onChange={update} /></label></article>
        </div>
      </form>
      {saved && <div className="settings-save-toast" role="status"><Check size={17} /> Settings saved locally</div>}
    </section>
  )
}

export default Settings