import api from "./api"

const roleLabels = {
  admin: "Administrator",
  manager: "Manager",
  inspector: "Inspector",
  civilian: "Civilian",
}

export async function getUsers() {
  try {
    const response = await api.get("/api/auth/users")
    if (Array.isArray(response.data) && response.data.length > 0) {
      return response.data.map((user) => ({
        id: user.user_id || user.id,
        name: user.username,
        email: user.username.includes("@") ? user.username : `${user.username}@nirmalahar.gov.in`,
        role: roleLabels[user.role?.toLowerCase()] || user.role,
        rawRole: user.role,
        status: "Active",
        assignedArea: user.role === "inspector"
          ? "Zone 1 Inspection Taskforce"
          : user.role === "manager"
          ? "State Operations Control"
          : user.role === "admin"
          ? "System Administration"
          : "Public User Portal",
        lastActive: user.created_at
          ? new Date(user.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
          : "Today",
      }))
    }
  } catch (e) {
    console.warn("API users warning:", e)
  }

  // Fallback if API returns empty
  const fallback = await fetch("/data/users.json").then((res) => res.ok ? res.json() : []).catch(() => [])
  return fallback
}

export async function getUser(id) {
  try {
    const response = await api.get(`/api/auth/users/${id}`)
    if (response.data) {
      const user = response.data
      return {
        id: user.user_id || user.id,
        name: user.username,
        email: user.username.includes("@") ? user.username : `${user.username}@nirmalahar.gov.in`,
        role: roleLabels[user.role?.toLowerCase()] || user.role,
        rawRole: user.role,
        status: "Active",
        assignedArea: user.role === "inspector"
          ? "Zone 1 Inspection Taskforce"
          : user.role === "manager"
          ? "State Operations Control"
          : user.role === "admin"
          ? "System Administration"
          : "Public User Portal",
        lastActive: user.created_at
          ? new Date(user.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
          : "Today",
      }
    }
  } catch (e) {
    console.warn("API user details warning:", e)
  }

  const users = await getUsers()
  return users.find((user) => user.id === id) || null
}
