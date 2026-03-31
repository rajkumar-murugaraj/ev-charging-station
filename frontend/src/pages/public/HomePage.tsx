import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  BoltIcon,
  MapPinIcon,
  SparklesIcon,
  MapIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useNearbyStations } from '../../hooks/useStations';
import { useGeolocation } from '../../hooks/useGeolocation';
import StationCard from '../../components/station/StationCard';
import StationMap from '../../components/station/StationMap';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { location } = useGeolocation();
  const { data: nearbyStations, isLoading } = useNearbyStations(
    location?.latitude,
    location?.longitude,
    20
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/stations?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const features = [
    {
      icon: MapPinIcon,
      title: 'Find Nearby',
      description: 'Locate charging stations near you with real-time availability and distance info.',
      iconColor: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      icon: BoltIcon,
      title: 'Book Instantly',
      description: 'Reserve your slot with dynamic pricing, instant confirmation, and flexible scheduling.',
      iconColor: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      icon: SparklesIcon,
      title: 'AI-Powered',
      description: 'Smart recommendations, demand forecasts, battery health analysis, and route planning.',
      iconColor: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Reliable & Safe',
      description: 'Verified stations, secure payments, real-time monitoring, and 24/7 support.',
      iconColor: 'text-blue-600',
      bg: 'bg-blue-50',
    },
  ];

  return (
    <div>
      {/* Hero Section — Dark Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
        {/* Background glow effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 text-center">
          {/* Glowing bolt icon */}
          <div className="relative inline-flex mb-8">
            <div className="absolute inset-0 bg-emerald-500/30 rounded-2xl blur-xl animate-pulse" />
            <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 p-4 rounded-2xl shadow-lg shadow-emerald-500/25">
              <BoltIcon className="h-10 w-10 text-white" />
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Find & Book{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              EV Charging
            </span>{' '}
            Stations
          </h1>

          <p className="text-lg sm:text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Smart recommendations, real-time availability, and AI-powered route
            planning for your electric vehicle.
          </p>

          {/* Search bar — frosted glass */}
          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto"
          >
            <div className="flex gap-2 p-2 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/10 shadow-2xl shadow-black/20">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search stations by name or address..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
              <Button type="submit" size="lg" className="rounded-xl px-6">
                Search
              </Button>
            </div>
          </form>

          {/* Quick actions */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => navigate('/stations')}
              className="text-sm text-gray-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
            >
              <MapIcon className="h-4 w-4" />
              Browse All Stations
            </button>
            <span className="text-gray-700">|</span>
            <button
              onClick={() => navigate('/route-planner')}
              className="text-sm text-gray-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
            >
              <MapPinIcon className="h-4 w-4" />
              Plan a Route
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-gray-900">
            Everything you need for{' '}
            <span className="gradient-text">EV charging</span>
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            A complete platform to find, book, and manage your charging sessions with intelligent features.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in-up animate-stagger-1">
          {features.map((feature) => (
            <Card key={feature.title} variant="elevated" hover className="text-center">
              <div className="p-6">
                <div className={`inline-flex p-3 rounded-xl ${feature.bg} mb-4`}>
                  <feature.icon className={`h-7 w-7 ${feature.iconColor}`} />
                </div>
                <h3 className="font-bold text-gray-900 text-base mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Nearby Stations Section */}
      <section className="bg-gray-50/80 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Stations{' '}
                <span className="gradient-text">Near You</span>
              </h2>
              <p className="text-gray-500 mt-2">
                {location
                  ? 'Showing charging stations closest to your current location.'
                  : 'Enable location access to see stations near you.'}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => navigate('/stations')}
              className="hidden sm:inline-flex"
            >
              View All →
            </Button>
          </div>

          {!location ? (
            <Card variant="elevated" className="text-center py-16">
              <div className="p-6">
                <div className="inline-flex p-4 rounded-2xl bg-emerald-50 mb-4">
                  <MapPinIcon className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">Enable Location Access</h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
                  Allow location access to discover charging stations near you and get personalized recommendations.
                </p>
                <Button onClick={() => navigate('/stations')}>Browse All Stations</Button>
              </div>
            </Card>
          ) : isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner />
            </div>
          ) : nearbyStations && nearbyStations.length > 0 ? (
            <>
              {/* Map */}
              <StationMap
                stations={nearbyStations.slice(0, 10)}
                center={[location.latitude, location.longitude]}
                onStationClick={(id) => navigate(`/stations/${id}`)}
                showUserLocation
                userLocation={[location.latitude, location.longitude]}
                darkMode
                autoFit
                className="h-[500px] rounded-2xl overflow-hidden shadow-2xl shadow-black/20 relative ring-1 ring-white/10"
              />

              {/* Station cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
                {nearbyStations.slice(0, 6).map((station) => (
                  <StationCard key={station.id} station={station} />
                ))}
              </div>

              <div className="text-center mt-8 sm:hidden">
                <Button variant="secondary" onClick={() => navigate('/stations')}>
                  View All Stations →
                </Button>
              </div>
            </>
          ) : (
            <Card variant="elevated" className="text-center py-16">
              <div className="p-6">
                <p className="text-gray-500">No stations found nearby. Try browsing all stations.</p>
                <Button variant="secondary" onClick={() => navigate('/stations')} className="mt-4">
                  Browse All Stations
                </Button>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-12 sm:p-16 text-center">
          {/* Background glow */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to charge smarter?
            </h2>
            <p className="text-emerald-100 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of EV drivers who use our platform for hassle-free charging experiences.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Button
                size="lg"
                onClick={() => navigate('/register')}
                className="bg-white !text-emerald-700 hover:bg-gray-50 shadow-xl shadow-black/10 !from-white !to-white"
              >
                Get Started Free
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={() => navigate('/stations')}
                className="!text-white border border-white/30 hover:bg-white/10"
              >
                Explore Stations
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
