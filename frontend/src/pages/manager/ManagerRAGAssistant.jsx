import React, { useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  Bot,
  Building2,
  CalendarPlus,
  Clock,
  Database,
  FileText,
  Loader2,
  Megaphone,
  MessageSquare,
  Send,
  Sparkles,
  User,
} from "lucide-react"
import api from "../../services/api"
import { useAuth } from "../../context/AuthContext"
import "../../styles/inspector.css"

const defaultPromptChips = [
  "Which establishment in Solapur has the highest complaint volume?",
  "Summarize recent civilian complaints regarding spoiled food and hygiene.",
  "What inspections are scheduled for Pune restaurants?",
  "Which high-risk bakeries need immediate health inspection audits?",
]

function parseInline(str) {
  if (!str) return null
  const parts = str.split(/(\*\*.*?\*\*|`.*?`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} style={{ fontWeight: 700, color: "inherit" }}>
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          style={{
            background: "#e2e8f0",
            padding: "2px 6px",
            borderRadius: 4,
            fontFamily: "monospace",
            fontSize: "0.88em",
            color: "#0f172a",
          }}
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function renderList(listObj, keyIdx) {
  if (listObj.type === "ul") {
    return (
      <ul
        key={`list-${keyIdx}`}
        style={{
          margin: "6px 0 10px 0",
          paddingLeft: 22,
          display: "flex",
          flexDirection: "column",
          gap: 4,
          lineHeight: 1.6,
        }}
      >
        {listObj.items.map((item, idx) => (
          <li key={idx} style={{ color: "#334155" }}>
            {parseInline(item)}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ol
      key={`list-${keyIdx}`}
      style={{
        margin: "6px 0 10px 0",
        paddingLeft: 22,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        lineHeight: 1.6,
      }}
    >
      {listObj.items.map((item, idx) => (
        <li key={idx} style={{ color: "#334155" }}>
          {parseInline(item)}
        </li>
      ))}
    </ol>
  )
}

function FormattedMessageText({ text, isUser }) {
  if (!text) return null
  if (isUser) {
    return <div style={{ whiteSpace: "pre-wrap" }}>{text}</div>
  }

  const lines = text.split("\n")
  const elements = []
  let currentList = null

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim()

    if (!trimmed) {
      if (currentList) {
        elements.push(renderList(currentList, elements.length))
        currentList = null
      }
      return
    }

    // Headers (### or ## or #)
    if (/^#+\s+/.test(trimmed)) {
      if (currentList) {
        elements.push(renderList(currentList, elements.length))
        currentList = null
      }
      const title = trimmed.replace(/^#+\s+/, "")
      elements.push(
        <h4
          key={`h-${index}`}
          style={{
            fontSize: 15,
            fontWeight: 800,
            color: "#0f172a",
            margin: "12px 0 6px 0",
            letterSpacing: "-0.01em",
          }}
        >
          {parseInline(title)}
        </h4>
      )
      return
    }

    // Divider (--- or ===...)
    if (trimmed === "---" || /^={3,}/.test(trimmed)) {
      if (currentList) {
        elements.push(renderList(currentList, elements.length))
        currentList = null
      }
      elements.push(
        <hr
          key={`hr-${index}`}
          style={{ border: "none", borderTop: "1px solid #cbd5e1", margin: "14px 0" }}
        />
      )
      return
    }

    // Unordered List item (* item, - item, • item)
    const ulMatch = trimmed.match(/^[\*\-\•]\s+(.*)/)
    if (ulMatch) {
      if (!currentList || currentList.type !== "ul") {
        if (currentList) elements.push(renderList(currentList, elements.length))
        currentList = { type: "ul", items: [] }
      }
      currentList.items.push(ulMatch[1])
      return
    }

    // Ordered List item (1. item, 2. item)
    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)/)
    if (olMatch) {
      if (!currentList || currentList.type !== "ol") {
        if (currentList) elements.push(renderList(currentList, elements.length))
        currentList = { type: "ol", items: [] }
      }
      currentList.items.push(olMatch[2])
      return
    }

    // Regular paragraph line
    if (currentList) {
      elements.push(renderList(currentList, elements.length))
      currentList = null
    }

    elements.push(
      <p key={`p-${index}`} style={{ margin: "4px 0 8px 0", lineHeight: 1.6 }}>
        {parseInline(trimmed)}
      </p>
    )
  })

  if (currentList) {
    elements.push(renderList(currentList, elements.length))
  }

  return <div>{elements}</div>
}

function ManagerRAGAssistant() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin" || window.location.pathname.startsWith("/admin")
  const dashboardPath = isAdmin ? "/admin" : "/manager"
  const dashboardLabel = isAdmin ? "Admin Dashboard" : "Manager Dashboard"
  const pageTitle = isAdmin ? "Admin AI RAG Assistant" : "Manager AI RAG Assistant"

  const [messages, setMessages] = useState([
    {
      id: "welcome-1",
      sender: "assistant",
      text: "Hello! I am your **NirmalAhar RAG AI Assistant**.\n\nI have direct retrieval access to the live system database including **Registered Establishments**, **Civilian Complaints**, **Running Field Inspections**, and **Past Hygiene Reports**.\n\nHow can I assist your operations today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ])

  const [inputQuery, setInputQuery] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSend = async (queryText) => {
    const textToSend = queryText || inputQuery
    if (!textToSend || !textToSend.trim() || loading) return

    const userMsgId = `user-${Date.now()}`
    const userMessage = {
      id: userMsgId,
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, userMessage])
    if (!queryText) setInputQuery("")
    setLoading(true)

    try {
      const res = await api.post("/api/ai/manager-rag", { question: textToSend.trim() })
      const aiResponse = res.data

      const botMessage = {
        id: `bot-${Date.now()}`,
        sender: "assistant",
        text: aiResponse.answer || "Database analysis completed.",
        referencedEstablishments: aiResponse.referenced_establishments || [],
        referencedComplaints: aiResponse.referenced_complaints || [],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (err) {
      console.error("RAG Assistant error:", err)
      const errorMsg = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: "I encountered an error querying the system database. Please ensure backend services are connected and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="inspector-page">
      {/* Top Navigation */}
      <div style={{ marginBottom: 16 }}>
        <Link
          to={dashboardPath}
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#475569",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <ArrowLeft size={16} /> Return to {dashboardLabel}
        </Link>
      </div>

      {/* Header Banner */}
      <div className="inspector-page-header">
        <div>
          <span className="inspector-badge-pill" style={{ marginBottom: 6 }}>
            Database-Grounded Intelligence
          </span>
          <h1>{pageTitle}</h1>
          <p>
            Ask questions grounded strictly in real-time Supabase database records (Establishments, Complaints, Inspections).
          </p>
        </div>

        <span className="inspector-badge-pill" style={{ background: "#eff6ff", color: "#1d4ed8", borderColor: "#bfdbfe" }}>
          <Sparkles size={15} /> Gemini 1.5 Flash Grounded
        </span>
      </div>

      {/* Prompt Suggestion Chips */}
      <div style={{ marginBottom: 20 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
          Suggested Database Queries:
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {defaultPromptChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip)}
              disabled={loading}
              style={{
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                padding: "7px 14px",
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                color: "#334155",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Box Container */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          display: "flex",
          flexDirection: "column",
          minHeight: 520,
          maxHeight: 700,
        }}
      >
        {/* Messages List Area */}
        <div style={{ flex: 1, padding: "24px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 18 }}>
          {messages.map((msg) => {
            const isUser = msg.sender === "user"
            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  gap: 12,
                  justifyContent: isUser ? "flex-end" : "flex-start",
                }}
              >
                {!isUser && (
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Bot size={20} />
                  </div>
                )}

                <div style={{ maxWidth: "80%" }}>
                  <div
                    style={{
                      background: isUser ? "#2563eb" : "#f8fafc",
                      color: isUser ? "#ffffff" : "#0f172a",
                      border: isUser ? "none" : "1px solid #e2e8f0",
                      borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      padding: "16px 18px",
                      fontSize: 14,
                      lineHeight: 1.6,
                    }}
                  >
                    <FormattedMessageText text={msg.text} isUser={isUser} />

                    {/* Cited Database Entities */}
                    {msg.referencedEstablishments?.length > 0 && (
                      <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #e2e8f0", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                          Cited Establishments:
                        </span>
                        {msg.referencedEstablishments.map((name) => (
                          <span key={name} style={{ background: "#ffffff", border: "1px solid #cbd5e1", color: "#2563eb", padding: "2px 8px", borderRadius: 6, fontSize: 11.5, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Building2 size={11} /> {name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span style={{ fontSize: 11, color: "#94a3b8", display: "block", marginTop: 4, textAlign: isUser ? "right" : "left" }}>
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#1e293b", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontWeight: 700, fontSize: 13 }}>
                    M
                  </div>
                )}
              </div>
            )
          })}

          {loading && (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bot size={20} />
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 18px", fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 8 }}>
                <Loader2 size={16} className="animate-spin" style={{ color: "#2563eb" }} />
                Retrieving database records & reasoning answer...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div style={{ padding: "16px", borderTop: "1px solid #e2e8f0", background: "#ffffff", borderRadius: "0 0 16px 16px" }}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            style={{ display: "flex", gap: 10 }}
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask the AI RAG Assistant any question about establishments, complaints, or inspections..."
              disabled={loading}
              style={{
                flex: 1,
                padding: "12px 16px",
                fontSize: 14,
                color: "#0f172a",
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={loading || !inputQuery.trim()}
              style={{
                background: "#2563eb",
                color: "#ffffff",
                border: "none",
                padding: "12px 20px",
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 14,
                cursor: loading || !inputQuery.trim() ? "not-allowed" : "pointer",
                opacity: loading || !inputQuery.trim() ? 0.65 : 1,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ManagerRAGAssistant
