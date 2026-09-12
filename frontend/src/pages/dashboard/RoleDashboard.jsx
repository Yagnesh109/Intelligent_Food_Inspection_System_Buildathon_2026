import { useAuth } from "../../context/AuthContext"
import AdminDashboard from "./AdminDashboard"
import ManagerDashboard from "./ManagerDashboard"
import InspectorDashboard from "./InspectorDashboard"
import CivilianHome from "../workflow/CivilianHome"

function RoleDashboard() {
  const { user } = useAuth()
  if (user?.value === "manager") return <ManagerDashboard />
  if (user?.value === "inspector") return <InspectorDashboard />
  if (user?.value === "civilian") return <CivilianHome />
  return <AdminDashboard />
}

export default RoleDashboard
