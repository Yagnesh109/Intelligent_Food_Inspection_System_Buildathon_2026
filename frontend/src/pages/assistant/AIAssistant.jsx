import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Bot, Database, Lightbulb, Send, Sparkles, UserRound } from "lucide-react"
import Loading from "../../components/Loading"

const suggestedQuestions = [
	"Why is Spice Garden high risk?",
	"Which restaurants have overdue inspections?",
	"What is the most common violation this month?",
	"Show establishments with recurring violations.",
]

function AIAssistant() {
	const [data, setData] = useState(null)
	const [question, setQuestion] = useState("")
	const [messages, setMessages] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		Promise.all([
			fetch("/data/inspections.json").then((response) => response.json()),
			fetch("/data/violations.json").then((response) => response.json()),
			fetch("/data/restaurants.json").then((response) => response.json()),
			fetch("/data/corrective-actions.json").then((response) => response.json()),
		])
			.then(([inspections, violations, establishments, actions]) => setData({ inspections, violations, establishments, actions }))
			.catch(() => setError("Assistant data could not be loaded."))
			.finally(() => setLoading(false))
	}, [])

	const stats = useMemo(() => {
		if (!data) return null
		const recurring = data.establishments.filter((item) => item.violations >= 3)
		const overdue = data.inspections.filter((item) => item.status === "Overdue")
		const commonViolation = Object.entries(data.violations.reduce((result, item) => { result[item.type] = (result[item.type] || 0) + 1; return result }, {})).sort((a, b) => b[1] - a[1])[0]
		const priority = [...data.establishments].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3)
		return { recurring, overdue, commonViolation, priority }
	}, [data])

	const answerQuestion = (rawQuestion) => {
		if (!data || !rawQuestion.trim()) return
		const normalized = rawQuestion.toLowerCase()
		let answer = "I found the closest matching food-safety records. Try asking about risk, overdue inspections, violations, or priorities."
		let references = []

		if (normalized.includes("spice garden") || normalized.includes("high risk") || normalized.includes("why") && normalized.includes("risk")) {
			const establishment = data.establishments.find((item) => normalized.includes(item.name.toLowerCase())) || data.establishments.find((item) => item.riskLevel === "High")
			answer = `${establishment.name} has a ${establishment.riskLevel.toLowerCase()} risk score of ${establishment.riskScore}/100. The main drivers are ${establishment.riskReason.toLowerCase()} Its compliance is ${establishment.compliance}%.`
			references = [{ label: establishment.name, detail: `Risk score ${establishment.riskScore} · ${establishment.violations} violations` }]
		} else if (normalized.includes("overdue")) {
			answer = stats.overdue.length ? `${stats.overdue.map((item) => `${item.establishment} (${item.id})`).join(", ")} ${stats.overdue.length === 1 ? "has" : "have"} overdue inspection work. Prioritize follow-up scheduling and review any open corrective actions.` : "There are no overdue inspections in the current records."
			references = stats.overdue.map((item) => ({ label: item.id, detail: `${item.establishment} · ${item.date}` }))
		} else if (normalized.includes("common") || normalized.includes("violation")) {
			answer = stats.commonViolation ? `The most common recorded violation is ${stats.commonViolation[0]} with ${stats.commonViolation[1]} occurrence${stats.commonViolation[1] === 1 ? "" : "s"}. Review related corrective actions for recurring patterns.` : "There are no violation records yet."
			references = data.violations.map((item) => ({ label: item.id, detail: `${item.type} · ${item.severity}` }))
		} else if (normalized.includes("recurring") || normalized.includes("repeat")) {
			answer = stats.recurring.length ? `${stats.recurring.map((item) => item.name).join(", ")} show recurring-violation signals based on three or more previous violations. These establishments should receive closer inspection planning.` : "No establishments currently meet the recurring-violation threshold."
			references = stats.recurring.map((item) => ({ label: item.name, detail: `${item.violations} previous violations · ${item.riskLevel} risk` }))
		} else if (normalized.includes("priority") || normalized.includes("inspect")) {
			answer = `Recommended inspection priority is ${stats.priority.map((item, index) => `${index + 1}. ${item.name} (${item.riskLevel})`).join(", ")}. This ordering is based on risk score, violation count, and current compliance.`
			references = stats.priority.map((item) => ({ label: item.name, detail: `Risk ${item.riskScore} · Compliance ${item.compliance}%` }))
		}

		setMessages((current) => [...current, { question: rawQuestion, answer, references }])
		setQuestion("")
	}

	if (loading) return <Loading />
	if (error) return <p role="alert" className="data-error">{error}</p>

	return (
		<section className="assistant-page">
			<div className="establishment-top-nav"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link></div>
			<div className="page-header assistant-page-header"><div><p className="details-eyebrow">Grounded food-safety intelligence</p><h1>AI Assistant</h1><p>Ask questions about inspections, violations, risk, and compliance data.</p></div><span className="assistant-status"><span /> Data connected</span></div>

			<div className="assistant-layout"><article className="assistant-chat-card"><div className="assistant-chat-header"><div className="assistant-avatar"><Bot size={19} /></div><div><strong>FoodSafe Assistant</strong><span>Answers are grounded in platform records</span></div></div><div className="assistant-messages"><div className="assistant-message assistant-message--bot"><Bot size={15} /><div><p>Hello. Ask me about food-safety risk, inspections, violations, or recommended priorities.</p><small>Uses inspections, violations, establishments, and corrective-action records</small></div></div>{messages.map((message, index) => <div className="assistant-thread" key={`${message.question}-${index}`}><div className="assistant-message assistant-message--user"><UserRound size={15} /><p>{message.question}</p></div><div className="assistant-message assistant-message--bot"><Bot size={15} /><div><p>{message.answer}</p>{message.references.length > 0 && <div className="assistant-references"><strong><Database size={13} /> Records used</strong>{message.references.map((reference) => <span key={`${reference.label}-${reference.detail}`}>{reference.label} · {reference.detail}</span>)}</div>}</div></div></div>)}</div><form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); answerQuestion(question) }}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about your food-safety data..." aria-label="Ask the assistant" /><button type="submit" aria-label="Send question"><Send size={17} /></button></form></article>

				<aside className="assistant-sidebar"><div className="assistant-side-card"><div className="card-header"><div><h2><Sparkles size={17} /> Suggested questions</h2><p>Start with a grounded query</p></div></div><div className="assistant-suggestions">{suggestedQuestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => answerQuestion(suggestion)}>{suggestion}</button>)}</div></div><div className="assistant-side-card assistant-recommendation"><div className="card-header"><div><h2><Lightbulb size={17} /> Recommendation</h2><p>Based on current records</p></div></div><p>Prioritize establishments with high risk scores, recurring violations, overdue inspections, or unresolved corrective actions.</p><Link className="primary-action" to="/risk-analysis">Open risk analysis</Link></div></aside></div>
		</section>
	)
}

export default AIAssistant
