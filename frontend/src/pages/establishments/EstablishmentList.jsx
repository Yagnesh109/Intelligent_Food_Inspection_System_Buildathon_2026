import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Search } from "lucide-react"
import Loading from "../../components/Loading"
import { getCategoryTitle } from "../../data/establishmentCategories"
import { getEstablishments } from "../../services/establishmentsApi"

function EstablishmentList() {
  const { category } = useParams()
  const [establishments, setEstablishments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")

    getEstablishments(category, page, 20, search)
      .then((data) => { if (active) { setEstablishments(data.records); setTotal(data.total) } })
      .catch(() => active && setError("Establishments could not be loaded."))
      .finally(() => active && setLoading(false))

    return () => { active = false }
  }, [category, page, search])

  const pageCount = Math.max(1, Math.ceil(total / 20))
  const highRisk = establishments.filter((item) => item.riskLevel === "High").length
  const pending = establishments.filter((item) => item.pendingInspections > 0).length
  const nonCompliant = establishments.filter((item) => item.compliance < 75).length

  return (
    <section className="establishment-list-page">
      <div className="establishment-top-nav">
        <Link className="back-link" to="/establishments"><ArrowLeft size={16} /> All categories</Link>
      </div>
      <div className="page-header">
        <div>
          <h1>{getCategoryTitle(category)}</h1>
          <p>Select an establishment to open its complete safety profile.</p>
        </div>
      </div>

      <label className="establishment-table-search"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder={`Search ${getCategoryTitle(category).toLowerCase()} by name`} aria-label="Search establishments by name" /></label>

      {loading && <Loading />}
      {error && <p role="alert" className="data-error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="establishment-summary-grid">
            <div className="summary-card"><span>Total {getCategoryTitle(category)}</span><strong>{total}</strong></div>
            <div className="summary-card"><span>High Risk</span><strong>{highRisk}</strong></div>
            <div className="summary-card"><span>Pending Inspections</span><strong>{pending}</strong></div>
            <div className="summary-card"><span>Non-Compliant</span><strong>{nonCompliant}</strong></div>
          </div>

          <div className="establishment-table-card">
            <div className="card-header">
              <div><h2>{getCategoryTitle(category)} list</h2><p>Current safety and compliance status</p></div>
            </div>
            <div className="table-container">
              <table>
                <thead><tr><th>Name</th><th>Establishment ID</th><th>Location</th><th>Last inspection</th><th>Complaints</th></tr></thead>
                <tbody>
                  {establishments.map((establishment) => (
                    <tr key={establishment.id}>
                      <td><Link className="establishment-name" to={`/establishments/${category}/${establishment.id}`}>{establishment.name}</Link></td>
                      <td>{establishment.id}</td>
                      <td>{establishment.location}</td>
                      <td>{establishment.lastInspection}</td>
                      <td>{establishment.complaints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="establishment-pagination"><button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button></div>
        </>
      )}
    </section>
  )
}

export default EstablishmentList
