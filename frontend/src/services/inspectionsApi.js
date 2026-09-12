export async function getInspections() {
  const response = await fetch("/data/inspections.json")
  if (!response.ok) throw new Error("Unable to load inspections.")
  return response.json()
}

export async function getInspection(id) {
  const inspections = await getInspections()
  return inspections.find((inspection) => inspection.id === id) || null
}
