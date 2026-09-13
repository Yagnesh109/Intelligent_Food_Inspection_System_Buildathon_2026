import React, { useState, useEffect, useCallback } from 'react';
import { 
  FileText, 
  Search, 
  Calendar, 
  MapPin, 
  AlertCircle, 
  Loader2, 
  CheckCircle2, 
  X 
} from 'lucide-react';
import { getPastInspections } from '../../services/inspectorApi';
import { useAuth } from '../../context/AuthContext';
import '../../styles/inspector.css';

function PastInspections() {
  const { user } = useAuth();
  const inspectorId = user?.user_id || 'INS-409';
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInspection, setSelectedInspection] = useState(null);

  const fetchInspections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPastInspections(inspectorId);
      setInspections(data.inspections || []);
    } catch (err) {
      console.error('Failed to fetch past inspections:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load past inspection records.');
    } finally {
      setLoading(false);
    }
  }, [inspectorId]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections]);

  const filteredInspections = inspections.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.restaurant?.toLowerCase().includes(term) ||
      item.report_id?.toLowerCase().includes(term) ||
      item.task_id?.toLowerCase().includes(term) ||
      item.location?.toLowerCase().includes(term) ||
      item.observations?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="inspector-page">
      {/* Page Header */}
      <div className="inspector-page-header">
        <div>
          <h1>Past Inspections History</h1>
          <p>Complete historical archive of submitted inspection reports and AI-refined safety evaluations.</p>
        </div>
        <div className="inspector-badge-pill">
          Inspector ID: <strong>{inspectorId}</strong>
        </div>
      </div>

      {/* Toolbar */}
      <div className="inspector-toolbar">
        <div className="toolbar-search" style={{ minWidth: 320 }}>
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by restaurant, report ID, task ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ color: '#64748b', fontSize: 13 }}>
          Showing <strong>{filteredInspections.length}</strong> of {inspections.length} completed reports
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button className="btn-retry" onClick={fetchInspections}>
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-box">
          <Loader2 size={32} className="spinner" color="#3b82f6" />
          <span>Loading historical inspection records...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredInspections.length === 0 && (
        <div className="empty-state-box">
          <FileText size={40} className="empty-state-icon" />
          <h3>No past inspections found</h3>
          <p>
            {searchTerm 
              ? `No records matching "${searchTerm}". Try another search term.`
              : "No historical inspections have been recorded for this inspector yet."}
          </p>
        </div>
      )}

      {/* Inspections Table */}
      {!loading && !error && filteredInspections.length > 0 && (
        <div className="past-inspections-table-card">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Task ID</th>
                  <th>Restaurant & Location</th>
                  <th>Date Completed</th>
                  <th>Final Observations</th>
                  <th>AI Flagged Issues</th>
                  <th>Evidence</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((item) => (
                  <tr key={item.report_id}>
                    <td>
                      <span className="task-id-badge" style={{ background: '#eef2ff', color: '#4338ca' }}>
                        {item.report_id}
                      </span>
                    </td>
                    <td>
                      <span className="task-id-badge">
                        {item.task_id}
                      </span>
                    </td>
                    <td>
                      <strong style={{ display: 'block', color: '#0f172a', fontSize: 14 }}>
                        {item.restaurant}
                      </strong>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#64748b', fontSize: 12, marginTop: 3 }}>
                        <MapPin size={12} />
                        {item.location}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#475569', fontSize: 12 }}>
                        <Calendar size={13} color="#94a3b8" />
                        {item.date_completed}
                      </span>
                    </td>
                    <td>
                      <div 
                        className="observation-text"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedInspection(item)}
                        title="Click to view full observation"
                      >
                        {item.observations?.length > 120 
                          ? `${item.observations.slice(0, 120)}...` 
                          : item.observations}
                      </div>
                    </td>
                    <td>
                      <div className="flagged-issues-pills">
                        {item.ai_flagged_issues && item.ai_flagged_issues.length > 0 ? (
                          item.ai_flagged_issues.map((issue, idx) => (
                            <span className="issue-pill" key={idx}>
                              {issue}
                            </span>
                          ))
                        ) : (
                          <span className="no-issues-pill">
                            <CheckCircle2 size={11} style={{ display: 'inline', marginRight: 3 }} />
                            None Flagged
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {(() => {
                        const evidenceList = item.evidence || 
                          (item.image_url ? [{ image_data: item.image_url, caption: 'Inspection photo' }] : []);
                        
                        return evidenceList.length > 0 ? (
                          <div 
                            className="evidence-thumbs-row" 
                            onClick={() => setSelectedInspection(item)}
                            title="Click to view evidence gallery with captions"
                          >
                            {evidenceList.slice(0, 2).map((ev, i) => (
                              <img 
                                key={i}
                                src={ev.image_data} 
                                alt={ev.caption || 'Audit evidence'} 
                                className="evidence-thumb-mini" 
                                title={ev.caption}
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            ))}
                            {evidenceList.length > 2 && (
                              <span className="evidence-thumb-badge">
                                +{evidenceList.length - 2}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: 12 }}>No photos</span>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Full Report Details Modal */}
      {selectedInspection && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setSelectedInspection(null)}
        >
          <div 
            style={{
              background: '#ffffff',
              borderRadius: 14,
              maxWidth: 600,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <span className="task-id-badge" style={{ background: '#eef2ff', color: '#4338ca', marginRight: 8 }}>
                  {selectedInspection.report_id}
                </span>
                <span className="task-id-badge">
                  {selectedInspection.task_id}
                </span>
                <h2 style={{ margin: '8px 0 2px', fontSize: 20, color: '#0f172a' }}>
                  {selectedInspection.restaurant}
                </h2>
                <span style={{ color: '#64748b', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} /> {selectedInspection.location}
                </span>
              </div>
              <button 
                onClick={() => setSelectedInspection(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ margin: '14px 0', padding: '10px 14px', background: '#f8fafc', borderRadius: 8, fontSize: 12, color: '#475569' }}>
              <strong>Date Completed:</strong> {selectedInspection.date_completed}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#334155', marginBottom: 6 }}>
                Observations & Findings:
              </label>
              <div style={{ 
                whiteSpace: 'pre-wrap', 
                background: '#f8fafc', 
                border: '1px solid #e2e8f0', 
                borderRadius: 8, 
                padding: 14, 
                fontSize: 13, 
                lineHeight: 1.6, 
                color: '#1e293b' 
              }}>
                {selectedInspection.observations}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#334155', marginBottom: 6 }}>
                AI Flagged Safety Issues:
              </label>
              <div className="flagged-issues-pills">
                {selectedInspection.ai_flagged_issues && selectedInspection.ai_flagged_issues.length > 0 ? (
                  selectedInspection.ai_flagged_issues.map((issue, idx) => (
                    <span className="issue-pill" key={idx} style={{ padding: '4px 8px', fontSize: 12 }}>
                      {issue}
                    </span>
                  ))
                ) : (
                  <span className="no-issues-pill">None Flagged</span>
                )}
              </div>
            </div>

            {(() => {
              const selectedEvidence = selectedInspection.evidence || 
                (selectedInspection.image_url ? [{ image_data: selectedInspection.image_url, caption: 'Inspection photo' }] : []);

              return selectedEvidence.length > 0 ? (
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#334155', marginBottom: 6 }}>
                    Photographic Evidence & Captions ({selectedEvidence.length}):
                  </label>
                  <div className="evidence-gallery-grid">
                    {selectedEvidence.map((ev, idx) => (
                      <div className="evidence-gallery-item" key={idx}>
                        <img 
                          src={ev.image_data} 
                          alt={ev.caption || 'Evidence photo'} 
                          className="evidence-gallery-img"
                          onClick={() => window.open(ev.image_data, '_blank')}
                          title="Click to view full size"
                        />
                        <div className="evidence-gallery-caption">
                          {ev.caption ? (
                            <span>{ev.caption}</span>
                          ) : (
                            <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No caption provided</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}

          </div>
        </div>
      )}
    </div>
  );
}

export default PastInspections;
