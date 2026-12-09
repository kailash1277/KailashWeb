import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import RootLayout from './layouts/RootLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';

// Auth Pages
import DonorLogin from './pages/auth/DonorLogin';
import DonorRegister from './pages/auth/DonorRegister';
import HospitalLogin from './pages/auth/HospitalLogin';
import HospitalRegister from './pages/auth/HospitalRegister';
import AdminLogin from './pages/auth/AdminLogin';
import ResetPassword from './pages/auth/ResetPassword';

// Donor Portal Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorAvailability from './pages/donor/DonorAvailability';
import DonorRequests from './pages/donor/DonorRequests';
import DonorRequestDetail from './pages/donor/DonorRequestDetail';
import DonorNotifications from './pages/donor/DonorNotifications';
import DonorHistory from './pages/donor/DonorHistory';
import DonorImpact from './pages/donor/DonorImpact';
import DonorSettings from './pages/donor/DonorSettings';

// Hospital Portal Pages
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import CreateBloodRequest from './pages/hospital/CreateBloodRequest';
import HospitalRequests from './pages/hospital/HospitalRequests';
import HospitalRequestDetail from './pages/hospital/HospitalRequestDetail';
import HospitalMatches from './pages/hospital/HospitalMatches';
import HospitalNotifications from './pages/hospital/HospitalNotifications';
import HospitalProfile from './pages/hospital/HospitalProfile';
import HospitalSettings from './pages/hospital/HospitalSettings';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminRequests from './pages/admin/AdminRequests';
import AdminDonors from './pages/admin/AdminDonors';
import AdminAudit from './pages/admin/AdminAudit';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />

        {/* Authentication Routes */}
        <Route path="/login/donor" element={<DonorLogin />} />
        <Route path="/register/donor" element={<DonorRegister />} />
        <Route path="/login/hospital" element={<HospitalLogin />} />
        <Route path="/register/hospital" element={<HospitalRegister />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Donor Portal Protected Routes */}
      <Route
        path="/donor"
        element={
          <ProtectedRoute allowedRole="DONOR">
            <DashboardLayout role="DONOR" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/donor/dashboard" replace />} />
        <Route path="dashboard" element={<DonorDashboard />} />
        <Route path="profile" element={<DonorProfile />} />
        <Route path="availability" element={<DonorAvailability />} />
        <Route path="requests" element={<DonorRequests />} />
        <Route path="requests/:id" element={<DonorRequestDetail />} />
        <Route path="notifications" element={<DonorNotifications />} />
        <Route path="history" element={<DonorHistory />} />
        <Route path="impact" element={<DonorImpact />} />
        <Route path="settings" element={<DonorSettings />} />
      </Route>

      {/* Hospital Portal Protected Routes */}
      <Route
        path="/hospital"
        element={
          <ProtectedRoute allowedRole="HOSPITAL">
            <DashboardLayout role="HOSPITAL" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/hospital/dashboard" replace />} />
        <Route path="dashboard" element={<HospitalDashboard />} />
        <Route path="requests/new" element={<CreateBloodRequest />} />
        <Route path="requests" element={<HospitalRequests />} />
        <Route path="requests/:id" element={<HospitalRequestDetail />} />
        <Route path="matches" element={<HospitalMatches />} />
        <Route path="notifications" element={<HospitalNotifications />} />
        <Route path="profile" element={<HospitalProfile />} />
        <Route path="settings" element={<HospitalSettings />} />
      </Route>

      {/* Admin Portal Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout role="ADMIN" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="hospitals" element={<AdminHospitals />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="donors" element={<AdminDonors />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Catch-all 404 redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
