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
import SignIn from "../pages/SignIn";
import SignUp from "../pages/SignUp";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/signin" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/signin" replace />} />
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
        <Route path="/manager" element={<ManagerDashboard />} />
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
        <Route path="/risk-analysis" element={<RiskAnalysis />} />
        <Route path="/corrective-actions" element={<CorrectiveActions />} />
        <Route path="/analytics" element={<Analytics />} />
        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/assigned" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;