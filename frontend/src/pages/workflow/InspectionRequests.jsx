import WorkflowPage from "../../components/WorkflowPage"

function InspectionRequests() { return <WorkflowPage title="Inspection Requests" description="Prioritize accepted complaints and convert them into planned inspections." actionLabel="Create inspection" actionTo="/inspections/new" items={[{ title: "REQ-001 · Spice Garden", description: "Accepted complaint with high-risk history.", status: "Pending" }, { title: "REQ-002 · Green Bites", description: "Pest concern requires assignment.", status: "In Progress" }]} /> }
export default InspectionRequests
