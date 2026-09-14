import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import AssignedInspections from "../pages/inspector/AssignedInspections";
import ActiveInspection from "../pages/inspector/ActiveInspection";
import PastInspections from "../pages/inspector/PastInspections";
import RoleProfile from "../pages/RoleProfile";
import CivilianHome from "../pages/workflow/CivilianHome";
import RaiseComplaint from "../pages/workflow/RaiseComplaint";
import MyComplaints from "../pages/workflow/MyComplaints";
import RestaurantDetails from "../pages/workflow/RestaurantDetails";
import AdminDashboard from "../pages/dashboard/AdminDashboard";
import ManagerDashboard from "../pages/dashboard/ManagerDashboard";
import ManagerRAGAssistant from "../pages/manager/ManagerRAGAssistant";
import PriorityInspectionQueue from "../pages/manager/PriorityInspectionQueue";
import Establishments from "../pages/establishments/Establishments";
import EstablishmentList from "../pages/establishments/EstablishmentList";
import EstablishmentDetails from "../pages/establishments/EstablishmentDetails";
import Complaints from "../pages/workflow/Complaints";
import InspectionRequests from "../pages/workflow/InspectionRequests";
import InspectionPlanning from "../pages/workflow/InspectionPlanning";
import AssignInspector from "../pages/workflow/AssignInspector";
import Violations from "../pages/violations/Violations";
import RiskAnalysis from "../pages/risk/RiskAnalysis";
import CorrectiveActions from "../pages/corrective/CorrectiveActions";
import Analytics from "../pages/analytics/Analytics";
import ComplaintDetails from "../pages/workflow/ComplaintDetails";
import InspectionsWorkspace from "../pages/inspections/InspectionsWorkspace";
import CreateInspectionPage from "../pages/inspections/CreateInspectionPage";
import RunningInspectionsPage from "../pages/inspections/RunningInspectionsPage";
import AIDetection from "../pages/ai/AIDetection";
import Users from "../pages/users/Users";
import UserDetails from "../pages/users/UserDetails";
import Settings from "../pages/settings/Settings";
import ViolationDetails from "../pages/violations/ViolationDetails";
import CorrectiveActionDetails from "../pages/corrective/CorrectiveActionDetails";
import SignIn from "../pages/SignIn";
import SignUp from "../pages/SignUp";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/signin" replace />;
}

function DefaultRedirect() {
  const { user } = useAuth();
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "manager") return <Navigate to="/manager" replace />;
  if (user?.role === "inspector") return <Navigate to="/assigned" replace />;
  if (user?.role === "civilian") return <Navigate to="/civilian" replace />;
  return <Navigate to="/admin" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  const defaultPath = user?.role === "admin" ? "/admin" : user?.role === "manager" ? "/manager" : user?.role === "civilian" ? "/civilian" : user?.role === "inspector" ? "/assigned" : "/admin";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? defaultPath : "/signin"} replace />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="/assigned" element={<AssignedInspections />} />
        <Route path="/active" element={<ActiveInspection />} />
        <Route path="/past" element={<PastInspections />} />
        <Route path="/profile" element={<RoleProfile />} />
        <Route path="/civilian" element={<CivilianHome />} />
        <Route path="/raise-complaint" element={<RaiseComplaint />} />
        <Route path="/my-complaints" element={<MyComplaints />} />
        <Route path="/civilian/profile" element={<RoleProfile />} />
        <Route path="/restaurant-details/:id" element={<RestaurantDetails />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/ai-assistant" element={<ManagerRAGAssistant />} />
        <Route path="/manager" element={<ManagerDashboard />} />
        <Route path="/manager/ai-assistant" element={<ManagerRAGAssistant />} />
        <Route path="/manager/priority-queue" element={<PriorityInspectionQueue />} />
        <Route path="/create-inspection" element={<CreateInspectionPage />} />
        <Route path="/running-inspections" element={<RunningInspectionsPage />} />
        <Route path="/inspections" element={<InspectionsWorkspace />} />
        <Route path="/establishments" element={<Establishments />} />
        <Route path="/establishments/:category" element={<EstablishmentList />} />
        <Route path="/establishments/:category/:id" element={<EstablishmentDetails />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/complaints/:complaintId" element={<ComplaintDetails />} />
        <Route path="/inspection-requests" element={<InspectionRequests />} />
        <Route path="/inspection-planning" element={<InspectionPlanning />} />
        <Route path="/assign-inspector" element={<AssignInspector />} />
        <Route path="/violations" element={<Violations />} />
        <Route path="/violations/:id" element={<ViolationDetails />} />
        <Route path="/risk-analysis" element={<RiskAnalysis />} />
        <Route path="/ai-detection" element={<AIDetection />} />
        <Route path="/corrective-actions" element={<CorrectiveActions />} />
        <Route path="/corrective-actions/:id" element={<CorrectiveActionDetails />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/users" element={<Users />} />
        <Route path="/users/:id" element={<UserDetails />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/conduct-inspection" element={<Navigate to="/active" replace />} />
        <Route path="/my-inspections" element={<Navigate to="/assigned" replace />} />
        <Route path="/inspections/new" element={<Navigate to="/inspections" replace />} />
        <Route path="/re-inspections" element={<Navigate to="/past" replace />} />
        {/* Fallback redirect */}
        <Route path="*" element={<DefaultRedirect />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;