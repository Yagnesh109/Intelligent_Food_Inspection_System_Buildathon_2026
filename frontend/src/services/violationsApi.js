export async function getViolations() {
  const response = await fetch("/data/violations.json")
  if (!response.ok) throw new Error("Unable to load violations.")
  return response.json()
}

export async function getViolation(id) {
  const violations = await getViolations()
  return violations.find((violation) => violation.id === id) || null
}
