import { Fragment } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, MenuButton, MenuItem, MenuItems, Transition, Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { BoltIcon, Bars3Icon, XMarkIcon, HeartIcon, GiftIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../../stores/authStore';
import { Role } from '../../types';
import NotificationBell from '../common/NotificationBell';
import ThemeToggle from '../common/ThemeToggle';
import LanguageSwitcher from '../common/LanguageSwitcher';
import clsx from 'clsx';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = user?.role === Role.STATION_OWNER
    ? '/owner/dashboard'
    : user?.role === Role.ADMIN
      ? '/admin/dashboard'
      : '/dashboard';

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { to: '/stations', label: 'Stations', show: true },
    { to: '/my-bookings', label: 'My Bookings', show: isAuthenticated && user?.role === Role.USER },
    { to: '/route-planner', label: 'Route Planner', show: isAuthenticated && user?.role === Role.USER },
    { to: '/owner/dashboard', label: 'Dashboard', show: isAuthenticated && user?.role === Role.STATION_OWNER },
    { to: '/admin/dashboard', label: 'Admin', show: isAuthenticated && user?.role === Role.ADMIN },
  ].filter(link => link.show);

  const isUser = isAuthenticated && user?.role === Role.USER;

  return (
    <Disclosure as="nav" className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm sticky top-0 z-40">
      {({ open }) => (
        <>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center gap-8">
                <Link to="/" className="flex items-center gap-2">
                  <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-1.5 rounded-lg">
                    <BoltIcon className="h-5 w-5 text-white" />
                  </div>
                  <span className="hidden sm:inline font-bold text-xl gradient-text">EV Charge</span>
                </Link>
                <div className="hidden md:flex items-center gap-1">
                  {navLinks.map(link => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={clsx(
                        'px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                        isActive(link.to)
                          ? 'text-emerald-700 bg-emerald-50'
                          : 'text-gray-500 hover:text-emerald-600 hover:bg-gray-50'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Global utilities */}
                <ThemeToggle />
                <LanguageSwitcher />

                {isAuthenticated ? (
                  <>
                    {/* Favorites shortcut for users */}
                    {isUser && (
                      <Link
                        to="/favorites"
                        title="Favorites"
                        className={clsx(
                          'p-2 rounded-lg transition-colors',
                          isActive('/favorites')
                            ? 'text-emerald-700 bg-emerald-50'
                            : 'text-gray-500 hover:text-emerald-600 hover:bg-gray-50'
                        )}
                      >
                        <HeartIcon className="h-5 w-5" />
                      </Link>
                    )}

                    <NotificationBell />

                    <Menu as="div" className="relative">
                      <MenuButton className="flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-semibold text-sm">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <span className="hidden sm:inline font-medium">{user?.name}</span>
                      </MenuButton>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-150" enterFrom="transform opacity-0 scale-95 -translate-y-1"
                        enterTo="transform opacity-100 scale-100 translate-y-0" leave="transition ease-in duration-100"
                        leaveFrom="transform opacity-100 scale-100" leaveTo="transform opacity-0 scale-95"
                      >
                        <MenuItems className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 py-2 z-50">
                          <div className="px-4 py-2 border-b border-gray-100 mb-1">
                            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                          </div>
                          <MenuItem>
                            <Link to={dashboardPath} className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">Dashboard</Link>
                          </MenuItem>
                          <MenuItem>
                            <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">Profile</Link>
                          </MenuItem>
                          {isUser && (
                            <>
                              <MenuItem>
                                <Link to="/favorites" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">
                                  <HeartIcon className="h-4 w-4" />
                                  Favorites
                                </Link>
                              </MenuItem>
                              <MenuItem>
                                <Link to="/loyalty" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">
                                  <GiftIcon className="h-4 w-4" />
                                  Loyalty Points
                                </Link>
                              </MenuItem>
                              <MenuItem>
                                <Link to="/vehicles" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">My Vehicles</Link>
                              </MenuItem>
                              <MenuItem>
                                <Link to="/fleet" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">Fleet</Link>
                              </MenuItem>
                              <MenuItem>
                                <Link to="/waitlist" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors">Waitlist</Link>
                              </MenuItem>
                            </>
                          )}
                          <div className="border-t border-gray-100 mt-1 pt-1">
                            <MenuItem>
                              <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                                Sign out
                              </button>
                            </MenuItem>
                          </div>
                        </MenuItems>
                      </Transition>
                    </Menu>
                  </>
                ) : (
                  <div className="hidden sm:flex items-center gap-3">
                    <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors px-3 py-2">Sign in</Link>
                    <Link to="/register" className="text-sm font-medium bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2 rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all duration-200">
                      Sign up
                    </Link>
                  </div>
                )}

                {/* Mobile menu button */}
                <DisclosureButton className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
                  {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
                </DisclosureButton>
              </div>
            </div>
          </div>

          {/* Mobile menu panel */}
          <Transition
            as={Fragment}
            enter="transition duration-200 ease-out"
            enterFrom="opacity-0 -translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition duration-150 ease-in"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 -translate-y-2"
          >
            <DisclosurePanel className="md:hidden bg-white/95 backdrop-blur-xl border-b border-gray-200/50">
              <div className="px-4 py-3 space-y-1">
                {navLinks.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={clsx(
                      'block px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
                      isActive(link.to)
                        ? 'text-emerald-700 bg-emerald-50'
                        : 'text-gray-600 hover:text-emerald-600 hover:bg-gray-50'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {isUser && (
                  <>
                    <Link to="/favorites" className="block px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-emerald-600 hover:bg-gray-50 rounded-lg">Favorites</Link>
                    <Link to="/loyalty" className="block px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-emerald-600 hover:bg-gray-50 rounded-lg">Loyalty</Link>
                    <Link to="/waitlist" className="block px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-emerald-600 hover:bg-gray-50 rounded-lg">Waitlist</Link>
                  </>
                )}
                {!isAuthenticated && (
                  <div className="pt-3 border-t border-gray-100 space-y-2">
                    <Link to="/login" className="block px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-emerald-600 rounded-lg">
                      Sign in
                    </Link>
                    <Link to="/register" className="block px-3 py-2.5 text-sm font-medium text-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl">
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            </DisclosurePanel>
          </Transition>
        </>
      )}
    </Disclosure>
  );
}
