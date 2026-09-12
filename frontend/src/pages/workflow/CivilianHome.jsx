import { Link } from "react-router-dom"

const restaurants = [{ id: "spice-garden", name: "Spice Garden" }, { id: "food-hub", name: "Food Hub" }, { id: "green-bites", name: "Green Bites" }]

function CivilianHome() { return <section className="civilian-home"><div className="page-header workflow-page-header"><div><p className="details-eyebrow">Public food-safety portal</p><h1>Find safer places to eat</h1><p>Discover nearby restaurants and report a food-safety concern.</p></div><Link className="primary-action" to="/raise-complaint">Raise a complaint</Link></div><div className="civilian-restaurant-grid">{restaurants.map((restaurant) => <Link className="establishment-card" to={`/restaurant-details/${restaurant.id}`} key={restaurant.id}><h2>{restaurant.name}</h2><p>View safety profile and compliance status</p></Link>)}</div></section> }
export default CivilianHome
