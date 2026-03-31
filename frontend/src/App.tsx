import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { Role } from './types';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public pages
import HomePage from './pages/public/HomePage';
import StationListPage from './pages/public/StationListPage';
import StationDetailPage from './pages/public/StationDetailPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import CompareStationsPage from './pages/public/CompareStationsPage';

// User pages
import DashboardPage from './pages/user/DashboardPage';
import MyBookingsPage from './pages/user/MyBookingsPage';
import BookingDetailPage from './pages/user/BookingDetailPage';
import ProfilePage from './pages/user/ProfilePage';
import RoutePlannerPage from './pages/user/RoutePlannerPage';
import BatteryHealthPage from './pages/user/BatteryHealthPage';
import FavoritesPage from './pages/user/FavoritesPage';
import VehiclesPage from './pages/user/VehiclesPage';
import WaitlistPage from './pages/user/WaitlistPage';
import ChargingSessionPage from './pages/user/ChargingSessionPage';
import LoyaltyPage from './pages/user/LoyaltyPage';
import FleetPage from './pages/user/FleetPage';

// Owner pages
import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import StationManagePage from './pages/owner/StationManagePage';
import SlotManagePage from './pages/owner/SlotManagePage';
import StationBookingsPage from './pages/owner/StationBookingsPage';
import AnalyticsPage from './pages/owner/AnalyticsPage';
import RevenuePage from './pages/owner/RevenuePage';
import BookingCalendarPage from './pages/owner/BookingCalendarPage';
import MaintenancePage from './pages/owner/MaintenancePage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import PlatformAnalyticsPage from './pages/admin/PlatformAnalyticsPage';
import AuditLogPage from './pages/admin/AuditLogPage';
import RateLimitPage from './pages/admin/RateLimitPage';

import NotFoundPage from './pages/NotFoundPage';
import ChatWidget from './components/ai/ChatWidget';

function DashboardRedirect() {
  const { user } = useAuthStore();
  if (user?.role === Role.STATION_OWNER) return <Navigate to="/owner/dashboard" replace />;
  if (user?.role === Role.ADMIN) return <Navigate to="/admin/dashboard" replace />;
  return <DashboardPage />;
}

export default function App() {
  return (
    <>
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/stations" element={<StationListPage />} />
        <Route path="/stations/:id" element={<StationDetailPage />} />
        <Route path="/compare" element={<CompareStationsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated user routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/my-bookings/:id" element={<BookingDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/route-planner" element={<RoutePlannerPage />} />
          <Route path="/battery-health" element={<BatteryHealthPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/waitlist" element={<WaitlistPage />} />
          <Route path="/sessions/:id" element={<ChargingSessionPage />} />
          <Route path="/loyalty" element={<LoyaltyPage />} />
          <Route path="/fleet" element={<FleetPage />} />
        </Route>
      </Route>

      {/* Owner routes */}
      <Route element={<ProtectedRoute allowedRoles={[Role.STATION_OWNER]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
          <Route path="/owner/stations/new" element={<StationManagePage />} />
          <Route path="/owner/stations/:id/edit" element={<StationManagePage />} />
          <Route path="/owner/stations/:id/slots" element={<SlotManagePage />} />
          <Route path="/owner/stations/:id/bookings" element={<StationBookingsPage />} />
          <Route path="/owner/stations/:id/analytics" element={<AnalyticsPage />} />
          <Route path="/owner/revenue" element={<RevenuePage />} />
          <Route path="/owner/calendar" element={<BookingCalendarPage />} />
          <Route path="/owner/maintenance" element={<MaintenancePage />} />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={[Role.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/analytics" element={<PlatformAnalyticsPage />} />
          <Route path="/admin/audit-log" element={<AuditLogPage />} />
          <Route path="/admin/rate-limits" element={<RateLimitPage />} />
        </Route>
      </Route>

      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    <ChatWidget />
    </>
  );
}
