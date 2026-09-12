import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { AlertTriangle, ArrowLeft, Camera, CheckCircle2, FileImage, ScanSearch, UploadCloud } from "lucide-react"

const detections = [
	{ id: 1, type: "Improper Food Storage", confidence: 94, severity: "High", className: "detection-box--storage", box: { top: "17%", left: "13%", width: "35%", height: "28%" } },
	{ id: 2, type: "Temperature Control", confidence: 88, severity: "Critical", className: "detection-box--temperature", box: { top: "52%", left: "55%", width: "29%", height: "25%" } },
	{ id: 3, type: "Poor Sanitation", confidence: 81, severity: "Medium", className: "detection-box--sanitation", box: { top: "30%", left: "62%", width: "22%", height: "18%" } },
]

function AIDetection() {
	const inputRef = useRef(null)
	const [imageUrl, setImageUrl] = useState("")
	const [fileName, setFileName] = useState("")
	const [analyzed, setAnalyzed] = useState(false)
	const [annotated, setAnnotated] = useState(true)
	const [dragActive, setDragActive] = useState(false)
	const [message, setMessage] = useState("")

	useEffect(() => () => imageUrl && URL.revokeObjectURL(imageUrl), [imageUrl])

	const selectFile = (file) => {
		if (!file || !file.type.startsWith("image/")) {
			setMessage("Please choose an image file.")
			return
		}
		setImageUrl((current) => { if (current) URL.revokeObjectURL(current); return URL.createObjectURL(file) })
		setFileName(file.name)
		setAnalyzed(false)
		setMessage("")
	}

	const handleFileChange = (event) => selectFile(event.target.files[0])
	const handleDrop = (event) => { event.preventDefault(); setDragActive(false); selectFile(event.dataTransfer.files[0]) }
	const handleAction = (action) => setMessage(`${action} ready. Backend connection will be added later.`)

	return (
		<section className="ai-detection-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header ai-page-header"><div><p className="details-eyebrow">Computer vision workspace</p><h1>AI Detection</h1><p>Upload an inspection image to detect visible food-safety violations.</p></div><span className="yolo-badge"><ScanSearch size={16} /> YOLO analysis</span></div>

			<div className="ai-upload-card"><div className="card-header"><div><h2><UploadCloud size={18} /> Upload Image</h2><p>Use an inspection or food-area image for analysis.</p></div></div><div className={`ai-dropzone ${dragActive ? "ai-dropzone--active" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragActive(true) }} onDragLeave={() => setDragActive(false)} onDrop={handleDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex="0" onKeyDown={(event) => event.key === "Enter" && inputRef.current?.click()}><input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} hidden />{imageUrl ? <><img src={imageUrl} alt="Uploaded inspection" /><div className="ai-upload-file"><FileImage size={16} /> {fileName}</div></> : <><UploadCloud size={32} /><strong>Drop inspection image here</strong><span>or click to browse · JPG, PNG up to 10 MB</span></>}</div><div className="ai-analysis-actions"><button className="primary-action" type="button" disabled={!imageUrl} onClick={() => { setAnalyzed(true); setMessage("YOLO analysis complete.") }}><ScanSearch size={17} /> Analyze Image</button>{imageUrl && <button className="secondary-action" type="button" onClick={() => { setImageUrl(""); setFileName(""); setAnalyzed(false) }}>Remove image</button>}</div></div>

			{analyzed && <>
				<div className="ai-summary-grid"><div className="summary-card"><span>Total violations detected</span><strong>{detections.length}</strong></div><div className="summary-card summary-card--critical"><span>Critical</span><strong>{detections.filter((item) => item.severity === "Critical").length}</strong></div><div className="summary-card summary-card--high"><span>High</span><strong>{detections.filter((item) => item.severity === "High").length}</strong></div><div className="summary-card summary-card--medium"><span>Medium</span><strong>{detections.filter((item) => item.severity === "Medium").length}</strong></div><div className="summary-card"><span>Detection confidence</span><strong>{Math.round(detections.reduce((sum, item) => sum + item.confidence, 0) / detections.length)}%</strong></div></div>

				<div className="ai-results-grid"><article className="details-card ai-evidence-card"><div className="card-header"><div><h2><Camera size={18} /> Evidence</h2><p>Original image and AI-annotated result</p></div><div className="evidence-toggle"><button className={!annotated ? "active" : ""} type="button" onClick={() => setAnnotated(false)}>Original</button><button className={annotated ? "active" : ""} type="button" onClick={() => setAnnotated(true)}>Annotated</button></div></div><div className="ai-image-stage"><img src={imageUrl} alt="Inspection evidence" />{annotated && detections.map((detection) => <div className={`detection-box ${detection.className}`} key={detection.id} style={detection.box}><span>{detection.id}</span></div>)}</div></article><article className="details-card"><div className="card-header"><div><h2><AlertTriangle size={18} /> Detection results</h2><p>Visible violations identified by YOLO</p></div></div><div className="detection-list">{detections.map((detection) => <div className="detection-result" key={detection.id}><div className="detection-result-heading"><div><strong>{detection.type}</strong><span>{detection.confidence}% confidence</span></div><span className={`severity severity--${detection.severity.toLowerCase()}`}>{detection.severity}</span></div><div className="confidence-track"><span style={{ width: `${detection.confidence}%` }} /></div></div>)}</div></article></div>

				<div className="ai-action-bar"><div><h2>Next action</h2><p>Move this detection into your food-safety workflow.</p></div><div className="ai-action-buttons"><button className="secondary-action" type="button" onClick={() => handleAction("Save detection to inspection")}>Save to inspection</button><button className="secondary-action" type="button" onClick={() => handleAction("Violation record")}>Create violation record</button><button className="primary-action" type="button" onClick={() => handleAction("Corrective action")}>Send for corrective action</button></div></div>
			</>}

			{message && <div className="ai-feedback" role="status"><CheckCircle2 size={19} /><span>{message}</span></div>}
		</section>
	)
}

export default AIDetection
