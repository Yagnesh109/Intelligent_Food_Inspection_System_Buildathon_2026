import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Search, 
  Send, 
  ShieldCheck, 
  Mic, 
  Square, 
  Camera, 
  FileText, 
  RotateCcw, 
  Upload, 
  AlertCircle,
  Loader2,
  Trash2
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
];

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function RaiseComplaint() {
  const { user } = useAuth();

  // Restaurant search state
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  // Mode Selection: 'manual', 'voice', 'image'
  const [reportMode, setReportMode] = useState("manual");

  // Mode 1: Manual State
  const [manualText, setManualText] = useState("");

  // Mode 2: Voice State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // Mode 3: Image State (Universal)
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  // Form submission feedback
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successReport, setSuccessReport] = useState(null);

  // Fetch restaurants matching search term
  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .get("/api/restaurants", { params: { search, limit: 50 } })
        .then((response) => setRestaurants(response.data.records || []))
        .catch(() => setError("Restaurant directory could not be loaded."));
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const visibleRestaurants = useMemo(() => restaurants, [restaurants]);
  const selectedRestaurant = restaurants.find(
    (restaurant) => restaurant["Restaurant ID"] === selectedId
  );

  // Clean up audio object URL and recording stream on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // Voice recording handlers
  const startRecording = async () => {
    setError("");
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    audioChunksRef.current = [];

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Audio recording is not supported by your browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const options = mimeType ? { mimeType } : {};
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioMime = recorder.mimeType || "audio/webm";
        const recordedBlob = new Blob(audioChunksRef.current, { type: audioMime });
        setAudioBlob(recordedBlob);
        setAudioUrl(URL.createObjectURL(recordedBlob));
        setIsRecording(false);
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
        // Release mic stream
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
      };

      recorder.start(250); // collect chunks every 250ms
      setIsRecording(true);
      setRecordingDuration(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setError("Microphone permission was denied. Please allow microphone access to record audio.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setError("No microphone device was detected on your system.");
      } else {
        setError(`Could not access microphone: ${err.message || err}`);
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const discardAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    setRecordingDuration(0);
  };

  // Image handling
  const handleImageChange = (e) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }

    setImageFile(file);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit Handler
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessReport(null);

    if (!selectedRestaurant) {
      setError("Please search and select a restaurant from the directory.");
      return;
    }

    const restaurantData = Object.fromEntries(
      csvColumns.map(([label, key]) => [key, selectedRestaurant[label]])
    );

    // Cast IDs to String immediately to prevent Pydantic 422 validation errors
    const payload = {
      user_id: user?.user_id ? String(user.user_id) : "CIV-ANON",
      username: user?.username ? String(user.username) : "anonymous",
      restaurant_id: String(selectedRestaurant["Restaurant ID"]),
      restaurant_data: restaurantData,
      report_mode: reportMode,
    };

    // 1. Always process the image if the user attached one (regardless of mode)
    if (imageFile) {
      try {
        payload.image_data = await fileToBase64(imageFile);
      } catch (err) {
        console.error("Image encoding error:", err);
        setError("Failed to encode photograph. Please select another image.");
        return;
      }
    }

    // 2. Validate and prepare payload based on active report mode
    if (reportMode === "manual") {
      if (!manualText.trim() || manualText.trim().length < 10) {
        setError("Please enter at least 10 characters describing the food safety hazard.");
        return;
      }
      payload.manual_text = manualText.trim();
    } else if (reportMode === "voice") {
      if (!audioBlob) {
        setError("Please record your voice complaint before submitting.");
        return;
      }
      try {
        const base64Audio = await blobToBase64(audioBlob);
        payload.audio_data = base64Audio;
      } catch (err) {
        console.error("Audio encoding error:", err);
        setError("Failed to encode audio recording. Please try recording again.");
        return;
      }
    } else if (reportMode === "image") {
      if (!imageFile) {
        setError("Please select an evidence photograph to upload.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const response = await api.post("/api/civilian/report-hazard", payload);
      setSuccessReport(response.data);

      // Reset active mode inputs
      setManualText("");
      discardAudio();
      removeImage();
    } catch (err) {
      console.error("Complaint submission failed:", err);
      
      // Parse FastAPI validation arrays to prevent React UI crash
      let errMsg = "Complaint could not be submitted. Please check your connection.";
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail;
        if (Array.isArray(detail)) {
          // If it's a 422 array of objects, map them into a clean comma-separated string
          errMsg = detail.map((d) => `${d.loc?.[d.loc.length - 1] || 'Field'}: ${d.msg}`).join(", ");
        } else if (typeof detail === "string") {
          errMsg = detail;
        }
      } else if (err.message) {
        errMsg = err.message;
      }

      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="complaint-form-page">
      <div className="establishment-top-nav">
        <Link className="back-link" to="/civilian">
          <ArrowLeft size={16} /> Home
        </Link>
      </div>

      <div className="page-header workflow-page-header">
        <div>
          <p className="details-eyebrow">Community Hazard Reporting</p>
          <h1>Report a Food Safety Concern</h1>
          <p>
            Report hygiene breaches, sanitation hazards, or food violations to enforcement officers using your preferred method.
          </p>
        </div>
      </div>

      <form className="complaint-form complaint-form--directory" onSubmit={handleSubmit}>
        {/* Step 1: Restaurant Directory Lookup */}
        <div className="complaint-form-section">
          <div className="complaint-section-heading">
            <span>01</span>
            <div>
              <h2>Identify the Restaurant</h2>
              <p>Search and select the food establishment where the concern occurred.</p>
            </div>
          </div>

          <label>
            Search and select establishment *
            <div className="restaurant-picker">
              <div className={`complaint-search ${pickerOpen ? "complaint-search--open" : ""}`}>
                <Search size={17} />
                <input
                  value={search}
                  onFocus={() => setPickerOpen(true)}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedId("");
                    setPickerOpen(true);
                  }}
                  placeholder="Search by restaurant name (e.g., 'KFC', 'Bawarchi')..."
                  role="combobox"
                  aria-expanded={pickerOpen}
                  aria-controls="restaurant-options"
                  aria-autocomplete="list"
                />
              </div>

              {pickerOpen && (
                <div className="restaurant-picker-options" id="restaurant-options" role="listbox">
                  {visibleRestaurants.map((restaurant) => (
                    <button
                      type="button"
                      key={restaurant["Restaurant ID"]}
                      role="option"
                      className="restaurant-picker-option"
                      onClick={() => {
                        setSelectedId(restaurant["Restaurant ID"]);
                        setSearch(restaurant["Restaurant Name"]);
                        setPickerOpen(false);
                      }}
                    >
                      <strong>{restaurant["Restaurant Name"]}</strong>
                      <span>{restaurant.City} · {restaurant.Address}</span>
                    </button>
                  ))}
                  {visibleRestaurants.length === 0 && (
                    <p className="restaurant-picker-empty">No matching restaurants found.</p>
                  )}
                </div>
              )}
            </div>
          </label>

          {selectedRestaurant && (
            <div className="restaurant-directory-grid">
              {csvColumns.map(([label, key]) => (
                <div className="restaurant-directory-field" key={key}>
                  <span>{label}</span>
                  <strong>{selectedRestaurant[label] || "Not listed"}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 2: Choose Complaint Method (Tabs) & Provide Details */}
        <div className="complaint-form-section">
          <div className="complaint-section-heading">
            <span>02</span>
            <div>
              <h2>Provide Hazard Details</h2>
              <p>Choose your preferred submission method: manual text, voice recording, or photo upload.</p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="complaint-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={reportMode === "manual"}
              className={`complaint-mode-tab ${reportMode === "manual" ? "complaint-mode-tab--active" : ""}`}
              onClick={() => {
                setReportMode("manual");
                setError("");
              }}
            >
              <FileText size={17} />
              <span>Write Manually</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={reportMode === "voice"}
              className={`complaint-mode-tab ${reportMode === "voice" ? "complaint-mode-tab--active" : ""}`}
              onClick={() => {
                setReportMode("voice");
                setError("");
              }}
            >
              <Mic size={17} />
              <span>Record Audio (AI)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={reportMode === "image"}
              className={`complaint-mode-tab ${reportMode === "image" ? "complaint-mode-tab--active" : ""}`}
              onClick={() => {
                setReportMode("image");
                setError("");
              }}
            >
              <Camera size={17} />
              <span>Upload Photo (AI Vision)</span>
            </button>
          </div>

          {/* Tab 1: Write Manually */}
          {reportMode === "manual" && (
            <div style={{ marginBottom: "24px" }}>
              <label>
                Detailed Observation Notes *
                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Describe in detail what you observed, when it happened, hygiene conditions, or why this may pose a health risk..."
                  rows={6}
                  minLength={10}
                  maxLength={5000}
                  required
                />
              </label>
              <span style={{ fontSize: 11, color: "#64748b", display: "block", marginTop: 4 }}>
                Minimum 10 characters. Manual submissions bypass AI analysis and are submitted directly.
              </span>
            </div>
          )}

          {/* Tab 2: Record Audio */}
          {reportMode === "voice" && (
            <div className="voice-recorder-card" style={{ marginBottom: "24px" }}>
              {!audioBlob && !isRecording && (
                <>
                  <button
                    type="button"
                    className="voice-record-btn voice-record-btn--idle"
                    onClick={startRecording}
                  >
                    <Mic size={18} />
                    <span>Start Recording</span>
                  </button>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                    Click to describe the food hazard using your microphone. Our AI will transcribe your voice using Whisper and extract the hazard details.
                  </p>
                </>
              )}

              {isRecording && (
                <>
                  <div className="recording-timer">
                    <span className="recording-pulse-dot"></span>
                    <span>Recording: {formatTimer(recordingDuration)}</span>
                  </div>
                  <button
                    type="button"
                    className="voice-record-btn voice-record-btn--recording"
                    onClick={stopRecording}
                  >
                    <Square size={18} fill="#ffffff" />
                    <span>Stop Recording</span>
                  </button>
                  <p style={{ margin: 0, fontSize: 12, color: "#dc2626" }}>
                    Speak clearly into your microphone describing the hazard...
                  </p>
                </>
              )}

              {audioBlob && !isRecording && (
                <div className="audio-preview-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: 13, color: "#0f172a" }}>
                      Voice Recording ({formatTimer(recordingDuration)})
                    </strong>
                    <button
                      type="button"
                      className="audio-discard-btn"
                      onClick={discardAudio}
                    >
                      <RotateCcw size={13} />
                      <span>Re-record</span>
                    </button>
                  </div>
                  <audio controls src={audioUrl} />
                  <span style={{ fontSize: 11, color: "#059669" }}>
                    ✓ Audio ready for submission and Whisper transcription.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Universal Evidence Uploader (Required for Image Mode, Optional for others) */}
          <div style={{ borderTop: reportMode !== "image" ? "1px solid #e2e8f0" : "none", paddingTop: reportMode !== "image" ? "20px" : "0" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, color: "#1e293b", fontSize: "14px" }}>
              {reportMode === "image" ? "Upload Hazard Evidence *" : "Attach Evidence Photo (Optional)"}
            </label>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageChange}
            />

            {!imagePreview ? (
              <div
                className="image-upload-dropzone"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={32} color="#ea580c" />
                <div>
                  <strong style={{ display: "block", color: "#1e293b", fontSize: 14 }}>
                    Click to choose an evidence photo
                  </strong>
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    {reportMode === "image" 
                      ? "JPG, PNG, or WEBP. OpenAI GPT-4o Vision will analyze the image for health hazards." 
                      : "Attach an image to support your written/voice complaint. JPG, PNG, WEBP."}
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <div className="image-preview-wrapper">
                  <img src={imagePreview} alt="Evidence preview" />
                  <button
                    type="button"
                    className="image-remove-btn"
                    onClick={removeImage}
                    title="Remove photo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <span style={{ fontSize: 12, color: "#059669", display: "block", marginTop: 6 }}>
                  ✓ Image selected: {imageFile?.name} ({(imageFile?.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <p className="form-error" role="alert">
            <AlertCircle size={15} style={{ display: "inline", marginRight: 6, verticalAlign: "middle" }} />
            {error}
          </p>
        )}

        {/* Success Confirmation Card */}
        {successReport && (
          <div className="form-success" role="status">
            <CheckCircle2 size={22} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <strong>Report Successfully Submitted!</strong>
              <div style={{ margin: "6px 0", fontSize: 12, color: "#166534" }}>
                <div>Report ID: <strong>{successReport.report_id}</strong></div>
                <div>Hazard Classification: <strong>{successReport.hazard_type}</strong></div>
                <div>Submission Mode: <strong style={{ textTransform: "capitalize" }}>{successReport.report_mode}</strong></div>
              </div>
              <div style={{
                marginTop: 8,
                padding: "10px 12px",
                background: "#ffffff",
                border: "1px solid #bbf7d0",
                borderRadius: 6,
                fontSize: 12,
                color: "#1f2937",
                whiteSpace: "pre-wrap"
              }}>
                <strong>Officer Assessment / Observations:</strong>
                <p style={{ margin: "4px 0 0", color: "#374151" }}>{successReport.ai_analysis}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="complaint-form-actions">
          <span>
            <ShieldCheck size={15} /> Submitted as {user?.username || "Civilian User"}
          </span>

          <button
            className="primary-action"
            type="submit"
            disabled={submitting || isRecording}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spinner" />
                <span>
                  {reportMode === "voice"
                    ? "Transcribing & Analyzing..."
                    : reportMode === "image"
                    ? "Analyzing with GPT-4o..."
                    : "Submitting..."}
                </span>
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
  );
}

export default RaiseComplaint;