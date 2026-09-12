export async function getUsers() {
  const response = await fetch("/data/users.json")
  if (!response.ok) throw new Error("Unable to load users.")
  return response.json()
}

export async function getUser(id) {
  const users = await getUsers()
  return users.find((user) => user.id === id) || null
}
