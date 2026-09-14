import React, { useEffect, useMemo, useRef, useState } from "react"
import { Link, useSearchParams, useLocation } from "react-router-dom"
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileText,
  Loader2,
  Mic,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Square,
  Trash2,
  Upload,
  Sparkles,
  Edit3,
} from "lucide-react"
import api from "../../services/api"
import { useAuth } from "../../context/AuthContext"

const csvColumns = [
  ["Restaurant ID", "restaurant_id"],
  ["Restaurant Name", "restaurant_name"],
  ["Country Code", "country_code"],
  ["City", "city"],
  ["Address", "address"],
  ["Locality", "locality"],
  ["Locality Verbose", "locality_verbose"],
  ["Longitude", "longitude"],
  ["Latitude", "latitude"],
]

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
}

function RaiseComplaint() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const location = useLocation()

  const locationState = location.state
  const preselectedFromState = locationState?.selectedEstablishment

  const queryRestId = searchParams.get("restaurantId") || ""
  const queryRestName = searchParams.get("name") || searchParams.get("restaurantName") || ""
  const queryCity = searchParams.get("city") || ""
  const queryAddress = searchParams.get("address") || ""

  // Direct establishment preselection state
  const [selectedEstablishmentData, setSelectedEstablishmentData] = useState(null)

  // Restaurant search state
  const [restaurants, setRestaurants] = useState([])
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState("")
  const [pickerOpen, setPickerOpen] = useState(false)

  // Report Mode: 'manual', 'voice', 'image'
  const [reportMode, setReportMode] = useState("manual")

  // Text state (Unified editable text box)
  const [manualText, setManualText] = useState("")
  const [transcribedNotice, setTranscribedNotice] = useState("")
  const [isRefiningText, setIsRefiningText] = useState(false)

  // Voice State
  const [isRecording, setIsRecording] = useState(false)
  const [isGeneratingVoiceText, setIsGeneratingVoiceText] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const timerIntervalRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const speechRecognitionRef = useRef(null)
  const capturedSpeechRef = useRef("")
  const textAreaRef = useRef(null)

  // Image State
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isExtractingImageText, setIsExtractingImageText] = useState(false)
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)

  // Form submission feedback
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [successReport, setSuccessReport] = useState(null)

  // Auto-select establishment from router state or query parameters immediately on page load
  useEffect(() => {
    if (preselectedFromState) {
      const restId = String(preselectedFromState.id || preselectedFromState["Restaurant ID"] || "CIV-EST")
      const restName = preselectedFromState.name || preselectedFromState["Restaurant Name"] || "Food Establishment"
      setSelectedId(restId)
      setSearch(restName)
      setSelectedEstablishmentData({
        "Restaurant ID": restId,
        "Restaurant Name": restName,
        City: preselectedFromState.city || "Solapur",
        Address: preselectedFromState.address || "City Center",
      })
    } else if (queryRestName || queryRestId) {
      setSelectedId(queryRestId || "CIV-EST")
      setSearch(queryRestName || queryRestId)
      setSelectedEstablishmentData({
        "Restaurant ID": queryRestId || "CIV-EST",
        "Restaurant Name": queryRestName || "Selected Establishment",
        City: queryCity || "Solapur",
        Address: queryAddress || "City Center",
      })
    }
  }, [preselectedFromState, queryRestId, queryRestName, queryCity, queryAddress])

  // Fetch restaurants matching search term
  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .get("/api/restaurants", { params: { search, limit: 50 } })
        .then((response) => {
          const records = response.data.records || []
          setRestaurants(records)
          if (queryRestId && !selectedId) {
            const found = records.find(
              (r) => String(r["Restaurant ID"]) === String(queryRestId) || r.id === queryRestId
            )
            if (found) {
              setSelectedId(found["Restaurant ID"])
              setSearch(found["Restaurant Name"])
              setSelectedEstablishmentData(found)
            }
          }
        })
        .catch(() => {})
    }, 250)
    return () => clearTimeout(timer)
  }, [search, queryRestId, selectedId])

  const visibleRestaurants = useMemo(() => restaurants, [restaurants])
  const selectedRestaurant = useMemo(() => {
    if (selectedEstablishmentData) return selectedEstablishmentData
    return restaurants.find(
      (restaurant) => String(restaurant["Restaurant ID"]) === String(selectedId)
    )
  }, [selectedEstablishmentData, restaurants, selectedId])

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop() } catch (e) {}
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  // Refine user input into a formal complaint using Gemini AI
  const refineTextWithAI = async () => {
    if (!manualText.trim()) {
      setError("Please enter some complaint text first before refining with AI.")
      return
    }

    setIsRefiningText(true)
    setError("")
    try {
      const res = await api.post("/api/civilian/refine-text", { text: manualText.trim() })
      const refined = res.data?.refined_text || ""
      if (refined) {
        setManualText(refined)
        setTranscribedNotice("✓ Complaint text successfully refined into a formal food safety report!")
      } else {
        setError("Could not refine text. Please check your text description.")
      }
    } catch (err) {
      console.warn("AI refinement error:", err)
      setError("AI text refinement service encountered an error. You can submit your description as typed.")
    } finally {
      setIsRefiningText(false)
    }
  }

  // Convert audio blob to text via backend API when user stops recording
  const generateTextFromAudio = async (blob, capturedSpeechText = "") => {
    setIsGeneratingVoiceText(true)
    setError("")
    try {
      let finalTranscript = ""

      // 1. Primary: Transcribe full recorded audio stream via backend Gemini 1.5 Flash AI
      if (blob) {
        try {
          const base64Audio = await blobToBase64(blob)
          const res = await api.post("/api/civilian/transcribe-voice", { audio_data: base64Audio })
          finalTranscript = (res.data?.transcript || "").trim()
        } catch (backendErr) {
          console.warn("Backend audio transcription fallback to accumulated speech:", backendErr)
        }
      }

      // 2. Fallback to full accumulated Web Speech text if backend returned empty
      if (!finalTranscript && capturedSpeechText) {
        finalTranscript = capturedSpeechText.trim()
      }

      if (finalTranscript) {
        setManualText((prev) => (prev ? `${prev}\n\n${finalTranscript}` : finalTranscript))
        setTranscribedNotice("✓ Full voice recording transcribed into text! You can edit or add details below before submitting.")
        setTimeout(() => {
          if (textAreaRef.current) textAreaRef.current.focus()
        }, 100)
      } else {
        setError("Could not generate text from voice. Please type your complaint description directly into the text field.")
      }
    } catch (err) {
      console.warn("Backend audio transcription notice:", err)
      setError("Voice-to-text service encountered an error. Please type your complaint details into the text field.")
    } finally {
      setIsGeneratingVoiceText(false)
    }
  }

  // Voice recording handlers
  const startRecording = async () => {
    setError("")
    setTranscribedNotice("")
    setAudioBlob(null)
    capturedSpeechRef.current = ""
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    audioChunksRef.current = []

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = "en-US"

        recognition.onresult = (event) => {
          let fullText = ""
          for (let i = 0; i < event.results.length; i++) {
            fullText += event.results[i][0].transcript + " "
          }
          if (fullText.trim()) {
            capturedSpeechRef.current = fullText.trim()
          }
        }

        recognition.start()
        speechRecognitionRef.current = recognition
      } catch (e) {
        console.warn("Native SpeechRecognition init notice:", e)
      }
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Audio recording is not supported by your browser.")
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : ""

      const options = mimeType ? { mimeType } : {}
      const recorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const audioMime = recorder.mimeType || "audio/webm"
        const recordedBlob = new Blob(audioChunksRef.current, { type: audioMime })
        setAudioBlob(recordedBlob)
        setAudioUrl(URL.createObjectURL(recordedBlob))
        setIsRecording(false)

        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current)
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop())
          mediaStreamRef.current = null
        }

        await generateTextFromAudio(recordedBlob, capturedSpeechRef.current)
      }

      recorder.start(200)
      setIsRecording(true)
      setRecordingDuration(0)

      timerIntervalRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      console.error("Microphone access error:", err)
      setError("Microphone permission was denied or device not found.")
      setIsRecording(false)
    }
  }

  const stopRecording = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop()
      } catch (e) {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.requestData()
      } catch (e) {}
      mediaRecorderRef.current.stop()
    }
  }

  const discardAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    setAudioBlob(null)
    setRecordingDuration(0)
    setTranscribedNotice("")
  }

  // Image to Text Extraction Handler
  const extractTextFromImageFile = async (file) => {
    setIsExtractingImageText(true)
    setError("")
    try {
      const base64Img = await fileToBase64(file)
      const res = await api.post("/api/civilian/extract-image-text", { image_data: base64Img })
      const extracted = res.data?.extracted_text || ""

      if (extracted) {
        setManualText((prev) => (prev ? `${prev}\n\n${extracted}` : extracted))
        setTranscribedNotice("✓ Formal complaint text extracted from your photo! You can edit or add details below before submitting.")
        setTimeout(() => {
          if (textAreaRef.current) textAreaRef.current.focus()
        }, 100)
      } else {
        setError("Could not extract hazard details from image. Please type your description in the text field.")
      }
    } catch (err) {
      console.warn("Backend image text extraction notice:", err)
      setError("AI Vision service encountered an error. Please type your complaint details into the text field.")
    } finally {
      setIsExtractingImageText(false)
    }
  }

  // Image selection handlers
  const handleImageChange = async (e, triggerAI = false) => {
    setError("")
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WEBP).")
      return
    }

    setImageFile(file)
    const previewUrl = URL.createObjectURL(file)
    setImagePreview(previewUrl)

    if (triggerAI || reportMode === "image") {
      await extractTextFromImageFile(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
      setImagePreview(null)
    }
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  // Submit Handler
  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    setSuccessReport(null)

    if (!selectedRestaurant) {
      setError("Please search and select a restaurant from the directory.")
      return
    }

    if (!manualText.trim() || manualText.trim().length < 10) {
      setError("Please enter or transcribe at least 10 characters describing the food safety concern.")
      return
    }

    const restaurantData = Object.fromEntries(
      csvColumns.map(([label, key]) => [key, selectedRestaurant[label]])
    )

    const payload = {
      user_id: user?.user_id ? String(user.user_id) : "CIV-ANON",
      username: user?.username ? String(user.username) : "anonymous",
      restaurant_id: String(selectedRestaurant["Restaurant ID"]),
      restaurant_data: restaurantData,
      report_mode: reportMode,
      manual_text: manualText.trim(),
    }

    if (imageFile) {
      try {
        payload.image_data = await fileToBase64(imageFile)
      } catch (err) {
        setError("Failed to encode photograph. Please select another image.")
        return
      }
    }

    setSubmitting(true)

    try {
      const response = await api.post("/api/civilian/report-hazard", payload)
      setSuccessReport(response.data)
      setManualText("")
      setTranscribedNotice("")
      discardAudio()
      removeImage()
    } catch (err) {
      console.error("Complaint submission failed:", err)
      let errMsg = "Complaint could not be submitted. Please try again."
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail
        if (Array.isArray(detail)) {
          errMsg = detail.map((d) => `${d.loc?.[d.loc.length - 1] || "Field"}: ${d.msg}`).join(", ")
        } else if (typeof detail === "string") {
          errMsg = detail
        }
      }
      setError(errMsg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px", fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Keyframes for animations */}
      <style>{`
        @keyframes soundWave {
          0%, 100% { height: 6px; }
          50% { height: 26px; }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* Return Navigation */}
      <div style={{ marginBottom: 16 }}>
        <Link
          to="/civilian"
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
          <ArrowLeft size={16} /> Return to Civilian Portal
        </Link>
      </div>

      {/* Header Banner */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: 14,
          border: "1px solid #e2e8f0",
          padding: "24px 28px",
          marginBottom: 24,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 800, color: "#2563eb", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          Community Hazard Reporting
        </span>
        <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0 6px 0", color: "#0f172a", letterSpacing: "-0.02em" }}>
          Report a Food Safety Concern
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
          Choose your preferred option (Manual Text, Voice to Text, or Image to Text) to provide hazard details.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Step 1: Restaurant Directory Lookup */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "#eff6ff",
                color: "#2563eb",
                fontWeight: 800,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              01
            </span>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0f172a" }}>
                Identify the Food Establishment
              </h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                Search and select the restaurant, hotel, or food place.
              </p>
            </div>
          </div>

          <div style={{ position: "relative" }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
              Search Establishment Name *
            </label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                padding: "10px 14px",
              }}
            >
              <Search size={18} style={{ color: "#64748b" }} />
              <input
                value={search}
                onFocus={() => setPickerOpen(true)}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setSelectedId("")
                  setPickerOpen(true)
                }}
                placeholder="Type restaurant name (e.g. 'Spice Garden', 'KFC')..."
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  width: "100%",
                  fontSize: 14,
                  color: "#0f172a",
                }}
              />
            </div>

            {/* Dropdown Options */}
            {pickerOpen && visibleRestaurants.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  zIndex: 20,
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  marginTop: 6,
                  maxHeight: 240,
                  overflowY: "auto",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
              >
                {visibleRestaurants.map((restaurant) => (
                  <button
                    type="button"
                    key={restaurant["Restaurant ID"]}
                    onClick={() => {
                      setSelectedId(restaurant["Restaurant ID"])
                      setSearch(restaurant["Restaurant Name"])
                      setPickerOpen(false)
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 14px",
                      background: "transparent",
                      border: "none",
                      borderBottom: "1px solid #f1f5f9",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <strong style={{ fontSize: 14, color: "#0f172a" }}>
                      {restaurant["Restaurant Name"]}
                    </strong>
                    <span style={{ fontSize: 12, color: "#64748b" }}>
                      {restaurant.City} · {restaurant.Address}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Establishment Card */}
          {selectedRestaurant && (
            <div
              style={{
                marginTop: 18,
                padding: "14px 16px",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#16a34a", textTransform: "uppercase" }}>
                  Selected Establishment
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "2px 0 0 0" }}>
                  {selectedRestaurant["Restaurant Name"]}
                </h3>
                <p style={{ fontSize: 13, color: "#475569", margin: "2px 0 0 0" }}>
                  {selectedRestaurant.City} · {selectedRestaurant.Address}
                </p>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", background: "#ffffff", padding: "4px 10px", borderRadius: 6, border: "1px solid #bbf7d0" }}>
                ✓ Directory Match
              </span>
            </div>
          )}
        </div>

        {/* Step 2: 3 Input Options (Manual Text, Voice to Text, Image to Text) */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "#eff6ff",
                color: "#2563eb",
                fontWeight: 800,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              02
            </span>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0f172a" }}>
                Provide Complaint Details
              </h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                Select an option below to enter or extract hazard description into the editable text area.
              </p>
            </div>
          </div>

          {/* 3 Input Mode Option Selector Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 20 }}>
            {/* Option 1: Manual Text */}
            <button
              type="button"
              onClick={() => {
                setReportMode("manual")
                setTranscribedNotice("")
              }}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                border: reportMode === "manual" ? "2px solid #2563eb" : "1px solid #cbd5e1",
                background: reportMode === "manual" ? "#eff6ff" : "#ffffff",
                cursor: "pointer",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 12,
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: reportMode === "manual" ? "#2563eb" : "#f1f5f9", color: reportMode === "manual" ? "#ffffff" : "#475569", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <FileText size={20} />
              </div>
              <div>
                <strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>1. Manual Text</strong>
                <span style={{ fontSize: 12, color: "#64748b" }}>Type description</span>
              </div>
            </button>

            {/* Option 2: Voice to Text */}
            <button
              type="button"
              onClick={() => {
                setReportMode("voice")
                setTranscribedNotice("")
              }}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                border: reportMode === "voice" ? "2px solid #2563eb" : "1px solid #cbd5e1",
                background: reportMode === "voice" ? "#eff6ff" : "#ffffff",
                cursor: "pointer",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 12,
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: reportMode === "voice" ? "#2563eb" : "#f1f5f9", color: reportMode === "voice" ? "#ffffff" : "#475569", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Mic size={20} />
              </div>
              <div>
                <strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>2. Voice to Text</strong>
                <span style={{ fontSize: 12, color: "#64748b" }}>Record speech & convert</span>
              </div>
            </button>

            {/* Option 3: Image to Text */}
            <button
              type="button"
              onClick={() => {
                setReportMode("image")
                setTranscribedNotice("")
              }}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                border: reportMode === "image" ? "2px solid #2563eb" : "1px solid #cbd5e1",
                background: reportMode === "image" ? "#eff6ff" : "#ffffff",
                cursor: "pointer",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 12,
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: reportMode === "image" ? "#2563eb" : "#f1f5f9", color: reportMode === "image" ? "#ffffff" : "#475569", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Camera size={20} />
              </div>
              <div>
                <strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>3. Image to Text</strong>
                <span style={{ fontSize: 12, color: "#64748b" }}>AI Vision extracts text</span>
              </div>
            </button>
          </div>

          {/* Mode-Specific Interaction Area */}



          {/* Option 2 Panel: Voice to Text */}
          {reportMode === "voice" && (
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                padding: "20px",
                borderRadius: 12,
                marginBottom: 20,
                textAlign: "center",
                position: "relative",
              }}
            >
              {!isRecording && !isGeneratingVoiceText && (
                <div>
                  <button
                    type="button"
                    onClick={startRecording}
                    style={{
                      background: "#dc2626",
                      color: "#ffffff",
                      border: "none",
                      padding: "12px 24px",
                      borderRadius: 10,
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 10,
                      boxShadow: "0 4px 12px rgba(220, 38, 38, 0.25)",
                    }}
                  >
                    <Mic size={18} /> Record Voice Details
                  </button>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                    Click to speak your complaint into the microphone. Clicking stop will convert speech into editable text below.
                  </p>
                </div>
              )}

              {/* Recording Active Animation */}
              {isRecording && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 28 }}>
                      <span style={{ width: 4, background: "#dc2626", borderRadius: 2, animation: "soundWave 1.2s infinite 0.1s" }} />
                      <span style={{ width: 4, background: "#dc2626", borderRadius: 2, animation: "soundWave 1.2s infinite 0.3s" }} />
                      <span style={{ width: 4, background: "#dc2626", borderRadius: 2, animation: "soundWave 1.2s infinite 0.2s" }} />
                      <span style={{ width: 4, background: "#dc2626", borderRadius: 2, animation: "soundWave 1.2s infinite 0.4s" }} />
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#dc2626" }}>
                      Recording: {formatTimer(recordingDuration)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={stopRecording}
                    style={{
                      background: "#0f172a",
                      color: "#ffffff",
                      border: "none",
                      padding: "12px 26px",
                      borderRadius: 10,
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.2)",
                    }}
                  >
                    <Square size={16} fill="#ffffff" /> Stop & Convert Voice to Text
                  </button>
                </div>
              )}

              {/* Voice to Text Generating Animation */}
              {isGeneratingVoiceText && (
                <div style={{ padding: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#2563eb" }}>
                    <Sparkles size={22} className="spin" />
                    <strong style={{ fontSize: 15, fontWeight: 800 }}>Generating Text from Voice...</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>
                    Transcribing your audio recording into editable text description below. Please wait...
                  </p>
                  <div style={{ width: "100%", maxWidth: 300, height: 4, background: "#e2e8f0", borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
                    <div style={{ width: "100%", height: "100%", background: "#2563eb", animation: "pulseGlow 1.5s infinite" }} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Option 3 Panel: Image to Text */}
          {reportMode === "image" && (
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                padding: "20px",
                borderRadius: 12,
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleImageChange(e, true)}
              />

              {!imagePreview && !isExtractingImageText && (
                <div>
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    style={{
                      background: "#2563eb",
                      color: "#ffffff",
                      border: "none",
                      padding: "12px 24px",
                      borderRadius: 10,
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 10,
                      boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
                    }}
                  >
                    <Camera size={18} /> Upload Image for Text Extraction
                  </button>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                    Upload a photograph of food hazard or unsanitary conditions. Gemini AI Vision will analyze the image and generate a formal complaint below.
                  </p>
                </div>
              )}

              {/* Extracting Text from Image Loading State */}
              {isExtractingImageText && (
                <div style={{ padding: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#2563eb" }}>
                    <Sparkles size={22} className="spin" />
                    <strong style={{ fontSize: 15, fontWeight: 800 }}>Extracting Formal Complaint from Image...</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>
                    Gemini Vision is inspecting your photograph to generate a formal food safety complaint text. Please wait...
                  </p>
                  <div style={{ width: "100%", maxWidth: 300, height: 4, background: "#e2e8f0", borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
                    <div style={{ width: "100%", height: "100%", background: "#2563eb", animation: "pulseGlow 1.5s infinite" }} />
                  </div>
                </div>
              )}

              {/* Extracted Image Preview */}
              {imagePreview && !isExtractingImageText && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, background: "#ffffff", padding: "12px 16px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img src={imagePreview} alt="Uploaded evidence" style={{ width: 54, height: 54, borderRadius: 8, objectFit: "cover" }} />
                    <div style={{ textAlign: "left" }}>
                      <strong style={{ fontSize: 13, color: "#0f172a", display: "block" }}>{imageFile?.name}</strong>
                      <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 700 }}>
                        ✓ Photo attached & formal complaint generated in description box
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => extractTextFromImageFile(imageFile)}
                      style={{
                        background: "#eff6ff",
                        color: "#2563eb",
                        border: "1px solid #bfdbfe",
                        padding: "8px 12px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <RotateCcw size={14} /> Re-extract Text
                    </button>
                    <button
                      type="button"
                      onClick={removeImage}
                      style={{
                        background: "#fef2f2",
                        color: "#dc2626",
                        border: "1px solid #fecdd3",
                        padding: "8px 12px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Trash2 size={14} /> Remove Photo
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Transcribed / Extracted Success Notice Banner */}
          {transcribedNotice && (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "12px 16px", borderRadius: 10, color: "#15803d", fontSize: 13, fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCircle2 size={18} />
              <span>{transcribedNotice}</span>
            </div>
          )}

          {/* Unified Editable Text Description Field */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", margin: 0 }}>
                Complaint Description (Editable Text Field) *
              </label>

              {reportMode !== "image" && (
                <button
                  type="button"
                  onClick={refineTextWithAI}
                  disabled={isRefiningText || !manualText.trim()}
                  style={{
                    background: manualText.trim() ? "#eff6ff" : "#f8fafc",
                    color: manualText.trim() ? "#2563eb" : "#94a3b8",
                    border: manualText.trim() ? "1px solid #bfdbfe" : "1px solid #cbd5e1",
                    padding: "5px 12px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: manualText.trim() ? "pointer" : "not-allowed",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "all 0.2s ease",
                    boxShadow: manualText.trim() ? "0 1px 2px rgba(37,99,235,0.1)" : "none",
                  }}
                >
                  {isRefiningText ? (
                    <>
                      <Loader2 size={14} className="spin" />
                      <span>Refining with AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} style={{ color: manualText.trim() ? "#2563eb" : "#94a3b8" }} />
                      <span>Refine with AI</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <textarea
              ref={textAreaRef}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Describe what you observed, hygiene issues, spoiled food, or unhygienic conditions. Click 'Refine with AI' to upgrade plain notes into a formal complaint..."
              rows={6}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: 10,
                border: transcribedNotice ? "2px solid #2563eb" : "1px solid #cbd5e1",
                fontSize: 14,
                color: "#0f172a",
                outline: "none",
                lineHeight: 1.5,
                boxSizing: "border-box",
                transition: "border-color 0.2s ease",
              }}
              required
            />
            <span style={{ fontSize: 11, color: "#64748b", display: "block", marginTop: 4 }}>
              Minimum 10 characters required. You can edit any part of the text or click "Refine with AI" to improve formatting.
            </span>
          </div>

          {/* Evidence Photo Attachment Section (Available for Manual & Voice mode, or if user wants to add/change photo) */}
          {reportMode !== "image" && (
            <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid #f1f5f9" }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
                Attach Evidence Photograph (Optional)
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleImageChange(e, false)}
              />

              {!imagePreview ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    width: "100%",
                    padding: "16px",
                    background: "#f8fafc",
                    border: "2px dashed #cbd5e1",
                    borderRadius: 10,
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Upload size={22} style={{ color: "#ea580c" }} />
                  <strong style={{ fontSize: 13, color: "#0f172a" }}>Click to attach an evidence photo</strong>
                  <span style={{ fontSize: 12, color: "#64748b" }}>Supports JPG, PNG, WEBP</span>
                </button>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#f8fafc", padding: "12px", borderRadius: 10, border: "1px solid #cbd5e1" }}>
                  <img src={imagePreview} alt="Evidence preview" style={{ width: 60, height: 60, borderRadius: 8, objectFit: "cover" }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 13, color: "#0f172a", display: "block" }}>{imageFile?.name}</strong>
                    <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>
                      ✓ Photo attached ({(imageFile?.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeImage}
                    style={{
                      background: "#fef2f2",
                      color: "#dc2626",
                      border: "1px solid #fecdd3",
                      padding: "6px 10px",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecdd3", padding: "14px 18px", borderRadius: 10, color: "#b91c1c", fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Success Card */}
        {successReport && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "20px", borderRadius: 12, display: "flex", gap: 12, alignItems: "flex-start" }}>
            <CheckCircle2 size={24} style={{ color: "#16a34a", flexShrink: 0 }} />
            <div>
              <strong style={{ fontSize: 16, color: "#15803d", display: "block" }}>
                Complaint Report Submitted Successfully!
              </strong>
              <span style={{ fontSize: 13, color: "#166534", display: "block", marginTop: 4 }}>
                Report ID: <strong>{successReport.report_id}</strong> · Status: <strong>Under Review</strong>
              </span>
              <p style={{ margin: "8px 0 0 0", fontSize: 13, color: "#1e293b", background: "#ffffff", padding: "10px", borderRadius: 6, border: "1px solid #bbf7d0" }}>
                {successReport.ai_analysis || "Your report has been logged and assigned to the local inspection office."}
              </p>
            </div>
          </div>
        )}

        {/* Submit Actions */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={16} style={{ color: "#16a34a" }} /> Reporting as {user?.username || "Civilian User"}
          </span>

          <button
            type="submit"
            disabled={submitting || isRecording || isGeneratingVoiceText || isExtractingImageText || isRefiningText}
            style={{
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              padding: "12px 24px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
            }}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Submitting Complaint...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Submit Complaint</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  )
}

export default RaiseComplaint