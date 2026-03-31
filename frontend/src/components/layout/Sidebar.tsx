import { Link, useLocation } from 'react-router-dom';
import {
  BuildingOfficeIcon,
  UserCircleIcon,
  HomeIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  WrenchScrewdriverIcon,
  UsersIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import { useAuthStore } from '../../stores/authStore';
import { Role } from '../../types';

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuthStore();

  const ownerLinks: NavItem[] = [
    { name: 'Dashboard', path: '/owner/dashboard', icon: HomeIcon },
    { name: 'Revenue', path: '/owner/revenue', icon: CurrencyDollarIcon },
    { name: 'Calendar', path: '/owner/calendar', icon: CalendarDaysIcon },
    { name: 'Maintenance', path: '/owner/maintenance', icon: WrenchScrewdriverIcon },
    { name: 'Profile', path: '/profile', icon: UserCircleIcon },
  ];

  const adminLinks: NavItem[] = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: HomeIcon },
    { name: 'Users', path: '/admin/users', icon: UsersIcon },
    { name: 'Analytics', path: '/admin/analytics', icon: ChartBarIcon },
    { name: 'Audit Log', path: '/admin/audit-log', icon: ClipboardDocumentListIcon },
    { name: 'Rate Limits', path: '/admin/rate-limits', icon: ShieldCheckIcon },
    { name: 'Stations', path: '/stations', icon: BuildingOfficeIcon },
    { name: 'Profile', path: '/profile', icon: UserCircleIcon },
  ];

  const links = user?.role === Role.ADMIN ? adminLinks : ownerLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] hidden lg:block">
      <nav className="p-4 space-y-1">
        {links.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-green-50 text-green-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
