import {
	Building2,
	CakeSlice,
	Coffee,
	Hospital,
	School,
	Store,
	Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { establishmentCategories } from "../../data/establishmentCategories";

const establishmentTypes = establishmentCategories.map((category, index) => ({
	...category,
	icon: [Store, Building2, CakeSlice, Coffee, School, Hospital, Truck][index],
}));

function Establishments() {
	return (
		<section className="establishments-page">
			<div className="page-header">
				<div>
					<h1>Establishments</h1>
					<p>Browse food establishments by category.</p>
				</div>
			</div>

			<div className="establishment-grid">
				{establishmentTypes.map(({ title, slug, icon: Icon }) => (
					<Link className="establishment-card" key={slug} to={`/establishments/${slug}`}>
						<div className="establishment-card-icon">
							<Icon size={24} aria-hidden="true" />
						</div>
						<h2>{title}</h2>
						<p>View establishments</p>
					</Link>
				))}
			</div>
		</section>
	);
}

export default Establishments
