export const establishmentCategories = [
  { title: "Restaurants", slug: "restaurants" },
  { title: "Hotels", slug: "hotels" },
  { title: "Bakeries", slug: "bakeries" },
  { title: "Cafés", slug: "cafes" },
  { title: "School/college cafeterias", slug: "school-college-cafeterias" },
  { title: "Hospital kitchens", slug: "hospital-kitchens" },
  { title: "Food trucks", slug: "food-trucks" },
]

export function getCategoryTitle(slug) {
  return establishmentCategories.find((category) => category.slug === slug)?.title || slug
}
