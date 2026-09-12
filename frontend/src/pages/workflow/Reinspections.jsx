import WorkflowPage from "../../components/WorkflowPage"

function Reinspections() { return <WorkflowPage title="Re-inspections" description="Verify corrective actions and update compliance outcomes." items={[{ title: "Spice Garden", description: "Verify cold storage correction on 18 Sep 2026.", status: "Scheduled" }, { title: "Food Hub", description: "Cleaning proof reviewed and compliance confirmed.", status: "Completed" }]} /> }
export default Reinspections
