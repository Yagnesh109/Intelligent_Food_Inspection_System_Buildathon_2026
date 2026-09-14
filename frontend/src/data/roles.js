import { LayoutDashboard, Building2, ClipboardCheck, BarChart3, CheckSquare, Users, Settings, Megaphone, CalendarPlus, UserRoundCheck, FileWarning, ShieldAlert, RefreshCw, ClipboardList, ClipboardPenLine, Bot, Flame, Sparkles, AlertTriangle } from "lucide-react"

export const roleOptions = [
  { value: "admin", label: "Administrator", displayName: "Admin User" },
  { value: "manager", label: "Manager", displayName: "Manager User" },
  { value: "inspector", label: "Inspector", displayName: "Inspector User" },
  { value: "civilian", label: "Civilian", displayName: "Civilian User" },
]

export const roleMenuItems = {
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
    { label: "AI RAG Assistant", icon: Bot, path: "/admin/ai-assistant" },
    { label: "Establishments", icon: Building2, path: "/establishments" },
    { label: "Running Inspections", icon: ClipboardCheck, path: "/running-inspections" },
    { label: "Violations", icon: FileWarning, path: "/violations" },
    { label: "Risk Analysis", icon: ShieldAlert, path: "/risk-analysis" },
    { label: "Corrective Actions", icon: CheckSquare, path: "/corrective-actions" },
    { label: "Analytics", icon: BarChart3, path: "/analytics" },
  ],
  manager: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/manager" },
    { label: "AI RAG Assistant", icon: Bot, path: "/manager/ai-assistant" },
    { label: "Priority Queue", icon: Flame, path: "/manager/priority-queue" },
    { label: "Establishments", icon: Building2, path: "/establishments" },
    { label: "Complaints", icon: Megaphone, path: "/complaints" },
    { label: "Create Inspection", icon: CalendarPlus, path: "/create-inspection" },
    { label: "Running Inspections", icon: ClipboardCheck, path: "/running-inspections" },
  ],
  inspector: [
    { label: "Assigned Inspections", icon: ClipboardList, path: "/assigned" },
    { label: "Active Inspection", icon: ClipboardPenLine, path: "/active" },
    { label: "Past History", icon: RefreshCw, path: "/past" },
    { label: "Establishments", icon: Building2, path: "/establishments" },
    { label: "Inspector Profile", icon: Users, path: "/profile" },
  ],
  civilian: [
    { label: "Home", icon: LayoutDashboard, path: "/civilian" },
    { label: "Raise Complaint", icon: Megaphone, path: "/raise-complaint" },
    { label: "My Complaints", icon: ClipboardList, path: "/my-complaints" },
    { label: "Civilian Profile", icon: Users, path: "/civilian/profile" },
  ],
}

export const systemMenuItems = [
  { label: "Users", icon: Users, path: "/users" },
  { label: "Settings", icon: Settings, path: "/settings" },
]

