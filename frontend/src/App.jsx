import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyCampaigns from './pages/student/MyCampaigns';
import CreateCampaign from './pages/student/CreateCampaign';
import CampaignDetail from './pages/student/CampaignDetail';
import Withdrawals from './pages/student/Withdrawals';

// Contributor pages
import ContributorDashboard from './pages/contributor/ContributorDashboard';
import CampaignView from './pages/contributor/CampaignView';
import DonationHistory from './pages/contributor/DonationHistory';
import SupportedCampaigns from './pages/contributor/SupportedCampaigns';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PendingApprovals from './pages/admin/PendingApprovals';
import AdminCampaigns from './pages/admin/AdminCampaigns';
import AdminUsers from './pages/admin/AdminUsers';
import AdminTransactions from './pages/admin/AdminTransactions';
import AuditLogs from './pages/admin/AuditLogs';

// Shared pages
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a2035', color: '#f0f4ff', border: '1px solid rgba(255,255,255,0.1)' },
            success: { iconTheme: { primary: '#00d4aa', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ff6b6b', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Guest only routes */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Student routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/campaigns" element={<MyCampaigns />} />
              <Route path="/student/campaigns/new" element={<CreateCampaign />} />
              <Route path="/student/campaigns/:id" element={<CampaignDetail />} />
              <Route path="/student/withdrawals" element={<Withdrawals />} />
              <Route path="/student/notifications" element={<Notifications />} />
              <Route path="/student/profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Contributor routes */}
          <Route element={<ProtectedRoute allowedRoles={['contributor']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/contributor/dashboard" element={<ContributorDashboard />} />
              <Route path="/contributor/campaign/:id" element={<CampaignView />} />
              <Route path="/contributor/history" element={<DonationHistory />} />
              <Route path="/contributor/campaigns" element={<SupportedCampaigns />} />
              <Route path="/contributor/notifications" element={<Notifications />} />
              <Route path="/contributor/profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/approvals" element={<PendingApprovals />} />
              <Route path="/admin/campaigns" element={<AdminCampaigns />} />
              <Route path="/admin/campaign/:id" element={<CampaignView />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/transactions" element={<AdminTransactions />} />
              <Route path="/admin/analytics" element={<AdminDashboard />} />
              <Route path="/admin/audit-logs" element={<AuditLogs />} />
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
