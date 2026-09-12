import WorkflowPage from "../../components/WorkflowPage"

function MyInspections() { return <WorkflowPage title="My Inspections" description="Conduct assigned visits, complete checklists, and submit field findings." actionLabel="Create inspection" actionTo="/inspections/new" items={[{ title: "INS-001 · Spice Garden", description: "Complete safety checklist and upload evidence.", status: "Scheduled" }, { title: "INS-003 · Green Bites", description: "Follow-up work is overdue.", status: "Overdue" }]} /> }
export default MyInspections
