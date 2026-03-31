import { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStations, useSearchStations, useNearbyStations } from '../../hooks/useStations';
import { useGeolocation } from '../../hooks/useGeolocation';
import StationCard from '../../components/station/StationCard';
import StationMap from '../../components/station/StationMap';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/ui/Pagination';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import {
  BuildingOfficeIcon,
  MapIcon,
  ListBulletIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';

type ViewMode = 'list' | 'map';
type Filter = 'all' | 'available' | 'nearby';

export default function StationListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filter, setFilter] = useState<Filter>('all');

  const { location } = useGeolocation();

  const allStations = useStations(page, 12);
  const searchResults = useSearchStations(search, page, 12);
  const nearbyResult = useNearbyStations(
    location?.latitude,
    location?.longitude,
    20
  );

  const isSearching = search.length > 0;
  const isNearby = filter === 'nearby' && !!location;

  // Choose data source based on search/filter state
  const activeQuery = isSearching
    ? searchResults
    : isNearby
    ? nearbyResult
    : allStations;

  const isLoading = activeQuery.isLoading;

  // Normalize data: nearby returns StationResponse[], others return Page<StationResponse>
  const rawStations = isNearby
    ? (nearbyResult.data || [])
    : ((activeQuery as typeof allStations).data?.content || []);
  const totalPages = isNearby ? 1 : ((activeQuery as typeof allStations).data?.totalPages || 0);

  const filteredStations =
    filter === 'available'
      ? rawStations.filter((s) => s.availableSlots > 0)
      : rawStations;

  const handleSearch = useCallback((q: string) => {
    setSearch(q);
    setPage(0);
  }, []);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All Stations' },
    { key: 'available', label: 'Available Now' },
    { key: 'nearby', label: 'Near Me' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-gray-900">
          Charging <span className="gradient-text">Stations</span>
        </h1>
        <p className="text-gray-500 mt-1">
          Find and book your perfect charging spot.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 animate-fade-in-up animate-stagger-1">
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search by name or address..."
          className="flex-1"
        />

        <div className="flex items-center gap-2">
          {/* Filter chips */}
          <div className="flex items-center gap-1.5 mr-2">
            <FunnelIcon className="h-4 w-4 text-gray-400 hidden sm:block" />
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setFilter(f.key);
                  setPage(0);
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filter === f.key
                    ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="List view"
            >
              <ListBulletIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'map'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Map view"
            >
              <MapIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      {!isLoading && filteredStations.length > 0 && (
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredStations.length} station{filteredStations.length !== 1 ? 's' : ''}
          {isSearching && ` for "${search}"`}
          {filter === 'available' && ' with available slots'}
          {filter === 'nearby' && ' near you'}
        </p>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : filteredStations.length > 0 ? (
        <>
          {viewMode === 'map' ? (
            /* Map View */
            <div className="space-y-6">
              <StationMap
                stations={filteredStations}
                center={
                  location
                    ? [location.latitude, location.longitude]
                    : undefined
                }
                zoom={location ? 12 : 10}
                onStationClick={(id) => navigate(`/stations/${id}`)}
                showUserLocation={!!location}
                userLocation={
                  location
                    ? [location.latitude, location.longitude]
                    : undefined
                }
                darkMode
                autoFit
                className="h-[550px] rounded-2xl overflow-hidden shadow-2xl shadow-black/20 relative ring-1 ring-white/10"
              />

              {/* Station cards below map */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredStations.slice(0, 6).map((station) => (
                  <StationCard key={station.id} station={station} />
                ))}
              </div>
            </div>
          ) : (
            /* List View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredStations.map((station) => (
                <StationCard key={station.id} station={station} />
              ))}
            </div>
          )}

          {/* Pagination - only for paginated results */}
          {!isNearby && totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <EmptyState
          icon={<BuildingOfficeIcon className="h-12 w-12" />}
          title="No stations found"
          description={
            isSearching
              ? 'Try a different search term'
              : filter === 'available'
              ? 'No stations with available slots right now'
              : filter === 'nearby'
              ? 'Enable location access or try a broader search'
              : 'No charging stations available yet'
          }
        />
      )}
    </div>
  );
}
