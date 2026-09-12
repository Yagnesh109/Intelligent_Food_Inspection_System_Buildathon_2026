import { LayoutDashboard, Building2, ClipboardCheck, AlertTriangle, ShieldAlert, ScanSearch, BarChart3, MessageSquare, CheckSquare, Users, Settings, Megaphone, CalendarPlus, UserRoundCheck, FileWarning, RefreshCw, MapPin, ClipboardList, ClipboardPenLine } from "lucide-react"

export const roleOptions = [
  { value: "admin", label: "Administrator", displayName: "Admin User" },
  { value: "manager", label: "Manager", displayName: "Manager User" },
  { value: "inspector", label: "Inspector", displayName: "Inspector User" },
  { value: "civilian", label: "Civilian", displayName: "Civilian User" },
]

const common = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Establishments", icon: Building2, path: "/establishments" },
]

export const roleMenuItems = {
  admin: [...common, { label: "Inspections", icon: ClipboardCheck, path: "/inspections" }, { label: "Violations", icon: AlertTriangle, path: "/violations" }, { label: "Risk Analysis", icon: ShieldAlert, path: "/risk-analysis" }, { label: "AI Detection", icon: ScanSearch, path: "/ai-detection" }, { label: "Corrective Actions", icon: CheckSquare, path: "/corrective-actions" }, { label: "Analytics", icon: BarChart3, path: "/analytics" }, { label: "AI Assistant", icon: MessageSquare, path: "/assistant" }],
  manager: [...common, { label: "Complaints", icon: Megaphone, path: "/complaints" }, { label: "Inspection Requests", icon: ClipboardList, path: "/inspection-requests" }, { label: "Inspection Planning", icon: CalendarPlus, path: "/inspection-planning" }, { label: "Assign Inspector", icon: UserRoundCheck, path: "/assign-inspector" }, { label: "Violations", icon: AlertTriangle, path: "/violations" }, { label: "Risk Analysis", icon: ShieldAlert, path: "/risk-analysis" }, { label: "Corrective Actions", icon: CheckSquare, path: "/corrective-actions" }, { label: "Analytics", icon: BarChart3, path: "/analytics" }],
  inspector: [...common, { label: "Complaints", icon: Megaphone, path: "/complaints" }, { label: "My Inspections", icon: ClipboardCheck, path: "/my-inspections" }, { label: "Create Inspection", icon: CalendarPlus, path: "/inspections/new" }, { label: "Conduct Inspection", icon: ClipboardPenLine, path: "/conduct-inspection" }, { label: "AI Detection", icon: ScanSearch, path: "/ai-detection" }, { label: "Record Violations", icon: FileWarning, path: "/violations" }, { label: "Upload Evidence", icon: FileWarning, path: "/upload-evidence" }, { label: "Re-inspections", icon: RefreshCw, path: "/re-inspections" }],
  civilian: [{ label: "Home", icon: LayoutDashboard, path: "/civilian" }, { label: "Nearby Restaurants", icon: MapPin, path: "/nearby-restaurants" }, { label: "Raise Complaint", icon: Megaphone, path: "/raise-complaint" }, { label: "My Complaints", icon: ClipboardList, path: "/my-complaints" }, { label: "Profile", icon: Users, path: "/profile" }],
}

export const systemMenuItems = [
  { label: "Users", icon: Users, path: "/users" },
  { label: "Settings", icon: Settings, path: "/settings" },
]
