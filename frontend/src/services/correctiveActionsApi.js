export async function getCorrectiveActions() {
  const response = await fetch("/data/corrective-actions.json")
  if (!response.ok) throw new Error("Unable to load corrective actions.")
  return response.json()
}

export async function getCorrectiveAction(id) {
  const actions = await getCorrectiveActions()
  return actions.find((action) => action.id === id) || null
}
