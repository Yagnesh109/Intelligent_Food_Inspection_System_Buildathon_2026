import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, CircleAlert, MapPin, MessageSquarePlus, Search, ShieldCheck, Star } from "lucide-react"
import api from "../../services/api"
import { useAuth } from "../../context/AuthContext"

function CivilianHome() {
	const { user } = useAuth()
	const [restaurants, setRestaurants] = useState([])
	const [userComplaints, setUserComplaints] = useState([])
	const [search, setSearch] = useState("")

	useEffect(() => {
		fetch("/data/restaurants.json").then((response) => response.json()).then(setRestaurants)
		if (user?.user_id) {
			api.get("/api/complaints", { params: { user_id: user.user_id } })
				.then((res) => setUserComplaints(res.data))
				.catch(() => setUserComplaints([]))
		}
	}, [user?.user_id])

	const visibleRestaurants = useMemo(() => restaurants.filter((restaurant) => `${restaurant.name} ${restaurant.location}`.toLowerCase().includes(search.toLowerCase())), [restaurants, search])
	const averageCompliance = restaurants.length ? Math.round(restaurants.reduce((total, restaurant) => total + restaurant.compliance, 0) / restaurants.length) : 0

	return <section className="civilian-home">
		<div className="civilian-welcome">
			<div>
				<p className="details-eyebrow">Public food-safety portal</p>
				<h1>Make a confident choice.</h1>
				<p>Check inspection signals, explore local establishments, and help keep your community safe.</p>
			</div>
			<Link className="primary-action" to="/raise-complaint"><MessageSquarePlus size={17} /> Raise a complaint</Link>
		</div>

		<div className="civilian-search-row">
			<label className="civilian-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by restaurant or city" aria-label="Search restaurants" /></label>
		</div>

		<div className="civilian-stat-grid">
			<article className="civilian-stat"><div className="civilian-stat-icon civilian-stat-icon--orange"><MapPin size={18} /></div><span>Places listed</span><strong>{restaurants.length}</strong><small>Verified profiles</small></article>
			<article className="civilian-stat"><div className="civilian-stat-icon civilian-stat-icon--green"><ShieldCheck size={18} /></div><span>Average compliance</span><strong>{averageCompliance}%</strong><small>Across listed establishments</small></article>
			<article className="civilian-stat"><div className="civilian-stat-icon civilian-stat-icon--blue"><Star size={18} /></div><span>Your reports</span><strong>{userComplaints.length}</strong><small><Link to="/my-complaints" style={{ color: "inherit", textDecoration: "underline" }}>View complaint history</Link></small></article>
		</div>

		<div className="civilian-dashboard-grid">
			<article className="dashboard-panel civilian-places-panel"><div className="dashboard-panel-header"><div><h2>Explore establishments</h2><p>Recent inspection profiles from your region</p></div></div><div className="civilian-place-list">{visibleRestaurants.map((restaurant) => <Link className="civilian-place" to={`/restaurant-details/${restaurant.id}`} key={restaurant.id}><div className="civilian-place-mark"><ShieldCheck size={18} /></div><div className="civilian-place-copy"><strong>{restaurant.name}</strong><span><MapPin size={12} /> {restaurant.location}</span></div><div className="civilian-place-score"><b>{restaurant.compliance}%</b><small>compliance</small></div><ArrowUpRight className="civilian-place-arrow" size={16} /></Link>)}{visibleRestaurants.length === 0 && <p className="civilian-empty">No establishments match that search.</p>}</div></article>
			<aside className="dashboard-panel civilian-help-panel"><div className="civilian-help-art"><CircleAlert size={25} /></div><p className="details-eyebrow">See something unsafe?</p><h2>Your report can help.</h2><p>Share a concern with the inspection team. Add the location, a clear description, and any supporting evidence.</p><Link className="secondary-action" to="/raise-complaint">Start a report <ArrowUpRight size={15} /></Link><div className="civilian-recent-report"><span className="civilian-report-dot" /><div><strong>Recent report</strong><small>Spice Garden · Under review</small></div></div></aside>
		</div>
	</section>
}

export default CivilianHome
