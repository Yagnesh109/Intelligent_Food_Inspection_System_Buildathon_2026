import WorkflowPage from "../../components/WorkflowPage"

function AssignInspector() { return <WorkflowPage title="Assign Inspector" description="Assign field officers to accepted inspection requests." items={[{ title: "Spice Garden", description: "High-risk request · Suggested inspector: Amit", status: "Pending" }, { title: "Food Hub", description: "Follow-up inspection · Assigned to Priya", status: "Completed" }]} /> }
export default AssignInspector
