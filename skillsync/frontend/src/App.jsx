import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BrowseInternships from "./pages/BrowseInternships";
import InternshipDetail from "./pages/InternshipDetail";
import NotFound from "./pages/NotFound";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentApplications from "./pages/student/StudentApplications";

import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import PostInternship from "./pages/recruiter/PostInternship";
import ApplicantsView from "./pages/recruiter/ApplicantsView";
import RecruiterProfile from "./pages/recruiter/RecruiterProfile";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/internships" element={<BrowseInternships />} />
          <Route path="/internships/:id" element={<InternshipDetail />} />

          <Route path="/student/dashboard" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute roles={["student"]}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/applications" element={<ProtectedRoute roles={["student"]}><StudentApplications /></ProtectedRoute>} />

          <Route path="/recruiter/dashboard" element={<ProtectedRoute roles={["recruiter"]}><RecruiterDashboard /></ProtectedRoute>} />
          <Route path="/recruiter/internships/new" element={<ProtectedRoute roles={["recruiter"]}><PostInternship /></ProtectedRoute>} />
          <Route path="/recruiter/internships/:internshipId/applicants" element={<ProtectedRoute roles={["recruiter"]}><ApplicantsView /></ProtectedRoute>} />
          <Route path="/recruiter/profile" element={<ProtectedRoute roles={["recruiter"]}><RecruiterProfile /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
