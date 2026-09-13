import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Image as ImageIcon, 
  Tag, 
  Plus, 
  X, 
  Loader2, 
  Info,
  Upload,
  Camera,
  FileText
} from 'lucide-react';
import { 
  getAssignedTasks, 
  refineText, 
  submitReport 
} from '../../services/inspectorApi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import '../../styles/inspector.css';

function ActiveInspection() {
  const { user } = useAuth();
  const inspectorId = user?.user_id || 'INS-409';
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const urlTaskId = searchParams.get('taskId') || '';

  // Form State
  const [taskId, setTaskId] = useState(urlTaskId);
  const [observations, setObservations] = useState('');
  const [evidence, setEvidence] = useState([]); // [{ id, image_data, caption, fileName }]
  const [isDragging, setIsDragging] = useState(false);
  const [issues, setIssues] = useState([]);
  const [newIssueInput, setNewIssueInput] = useState('');
  const [inspectionChecklist, setInspectionChecklist] = useState([]);
  const [completedChecklist, setCompletedChecklist] = useState([]);

  // Task selection list
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  // AI Refine State
  const [refining, setRefining] = useState(false);
  const [aiRefinedNotice, setAiRefinedNotice] = useState(false);
  const [refineError, setRefineError] = useState(null);

  // Submit State
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  useEffect(() => {
    // Load assigned tasks for the inspector to populate the task selector
    async function loadTasks() {
      try {
        const data = await getAssignedTasks(inspectorId);
        const rawTasks = data.tasks || [];
        const seenIds = new Set();
        const tasks = rawTasks.filter((t) => {
          const key = t.task_id || t.id;
          if (!key || seenIds.has(key)) return false;
          seenIds.add(key);
          return true;
        });
        setAssignedTasks(tasks);

        // Pre-fill task if passed via URL or fallback to first pending task
        if (urlTaskId) {
          setTaskId(urlTaskId);
        } else if (tasks.length > 0) {
          const firstPending = tasks.find(t => t.status !== 'Completed') || tasks[0];
          setTaskId(firstPending.task_id);
        }
      } catch (err) {
        console.error('Failed to load tasks for dropdown:', err);
      } finally {
        setLoadingTasks(false);
      }
    }
    loadTasks();
  }, [urlTaskId]);

  useEffect(() => {
    const selectedTask = assignedTasks.find((task) => task.task_id === taskId);
    if (selectedTask?.checklist?.length) {
      setInspectionChecklist(selectedTask.checklist);
      setCompletedChecklist([]);
    }
    if (taskId && taskId.startsWith('INSP-')) {
      api.get(`/api/inspections/${encodeURIComponent(taskId)}`)
        .then((response) => {
          setInspectionChecklist(response.data.checklist || []);
          setCompletedChecklist([]);
        })
        .catch(() => setInspectionChecklist(selectedTask?.checklist || []));
    }
  }, [assignedTasks, taskId]);

  // Handle "Refine with AI"
  const handleRefineWithAI = async () => {
    if (!observations.trim()) {
      setRefineError('Please enter some observations or notes first before refining with AI.');
      return;
    }

    setRefining(true);
    setRefineError(null);
    setAiRefinedNotice(false);

    try {
      const response = await refineText(observations);
      if (response.status === 'success' && response.refined_text) {
        // Overwrite the textarea with the refined text as requested by the workflow
        setObservations(response.refined_text);
        setAiRefinedNotice(true);
      } else {
        setRefineError('AI refinement did not return text.');
      }
    } catch (err) {
      console.error('Error refining text with AI:', err);
      setRefineError(err.response?.data?.detail || err.message || 'AI refinement failed. Please check your backend connection.');
    } finally {
      setRefining(false);
    }
  };

  // Add issue tag
  const handleAddIssue = (e) => {
    e.preventDefault();
    const trimmed = newIssueInput.trim();
    if (trimmed && !issues.includes(trimmed)) {
      setIssues([...issues, trimmed]);
      setNewIssueInput('');
    }
  };

  // Remove issue tag
  const handleRemoveIssue = (indexToRemove) => {
    setIssues(issues.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle file selections (multi-image upload converted to base64)
  const processFiles = (files) => {
    const validImages = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (validImages.length === 0) return;

    validImages.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target.result;
        // Clean default caption suggestion from filename
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        const defaultCaption = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);

        setEvidence((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            image_data: base64,
            caption: defaultCaption,
            fileName: file.name,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      // Reset input value so same files can be re-selected if needed
      e.target.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleCaptionChange = (id, newCaption) => {
    setEvidence((prev) =>
      prev.map((item) => (item.id === id ? { ...item, caption: newCaption } : item))
    );
  };

  const handleRemoveEvidence = (id) => {
    setEvidence((prev) => prev.filter((item) => item.id !== id));
  };

  // Submit Final Report
  const handleSubmitReport = async (e) => {
    e.preventDefault();

    if (!taskId.trim()) {
      setSubmitError('Please select or specify a Task ID.');
      return;
    }

    if (!observations.trim()) {
      setSubmitError('Please provide observation notes before submitting.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const reportPayload = {
        task_id: taskId.trim(),
        final_observations: observations.trim(),
        ai_flagged_issues: issues,
        evidence: evidence.map((item) => ({
          image_data: item.image_data,
          caption: item.caption.trim(),
        })),
      };

      const result = await submitReport(reportPayload, inspectorId);
      setSubmitSuccess(result.message || `Report for ${taskId} successfully submitted.`);

      // Update assigned task in-place to Completed using .map() rather than appending a duplicate
      setAssignedTasks((prevTasks) =>
        prevTasks.map((task) =>
          (task.task_id || task.id) === taskId.trim()
            ? { ...task, status: 'Completed' }
            : task
        )
      );
      
      // Clear or reset fields
      setObservations('');
      setEvidence([]);
      setIssues([]);
      setAiRefinedNotice(false);
    } catch (err) {
      console.error('Error submitting report:', err);
      setSubmitError(err.response?.data?.detail || err.message || 'Failed to submit the inspection report.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTaskObj = assignedTasks.find((t) => t.task_id === taskId);
  const toggleChecklistItem = (item) => {
    setCompletedChecklist((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  };

  return (
    <div className="inspector-page">
      {/* Page Header */}
      <div className="inspector-page-header">
        <div>
          <h1>Active Inspection</h1>
          <p>Record on-site audit notes, refine observations with AI assistance, upload photographic evidence with captions, and submit the final report.</p>
        </div>
        <div className="inspector-badge-pill">
          Inspector ID: <strong>{inspectorId}</strong>
        </div>
      </div>

      {/* Success Notification */}
      {submitSuccess && (
        <div className="success-alert">
          <CheckCircle2 size={24} color="#059669" />
          <div style={{ flex: 1 }}>
            <strong>Submission Successful!</strong>
            <p>{submitSuccess}</p>
            <div className="success-actions">
              <button 
                className="success-link-btn" 
                onClick={() => navigate('/past')}
              >
                View in Past Inspections &rarr;
              </button>
              <button 
                className="success-link-btn" 
                onClick={() => navigate('/assigned')}
                style={{ marginLeft: 16 }}
              >
                Return to Assigned Tasks &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Error Banner */}
      {submitError && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={18} />
            <span>{submitError}</span>
          </div>
          <button className="btn-retry" onClick={() => setSubmitError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {inspectionChecklist.length > 0 && (
        <section className="active-inspection-checklist">
          <div className="active-section-heading">
            <div>
              <h2>Inspection checklist</h2>
              <p>Complete the checklist added by the manager before submitting your report.</p>
            </div>
            <span>{completedChecklist.length}/{inspectionChecklist.length} complete</span>
          </div>
          <div className="active-checklist-grid">
            {inspectionChecklist.map((item) => (
              <label key={item} className={completedChecklist.includes(item) ? 'active-checklist-item active-checklist-item--complete' : 'active-checklist-item'}>
                <input type="checkbox" checked={completedChecklist.includes(item)} onChange={() => toggleChecklistItem(item)} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      <div className="inspection-form-card">
        <form onSubmit={handleSubmitReport}>
          {/* Task Selection */}
          <div className="form-group">
            <label htmlFor="task_select">Target Inspection Task</label>
            {loadingTasks ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b', fontSize: 13 }}>
                <Loader2 size={16} className="spinner" /> Loading assigned tasks...
              </div>
            ) : (
              <select
                id="task_select"
                className="form-select"
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
                required
              >
                <option value="">-- Select an Assigned Task --</option>
                {assignedTasks.map((task) => (
                  <option key={task.task_id} value={task.task_id}>
                    {task.task_id} - {task.restaurant} ({task.zone}) [{task.status}]
                  </option>
                ))}
              </select>
            )}

            {selectedTaskObj && (
              <div className="task-details-box" style={{ marginTop: 10 }}>
                <div className="task-detail-row">
                  <span className="task-detail-key">Restaurant:</span>
                  <span className="task-detail-value">{selectedTaskObj.restaurant}</span>
                </div>
                <div className="task-detail-row">
                  <span className="task-detail-key">Location:</span>
                  <span className="task-detail-value">{selectedTaskObj.location}</span>
                </div>
                <div className="task-detail-row">
                  <span className="task-detail-key">Objective:</span>
                  <span className="task-detail-value">{selectedTaskObj.objective}</span>
                </div>
              </div>
            )}
          </div>

          {/* Inspection Notes / Observations */}
          <div className="form-group">
            <div className="textarea-toolbar">
              <label htmlFor="notes_textarea" style={{ margin: 0 }}>
                Inspection Observations & Notes *
              </label>

              {/* Requirement: ✨ Refine with AI button */}
              <button
                type="button"
                className="btn-ai-refine"
                onClick={handleRefineWithAI}
                disabled={refining || !observations.trim()}
                title="Use AI to polish and standardize your raw observation notes"
              >
                {refining ? (
                  <>
                    <Loader2 size={15} className="spinner" />
                    Refining with AI...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    ✨ Refine with AI
                  </>
                )}
              </button>
            </div>

            <textarea
              id="notes_textarea"
              className="form-textarea"
              placeholder="Enter raw observation notes (e.g. 'floor wet near fryers, temperature log not updated, staff wearing gloves')..."
              value={observations}
              onChange={(e) => {
                setObservations(e.target.value);
                setAiRefinedNotice(false);
              }}
              rows={6}
              required
            />

            {refineError && (
              <div style={{ color: '#dc2626', fontSize: 13, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} />
                {refineError}
              </div>
            )}

            {aiRefinedNotice && (
              <div className="ai-notice-banner">
                <Info size={16} />
                <div>
                  <strong>AI Refinement Applied:</strong> Your notes have been standardized into professional regulatory observation format. You may review and make manual edits below before submitting.
                </div>
              </div>
            )}
          </div>

          {/* AI Flagged Issues (Tags) */}
          <div className="form-group">
            <label>
              <Tag size={14} style={{ display: 'inline', marginRight: 6 }} />
              Flagged Safety Issues
            </label>
            <div className="tag-input-row">
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Slippery floor near fryers, Cross-contamination risk"
                value={newIssueInput}
                onChange={(e) => setNewIssueInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddIssue(e);
                  }
                }}
              />
              <button type="button" className="btn-add-tag" onClick={handleAddIssue}>
                <Plus size={15} style={{ display: 'inline', marginRight: 4 }} />
                Add Issue
              </button>
            </div>

            {issues.length > 0 && (
              <div className="tags-container">
                {issues.map((issue, idx) => (
                  <span className="tag-badge" key={idx}>
                    {issue}
                    <button
                      type="button"
                      className="tag-remove-btn"
                      onClick={() => handleRemoveIssue(idx)}
                      title="Remove issue"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Photographic Evidence Section with Multi-Image Upload & Captions */}
          <div className="form-group">
            <div className="evidence-section-header">
              <label style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Camera size={15} color="#2563eb" />
                Photographic Evidence & Captions
              </label>
              <span className="evidence-count-badge">
                <ImageIcon size={13} />
                {evidence.length} photo{evidence.length === 1 ? '' : 's'} attached
              </span>
            </div>
            <p className="form-hint" style={{ marginTop: 2, marginBottom: 10 }}>
              Upload photos of observed infractions or compliance evidence. Each photo can have its own descriptive caption.
            </p>

            {/* Hidden native multi-file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileInputChange}
            />

            {/* Drag & Drop zone */}
            <div
              className={`evidence-dropzone ${isDragging ? 'dragging' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="evidence-dropzone-icon">
                <Upload size={22} />
              </div>
              <div className="evidence-dropzone-title">
                Click to upload or drag & drop inspection photos
              </div>
              <div className="evidence-dropzone-desc">
                Supports multiple JPG, PNG, WEBP files (converted to base64 for backend submission)
              </div>
            </div>

            {/* Evidence Cards Grid */}
            {evidence.length > 0 && (
              <div className="evidence-grid">
                {evidence.map((item) => (
                  <div className="evidence-card" key={item.id}>
                    <div className="evidence-img-container">
                      <img
                        src={item.image_data}
                        alt={item.caption || 'Evidence preview'}
                        className="evidence-img-preview"
                      />
                      <button
                        type="button"
                        className="evidence-remove-btn"
                        onClick={() => handleRemoveEvidence(item.id)}
                        title="Remove photo"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="evidence-card-body">
                      <label className="evidence-caption-label" htmlFor={`caption-${item.id}`}>
                        <FileText size={12} />
                        Caption
                      </label>
                      <input
                        id={`caption-${item.id}`}
                        type="text"
                        className="evidence-caption-input"
                        placeholder="e.g. Slippery floor near the fryers"
                        value={item.caption}
                        onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions-bar">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => {
                setObservations('');
                setEvidence([]);
                setIssues([]);
                setAiRefinedNotice(false);
              }}
            >
              Reset Form
            </button>

            {/* Requirement: Final Submit Button */}
            <button
              type="submit"
              className="btn-submit-report"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  Submitting Report...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Submit Final Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ActiveInspection;
