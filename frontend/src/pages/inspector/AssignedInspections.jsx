import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  ArrowRight, 
  MapPin, 
  Target, 
  Layers, 
  RefreshCw,
  Loader2
} from 'lucide-react';
import { getAssignedTasks } from '../../services/inspectorApi';
import { getAssignedInspections } from '../../services/inspectorApi';
import { useAuth } from '../../context/AuthContext';
import '../../styles/inspector.css';

const STATUS_OPTIONS = ['All', 'Scheduled', 'Pending', 'In Progress', 'Completed'];

function AssignedInspections() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async (status) => {
    setLoading(true);
    setError(null);
    try {
      const inspectorId = user?.user_id || 'INS-409';
      const [taskData, inspectionData] = await Promise.all([
        getAssignedTasks(inspectorId, status === 'Scheduled' ? null : status),
        getAssignedInspections(inspectorId),
      ]);
      const scheduledTasks = (inspectionData || []).map((inspection) => ({
        task_id: inspection.inspection_id,
        restaurant: inspection.restaurant_data?.["Restaurant Name"] || inspection.restaurant,
        location: inspection.restaurant_data?.Address || inspection.location,
        zone: inspection.restaurant_data?.category || inspection.zone || "General",
        objective: inspection.checklist?.join(", ") || inspection.objective || "Complete inspection checklist",
        checklist: inspection.checklist || [],
        status: inspection.status,
        assigned_date: inspection.scheduled_date,
        inspector_id: inspectorId,
      }));
      const filteredScheduled = status && status !== 'All' ? scheduledTasks.filter((item) => item.status === status) : scheduledTasks;
      const combined = [...(taskData.tasks || []), ...filteredScheduled];

      // Defensive deduplication by task_id / id to ensure the UI handles legacy duplicates gracefully
      const seenTaskIds = new Set();
      const deduplicatedTasks = combined.filter((item) => {
        const key = item.task_id || item.id;
        if (!key || seenTaskIds.has(key)) {
          return false;
        }
        seenTaskIds.add(key);
        return true;
      });

      setTasks(deduplicatedTasks);
    } catch (err) {
      console.error('Failed to fetch assigned tasks:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load assigned tasks.');
    } finally {
      setLoading(false);
    }
  }, [user?.user_id]);

  useEffect(() => {
    fetchTasks(statusFilter);
  }, [statusFilter, fetchTasks]);

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
  };

  // Update task in-place after report submission using .map() instead of pushing duplicates
  const handleInspectionCompleted = (completedTask) => {
    const targetId = completedTask.task_id || completedTask.id;
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        (t.task_id || t.id) === targetId
          ? { ...t, ...completedTask, status: 'Completed' }
          : t
      )
    );
  };

  const handleStartInspection = (task) => {
    navigate(`/active?taskId=${encodeURIComponent(task.task_id)}`);
  };

  // Filter tasks client-side by search term
  const filteredTasks = tasks.filter((task) => {
    const term = searchTerm.toLowerCase();
    return (
      task.restaurant?.toLowerCase().includes(term) ||
      task.task_id?.toLowerCase().includes(term) ||
      task.location?.toLowerCase().includes(term) ||
      task.zone?.toLowerCase().includes(term) ||
      task.objective?.toLowerCase().includes(term)
    );
  });

  // Calculate metrics
  const totalCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;

  const renderStatusBadge = (status) => {
    const normalized = (status || '').toLowerCase().replace(/\s+/g, '-');
    return (
      <span className={`status-badge status-badge--${normalized}`}>
        <span className="status-dot"></span>
        {status}
      </span>
    );
  };

  return (
    <div className="inspector-page">
      {/* Page Header */}
      <div className="inspector-page-header">
        <div>
          <h1>Assigned Inspections</h1>
          <p>Review your assigned inspection audits and initiate on-site safety assessments.</p>
        </div>
        <div className="inspector-badge-pill">
          Inspector ID: <strong>{user?.user_id || 'INS-409'}</strong>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="inspector-stats-grid">
        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">Total Assigned</span>
            <div className="stat-icon-wrapper stat-icon--blue">
              <ClipboardList size={18} />
            </div>
          </div>
          <div className="stat-card-item-value">{totalCount}</div>
        </div>

        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">Pending</span>
            <div className="stat-icon-wrapper stat-icon--amber">
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-item-value">{pendingCount}</div>
        </div>

        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">In Progress</span>
            <div className="stat-icon-wrapper stat-icon--indigo">
              <RefreshCw size={18} />
            </div>
          </div>
          <div className="stat-card-item-value">{inProgressCount}</div>
        </div>

        <div className="stat-card-item">
          <div className="stat-card-item-top">
            <span className="stat-card-item-title">Completed</span>
            <div className="stat-icon-wrapper stat-icon--emerald">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="stat-card-item-value">{completedCount}</div>
        </div>
      </div>

      {/* Toolbar & Filter Bar */}
      <div className="inspector-toolbar">
        <div className="toolbar-filter-group">
          <span className="toolbar-label">Status Filter:</span>
          <select 
            className="toolbar-select" 
            value={statusFilter} 
            onChange={handleStatusChange}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-search">
          <Search size={16} color="#94a3b8" />
          <input 
            type="text"
            placeholder="Search by restaurant, ID, zone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <div className="error-banner-content">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button className="btn-retry" onClick={() => fetchTasks(statusFilter)}>
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-box">
          <Loader2 size={32} className="spinner" color="#3b82f6" />
          <span>Fetching assigned inspection tasks...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredTasks.length === 0 && (
        <div className="empty-state-box">
          <ClipboardList size={40} className="empty-state-icon" />
          <h3>No assigned tasks found</h3>
          <p>There are currently no inspection tasks matching "{statusFilter}".</p>
        </div>
      )}

      {/* Tasks Grid */}
      {!loading && !error && filteredTasks.length > 0 && (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <div className="task-card" key={task.task_id}>
              <div>
                <div className="task-card-header">
                  <span className="task-id-badge">{task.task_id}</span>
                  {renderStatusBadge(task.status)}
                </div>

                <h3 className="task-restaurant">{task.restaurant}</h3>
                <div className="task-location">
                  <MapPin size={14} />
                  <span>{task.location}</span>
                </div>

                <div className="task-details-box">
                  <div className="task-detail-row">
                    <span className="task-detail-key">
                      <Layers size={12} style={{ display: 'inline', marginRight: 4 }} />
                      Zone
                    </span>
                    <span className="task-detail-value">{task.zone}</span>
                  </div>
                  <div className="task-detail-row">
                    <span className="task-detail-key">
                      <Target size={12} style={{ display: 'inline', marginRight: 4 }} />
                      Objective
                    </span>
                    <span className="task-detail-value">{task.objective}</span>
                  </div>
                </div>
              </div>

              <div className="task-card-footer">
                <span className="task-date">Assigned: {task.assigned_date}</span>
                {task.status !== 'Completed' ? (
                  <button 
                    className="btn-inspect" 
                    onClick={() => handleStartInspection(task)}
                  >
                    Inspect Now
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button 
                    className="btn-inspect" 
                    style={{ background: '#059669' }}
                    onClick={() => navigate('/past')}
                  >
                    View Report
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AssignedInspections;
