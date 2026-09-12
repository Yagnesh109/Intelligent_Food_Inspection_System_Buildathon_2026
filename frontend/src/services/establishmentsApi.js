async function fetchCategoryData(category) {
  const response = await fetch(`/data/${category}.json`)

  if (!response.ok) {
    throw new Error("Unable to load establishment data.")
  }

  return response.json()
}

export async function getEstablishments(category) {
  return fetchCategoryData(category)
}

export async function getEstablishment(category, id) {
  const establishments = await fetchCategoryData(category)
  return establishments.find((establishment) => establishment.id === id) || null
}
