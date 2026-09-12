import { useState } from "react"
import { Link } from "react-router-dom"

const checklist = ["Temperature control", "Food storage", "Food handling", "Sanitation & hygiene", "Pest control", "Cross-contamination", "Expired food", "Facility hygiene"]

function ConductInspection() {
  const [completed, setCompleted] = useState([])
  const [submitted, setSubmitted] = useState(false)

  const toggle = (item) => setCompleted((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item])

  return <section className="conduct-inspection-page"><div className="establishment-top-nav"><Link className="back-link" to="/my-inspections">My inspections</Link></div><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Inspector field workflow</p><h1>Conduct Inspection</h1><p>Complete the checklist, record findings, and submit the inspection report.</p></div></div><form className="conduct-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}><div className="conduct-form-grid"><label>Inspection<select><option>INS-001 · Spice Garden</option><option>INS-003 · Green Bites</option></select></label><label>Inspection status<select><option>In Progress</option><option>Completed</option></select></label></div><div className="conduct-section"><h2>Safety checklist</h2><div className="conduct-checklist">{checklist.map((item) => <label key={item}><input type="checkbox" checked={completed.includes(item)} onChange={() => toggle(item)} /><span>{item}</span></label>)}</div></div><div className="conduct-form-grid"><label>Findings and inspector remarks<textarea rows="4" placeholder="Record observations and remarks" /></label><label>Upload evidence<input type="file" accept="image/*" multiple /></label></div><div className="conduct-actions"><button className="secondary-action" type="button"><Link to="/my-inspections">Cancel</Link></button><button className="primary-action" type="submit">Submit inspection report</button></div>{submitted && <p className="form-success">Inspection report submitted for manager/admin review.</p>}</form></section>
}

export default ConductInspection
