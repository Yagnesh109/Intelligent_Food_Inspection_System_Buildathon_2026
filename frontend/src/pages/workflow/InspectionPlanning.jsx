import WorkflowPage from "../../components/WorkflowPage"

function InspectionPlanning() { return <WorkflowPage title="Inspection Planning" description="Schedule routine, follow-up, and complaint-based inspections." actionLabel="New inspection" actionTo="/inspections/new" items={[{ title: "INS-001 · Spice Garden", description: "Routine inspection · High priority · 12 Sep 2026", status: "Scheduled" }, { title: "INS-003 · Green Bites", description: "Follow-up inspection · Assigned to Rahul", status: "Overdue" }]} /> }
export default InspectionPlanning
