import React, { useState, useEffect, useCallback } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Award, 
  ShieldCheck, 
  Activity, 
  Loader2, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { getInspectorProfile } from '../../services/inspectorApi';
import '../../styles/inspector.css';

function InspectorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getInspectorProfile('INS-409');
      setProfile(data);
    } catch (err) {
      console.error('Failed to fetch inspector profile:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load inspector profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <div className="inspector-page">
      {/* Page Header */}
      <div className="inspector-page-header">
        <div>
          <h1>Inspector Profile</h1>
          <p>Official food safety enforcement credential and operational activity summary.</p>
        </div>
        <div className="inspector-badge-pill">
          Food Safety Authority
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button className="btn-retry" onClick={fetchProfile}>
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-box">
          <Loader2 size={32} className="spinner" color="#3b82f6" />
          <span>Loading inspector credentials...</span>
        </div>
      )}

      {/* Profile Content */}
      {!loading && !error && profile && (
        <div className="profile-container">
          {/* Identity Card */}
          <div className="profile-card">
            <div className="profile-avatar-wrapper">
              <User size={46} />
            </div>

            <h2 className="profile-name">{profile.name}</h2>
            <div className="profile-id-badge">
              ID: {profile.inspector_id}
            </div>

            <div>
              <span className="profile-duty-status">
                <span className="status-dot"></span>
                {profile.current_status}
              </span>
            </div>

            <div style={{ marginTop: 24, padding: '14px', background: '#f8fafc', borderRadius: 10, textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#059669', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                <ShieldCheck size={16} />
                Verified Inspector
              </div>
              <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>
                Authorized official for food hygiene compliance, safety inspection, and regulatory audits.
              </p>
            </div>
          </div>

          {/* Details & Information Card */}
          <div className="profile-details-card">
            <h3 className="profile-section-title">Official Details & Contact Information</h3>

            <div className="profile-info-grid">
              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <Mail size={20} />
                </div>
                <div>
                  <div className="profile-info-label">Official Email</div>
                  <div className="profile-info-value">{profile.email}</div>
                </div>
              </div>

              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <Phone size={20} />
                </div>
                <div>
                  <div className="profile-info-label">Phone Number</div>
                  <div className="profile-info-value">{profile.phone}</div>
                </div>
              </div>

              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <div className="profile-info-label">Assigned Region</div>
                  <div className="profile-info-value">{profile.assigned_region}</div>
                </div>
              </div>

              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <Award size={20} color="#059669" />
                </div>
                <div>
                  <div className="profile-info-label">Inspections Completed</div>
                  <div className="profile-info-value" style={{ color: '#059669', fontSize: 18 }}>
                    {profile.total_inspections_completed} audits
                  </div>
                </div>
              </div>

              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <Activity size={20} color="#2563eb" />
                </div>
                <div>
                  <div className="profile-info-label">Duty Status</div>
                  <div className="profile-info-value">{profile.current_status}</div>
                </div>
              </div>

              <div className="profile-info-item">
                <div className="profile-info-icon">
                  <CheckCircle2 size={20} color="#6366f1" />
                </div>
                <div>
                  <div className="profile-info-label">Regulatory Authority</div>
                  <div className="profile-info-value">Food Safety Standards Authority</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InspectorProfile;
