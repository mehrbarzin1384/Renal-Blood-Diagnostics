import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { RoleGuard } from './components/auth/RoleGuard';
import { Login } from './pages/Login';
import { FirstLogin } from './pages/FirstLogin';
import { Forbidden } from './pages/Forbidden';
import { Dashboard } from './pages/Dashboard';
import { PatientPortal } from './pages/PatientPortal';
import { ExchangeCycles } from './pages/ExchangeCycles';
import { BloodInventory } from './pages/BloodInventory';
import { Patients } from './pages/Patients';
import { Donors } from './pages/Donors';
import { PairedDonations } from './pages/PairedDonations';
import { Transfusions } from './pages/Transfusions';
import { Allocations } from './pages/Allocations';
import { Reports } from './pages/Reports';
import { Admin } from './pages/Admin';
import { Guide } from './pages/Guide';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/first-login" element={<FirstLogin />} />
        <Route path="/403" element={<Forbidden />} />

        {/* Authenticated Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Scoped Personal Status Portal (accessible to everyone logged in) */}
          <Route path="portal" element={<PatientPortal />} />

          {/* Admin & Clinical Staff Routes (Blocked for patient/coordinator) */}
          <Route element={<RoleGuard allowedRoles={['admin', 'doctor', 'nurse', 'viewer']} />}>
            <Route index element={<Dashboard />} />
            <Route path="cycles" element={<ExchangeCycles />} />
            <Route path="inventory" element={<BloodInventory />} />
            <Route path="patients" element={<Patients />} />
            <Route path="donors" element={<Donors />} />
            <Route path="pairs" element={<PairedDonations />} />
            <Route path="transfusions" element={<Transfusions />} />
            <Route path="allocations" element={<Allocations />} />
            <Route path="reports" element={<Reports />} />
            <Route path="admin" element={<Admin />} />
            <Route path="guide" element={<Guide />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
