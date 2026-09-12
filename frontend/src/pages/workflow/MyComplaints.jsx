import WorkflowPage from "../../components/WorkflowPage"

function MyComplaints() { return <WorkflowPage title="My Complaints" description="Track complaints submitted through the public portal." items={[{ title: "CMP-001 · Spice Garden", description: "Improper storage report with evidence.", status: "Under Review" }, { title: "CMP-002 · Green Bites", description: "Pest concern accepted as an inspection request.", status: "Accepted" }]} /> }
export default MyComplaints
