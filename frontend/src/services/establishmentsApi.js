import api from "./api"

function normalizeRestaurant(item) {
  return {
    ...item,
    id: String(item["Restaurant ID"] ?? item.id),
    name: item["Restaurant Name"] ?? item.name,
    location: item.Address || item.address || item.City || item.city,
    category: item.category,
    complaints: item.complaints ?? 0,
    riskLevel: item.riskLevel || "Low",
    lastInspection: item.lastInspection || "Not inspected",
    violations: item.violations ?? 0,
    compliance: item.compliance ?? 100,
    pendingInspections: item.pendingInspections ?? 0,
    riskScore: item.riskScore ?? 0,
    reinspectionStatus: item.reinspectionStatus || "Not scheduled",
    riskReason: item.riskReason || "No risk assessment has been recorded yet.",
    inspections: item.inspections || [],
    violationDetails: item.violationDetails || [],
    correctiveActions: item.correctiveActions || [],
    complianceHistory: item.complianceHistory || [item.compliance ?? 100],
    photos: item.photos || [],
  }
}

export async function getEstablishments(category, page = 1, pageSize = 20, search = "") {
  const params = { category, page, limit: pageSize }
  if (search.trim()) params.search = search.trim()
  const response = await api.get("/api/restaurants", { params })
  const result = response.data
  return { ...result, records: result.records.map(normalizeRestaurant) }
}

export async function getEstablishment(category, id) {
  const response = await api.get(`/api/restaurants/${encodeURIComponent(id)}`)
  const result = response.data
  return result["Restaurant ID"] ? normalizeRestaurant(result) : null
}
