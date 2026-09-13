import api, { DEFAULT_INSPECTOR_ID } from './api';

/**
 * Inspector Module API Service
 * Interacts with FastAPI backend endpoints under /api/inspector
 */

/**
 * Fetch assigned tasks for the inspector.
 * GET /api/inspector/assigned-tasks?inspector_id={id}&status={status}
 * 
 * @param {string} [inspectorId=DEFAULT_INSPECTOR_ID]
 * @param {string|null} [status=null] - Optional status filter: 'Pending', 'In Progress', 'Completed'
 * @returns {Promise<{ status: string, count: number, tasks: Array }>}
 */
export async function getAssignedTasks(inspectorId = DEFAULT_INSPECTOR_ID, status = null) {
  const params = { inspector_id: inspectorId };
  if (status && status !== 'All') {
    params.status = status;
  }
  const response = await api.get('/api/inspector/assigned-tasks', { params });
  return response.data;
}

export async function getAssignedInspections(inspectorId = DEFAULT_INSPECTOR_ID) {
  const response = await api.get('/api/inspections', { params: { inspector_id: inspectorId } });
  return response.data;
}

/**
 * Fetch past inspections history for the inspector.
 * GET /api/inspector/past-inspections?inspector_id={id}
 * 
 * @param {string} [inspectorId=DEFAULT_INSPECTOR_ID]
 * @returns {Promise<{ status: string, count: number, inspections: Array }>}
 */
export async function getPastInspections(inspectorId = DEFAULT_INSPECTOR_ID) {
  const response = await api.get('/api/inspector/past-inspections', {
    params: { inspector_id: inspectorId },
  });
  return response.data;
}

/**
 * Fetch inspector profile details.
 * GET /api/inspector/profile?inspector_id={id}
 * 
 * @param {string} [inspectorId=DEFAULT_INSPECTOR_ID]
 * @returns {Promise<{
 *   inspector_id: string,
 *   name: string,
 *   email: string,
 *   phone: string,
 *   assigned_region: string,
 *   total_inspections_completed: number,
 *   current_status: string
 * }>}
 */
export async function getInspectorProfile(inspectorId = DEFAULT_INSPECTOR_ID) {
  const response = await api.get('/api/inspector/profile', {
    params: { inspector_id: inspectorId },
  });
  return response.data;
}

/**
 * Refine notes/observations text using AI Assistant before final submission.
 * POST /api/inspector/refine-text
 * 
 * @param {string} rawText
 * @returns {Promise<{ status: string, refined_text: string }>}
 */
export async function refineText(rawText) {
  const response = await api.post('/api/inspector/refine-text', {
    raw_text: rawText,
  });
  return response.data;
}

/**
 * Submit the final inspection report.
 * POST /api/inspector/submit-report?inspector_id={id}
 * 
 * @param {{
 *   task_id: string,
 *   final_observations: string,
 *   ai_flagged_issues?: string[],
 *   evidence?: Array<{ image_data: string, caption: string }>
 * }} reportData
 * @param {string} [inspectorId=DEFAULT_INSPECTOR_ID]
 * @returns {Promise<{ status: string, message: string }>}
 */
export async function submitReport(reportData, inspectorId = DEFAULT_INSPECTOR_ID) {
  const payload = {
    task_id: reportData.task_id,
    final_observations: reportData.final_observations,
    ai_flagged_issues: reportData.ai_flagged_issues || [],
    evidence: reportData.evidence || [],
  };

  const response = await api.post('/api/inspector/submit-report', payload, {
    params: { inspector_id: inspectorId },
  });
  return response.data;
}

