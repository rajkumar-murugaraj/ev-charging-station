import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { useAuthStore } from './stores/authStore';
import { Role } from './types';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Spinner from './components/ui/Spinner';

// Lazy-loaded pages for code splitting
const HomePage = lazy(() => import('./pages/public/HomePage'));
const StationListPage = lazy(() => import('./pages/public/StationListPage'));
const StationDetailPage = lazy(() => import('./pages/public/StationDetailPage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));
const RegisterPage = lazy(() => import('./pages/public/RegisterPage'));
const CompareStationsPage = lazy(() => import('./pages/public/CompareStationsPage'));

const DashboardPage = lazy(() => import('./pages/user/DashboardPage'));
const MyBookingsPage = lazy(() => import('./pages/user/MyBookingsPage'));
const BookingDetailPage = lazy(() => import('./pages/user/BookingDetailPage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));
const RoutePlannerPage = lazy(() => import('./pages/user/RoutePlannerPage'));
const BatteryHealthPage = lazy(() => import('./pages/user/BatteryHealthPage'));
const FavoritesPage = lazy(() => import('./pages/user/FavoritesPage'));
const VehiclesPage = lazy(() => import('./pages/user/VehiclesPage'));
const WaitlistPage = lazy(() => import('./pages/user/WaitlistPage'));
const ChargingSessionPage = lazy(() => import('./pages/user/ChargingSessionPage'));
const LoyaltyPage = lazy(() => import('./pages/user/LoyaltyPage'));
const FleetPage = lazy(() => import('./pages/user/FleetPage'));

const OwnerDashboardPage = lazy(() => import('./pages/owner/OwnerDashboardPage'));
const StationManagePage = lazy(() => import('./pages/owner/StationManagePage'));
const SlotManagePage = lazy(() => import('./pages/owner/SlotManagePage'));
const StationBookingsPage = lazy(() => import('./pages/owner/StationBookingsPage'));
const AnalyticsPage = lazy(() => import('./pages/owner/AnalyticsPage'));
const RevenuePage = lazy(() => import('./pages/owner/RevenuePage'));
const BookingCalendarPage = lazy(() => import('./pages/owner/BookingCalendarPage'));
const MaintenancePage = lazy(() => import('./pages/owner/MaintenancePage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const PlatformAnalyticsPage = lazy(() => import('./pages/admin/PlatformAnalyticsPage'));
const AuditLogPage = lazy(() => import('./pages/admin/AuditLogPage'));
const RateLimitPage = lazy(() => import('./pages/admin/RateLimitPage'));

const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ChatWidget = lazy(() => import('./components/ai/ChatWidget'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Spinner />
    </div>
  );
}

function DashboardRedirect() {
  const { user } = useAuthStore();
  if (user?.role === Role.STATION_OWNER) return <Navigate to="/owner/dashboard" replace />;
  if (user?.role === Role.ADMIN) return <Navigate to="/admin/dashboard" replace />;
  return <DashboardPage />;
}

export default function App() {
  return (
    <>
    <Suspense fallback={<PageLoader />}>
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
    </Suspense>
    <Suspense fallback={null}>
      <ChatWidget />
    </Suspense>
    </>
  );
}
