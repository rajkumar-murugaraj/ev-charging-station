import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import { useStation } from '../../hooks/useStations';
import { useDemandForecast, usePricing } from '../../hooks/useAI';
import { useSlotUpdates } from '../../hooks/useWebSocket';
import { useAuthStore } from '../../stores/authStore';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useQueryClient } from '@tanstack/react-query';
import { SlotResponse, StationResponse } from '../../types';
import SlotGrid from '../../components/station/SlotGrid';
import StationMap from '../../components/station/StationMap';
import BookingForm from '../../components/booking/BookingForm';
import ReviewList from '../../components/review/ReviewList';
import ReviewForm from '../../components/review/ReviewForm';
import DemandChart from '../../components/ai/DemandChart';
import PricingDisplay from '../../components/ai/PricingDisplay';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import {
  MapPinIcon,
  ClockIcon,
  StarIcon,
  BoltIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/solid';
import {
  BoltIcon as BoltOutline,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function StationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const stationId = Number(id);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { location } = useGeolocation();
  const [selectedSlot, setSelectedSlot] = useState<SlotResponse | null>(null);

  const { data: station, isLoading } = useStation(stationId);
  const { data: demand } = useDemandForecast(stationId);
  const { data: pricing } = usePricing(stationId);

  const handleSlotUpdate = useCallback(
    (slot: SlotResponse) => {
      queryClient.setQueryData<StationResponse>(
        ['station', stationId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            slots: old.slots.map((s) => (s.id === slot.id ? slot : s)),
            availableSlots: old.slots.filter(
              (s) => (s.id === slot.id ? slot : s).status === 'AVAILABLE'
            ).length,
          };
        }
      );
    },
    [queryClient, stationId]
  );

  useSlotUpdates(stationId, handleSlotUpdate);

  const handleBook = (slot: SlotResponse) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book');
      navigate('/login');
      return;
    }
    setSelectedSlot(slot);
  };

  if (isLoading) return <Spinner className="py-20" />;
  if (!station)
    return (
      <div className="text-center py-20 text-gray-500">Station not found</div>
    );

  const availRatio =
    station.totalSlots > 0
      ? station.availableSlots / station.totalSlots
      : 0;

  const tabs = [
    { name: 'Charging Slots', icon: BoltOutline },
    { name: 'Demand & Pricing', icon: ChartBarIcon },
    { name: 'Reviews', icon: ChatBubbleLeftRightIcon },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {/* Breadcrumb */}
          <button
            onClick={() => navigate('/stations')}
            className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-emerald-400 transition-colors mb-6"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Stations
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
                {station.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <MapPinIcon className="h-4 w-4 text-gray-400" />
                  {station.address}
                </span>

                {station.averageRating > 0 && (
                  <span className="flex items-center gap-1 bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded-full text-xs font-semibold">
                    <StarIcon className="h-3.5 w-3.5 text-amber-400" />
                    {station.averageRating.toFixed(1)}
                    <span className="text-amber-400/70 ml-0.5">
                      ({station.totalReviews})
                    </span>
                  </span>
                )}

                {station.openingTime && station.closingTime && (
                  <span className="flex items-center gap-1.5 text-gray-400">
                    <ClockIcon className="h-4 w-4" />
                    {station.openingTime} - {station.closingTime}
                  </span>
                )}
              </div>

              {station.amenities && (
                <p className="mt-3 text-sm text-gray-400">{station.amenities}</p>
              )}
            </div>

            {/* Availability badge */}
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  availRatio > 0.5
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : availRatio > 0
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    availRatio > 0.5
                      ? 'bg-emerald-400 animate-pulse'
                      : availRatio > 0
                      ? 'bg-amber-400'
                      : 'bg-red-400'
                  }`}
                />
                <BoltIcon className="h-4 w-4" />
                {station.availableSlots}/{station.totalSlots} Available
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column — Tabs */}
          <div className="lg:col-span-2">
            <TabGroup>
              <TabList className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
                {tabs.map((tab) => (
                  <Tab
                    key={tab.name}
                    className={({ selected }) =>
                      `flex items-center gap-2 flex-1 justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all outline-none ${
                        selected
                          ? 'bg-white text-emerald-700 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }`
                    }
                  >
                    <tab.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.name}</span>
                  </Tab>
                ))}
              </TabList>

              <TabPanels>
                {/* Slots Tab */}
                <TabPanel>
                  <Card variant="elevated" className="p-6">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          Charging Slots
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Select a slot to book your charging session
                        </p>
                      </div>
                      <Badge color="green">
                        <BoltIcon className="h-3 w-3 mr-1" />
                        {station.availableSlots} free
                      </Badge>
                    </div>
                    <SlotGrid slots={station.slots || []} onBook={handleBook} />
                  </Card>
                </TabPanel>

                {/* Demand & Pricing Tab */}
                <TabPanel>
                  <div className="space-y-6">
                    {demand && demand.hourlyForecast && (
                      <Card variant="elevated" className="p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-1">
                          Demand Forecast
                        </h2>
                        <p className="text-sm text-gray-500 mb-4">
                          Hourly demand prediction based on booking patterns
                        </p>
                        <DemandChart data={demand.hourlyForecast} />
                        {demand.aiInsight && (
                          <div className="mt-4 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <p className="text-sm text-emerald-800 leading-relaxed">
                              <span className="font-semibold">AI Insight:</span>{' '}
                              {demand.aiInsight}
                            </p>
                          </div>
                        )}
                      </Card>
                    )}

                    {pricing && pricing.slotPrices && pricing.slotPrices.length > 0 && (
                      <Card variant="elevated" className="p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-1">
                          Dynamic Pricing
                        </h2>
                        <p className="text-sm text-gray-500 mb-4">
                          Real-time prices adjusted based on current demand
                        </p>
                        <PricingDisplay prices={pricing.slotPrices} />
                      </Card>
                    )}

                    {(!demand || !demand.hourlyForecast) &&
                      (!pricing || !pricing.slotPrices || pricing.slotPrices.length === 0) && (
                        <Card variant="elevated" className="p-12 text-center">
                          <ChartBarIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                          <p className="text-gray-500">
                            No demand or pricing data available yet.
                          </p>
                        </Card>
                      )}
                  </div>
                </TabPanel>

                {/* Reviews Tab */}
                <TabPanel>
                  <Card variant="elevated" className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">
                      Reviews
                    </h2>
                    <p className="text-sm text-gray-500 mb-5">
                      {station.totalReviews > 0
                        ? `${station.totalReviews} review${station.totalReviews !== 1 ? 's' : ''} from EV drivers`
                        : 'Be the first to review this station'}
                    </p>
                    {isAuthenticated && (
                      <div className="mb-6 pb-6 border-b border-gray-100">
                        <ReviewForm stationId={stationId} />
                      </div>
                    )}
                    <ReviewList stationId={stationId} />
                  </Card>
                </TabPanel>
              </TabPanels>
            </TabGroup>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Map Card */}
            <Card variant="elevated" className="overflow-hidden">
              <StationMap
                stations={[station]}
                center={[station.latitude, station.longitude]}
                zoom={15}
                showUserLocation={!!location}
                userLocation={
                  location
                    ? [location.latitude, location.longitude]
                    : undefined
                }
                darkMode
                className="h-[280px] relative"
              />
              <div className="p-4 flex items-center justify-between">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  <MapPinIcon className="h-4 w-4" />
                  Get Directions
                  <ChevronRightIcon className="h-3 w-3" />
                </a>
                <span className="text-xs text-gray-400">
                  {station.latitude.toFixed(4)}, {station.longitude.toFixed(4)}
                </span>
              </div>
            </Card>

            {/* Station Info */}
            <Card variant="elevated" className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Station Info</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Owner</dt>
                  <dd className="text-gray-900 font-medium">{station.ownerName}</dd>
                </div>
                <div className="h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Total Slots</dt>
                  <dd className="text-gray-900 font-medium">{station.totalSlots}</dd>
                </div>
                <div className="h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Available</dt>
                  <dd className="text-emerald-600 font-bold">{station.availableSlots}</dd>
                </div>
                <div className="h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Rating</dt>
                  <dd className="flex items-center gap-1">
                    <StarIcon className="h-4 w-4 text-amber-400" />
                    <span className="text-gray-900 font-medium">
                      {station.averageRating > 0
                        ? station.averageRating.toFixed(1)
                        : 'N/A'}
                    </span>
                  </dd>
                </div>
                {station.openingTime && station.closingTime && (
                  <>
                    <div className="h-px bg-gray-100" />
                    <div className="flex justify-between items-center">
                      <dt className="text-gray-500">Hours</dt>
                      <dd className="text-gray-900 font-medium">
                        {station.openingTime} - {station.closingTime}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </Card>

            {/* Pricing sidebar — visible when not on pricing tab */}
            {pricing && pricing.slotPrices && pricing.slotPrices.length > 0 && (
              <Card variant="elevated" className="p-6">
                <h3 className="font-bold text-gray-900 mb-1">Current Prices</h3>
                <p className="text-xs text-gray-500 mb-3">
                  Dynamic pricing based on demand
                </p>
                <PricingDisplay prices={pricing.slotPrices} />
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <Modal
        open={!!selectedSlot}
        onClose={() => setSelectedSlot(null)}
        title="Book Charging Slot"
      >
        {selectedSlot && (
          <BookingForm
            stationId={stationId}
            slot={selectedSlot}
            onSuccess={(bookingId) => {
              setSelectedSlot(null);
              navigate(`/my-bookings/${bookingId}`);
            }}
            onCancel={() => setSelectedSlot(null)}
          />
        )}
      </Modal>
    </div>
  );
}
