import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import AssignedInspections from "../pages/inspector/AssignedInspections";
import ActiveInspection from "../pages/inspector/ActiveInspection";
import PastInspections from "../pages/inspector/PastInspections";
import InspectorProfile from "../pages/inspector/InspectorProfile";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Navigate to="/assigned" replace />} />
        <Route path="/assigned" element={<AssignedInspections />} />
        <Route path="/active" element={<ActiveInspection />} />
        <Route path="/past" element={<PastInspections />} />
        <Route path="/profile" element={<InspectorProfile />} />
        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/assigned" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;