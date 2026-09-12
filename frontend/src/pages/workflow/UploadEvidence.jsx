import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CheckCircle2, UploadCloud } from "lucide-react"

function UploadEvidence() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <section className="workflow-page">
      <div className="establishment-top-nav"><Link className="back-link" to="/conduct-inspection"><ArrowLeft size={16} /> Conduct inspection</Link></div>
      <div className="page-header workflow-page-header"><div><p className="details-eyebrow">Inspector evidence workflow</p><h1>Upload Evidence</h1><p>Attach photos or documents to support verified inspection findings.</p></div></div>
      <form className="complaint-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
        <label>Inspection<select><option>INS-001 · Spice Garden</option><option>INS-003 · Green Bites</option></select></label>
        <label>Evidence type<select><option>Inspection photo</option><option>Document / proof</option><option>Violation evidence</option></select></label>
        <label>Upload photos or documents<input type="file" accept="image/*,.pdf" multiple required /></label>
        <label>Evidence remarks<textarea rows="4" placeholder="Describe what the evidence shows" /></label>
        <button className="primary-action" type="submit"><UploadCloud size={16} /> Submit evidence</button>
        {submitted && <p className="form-success"><CheckCircle2 size={15} /> Evidence attached to the inspection for review.</p>}
      </form>
    </section>
  )
}

export default UploadEvidence
