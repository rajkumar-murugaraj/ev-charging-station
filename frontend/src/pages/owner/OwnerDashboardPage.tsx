import { Link } from 'react-router-dom';
import { useStations } from '../../hooks/useStations';
import { useAuthStore } from '../../stores/authStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import {
  PlusIcon,
  ChartBarIcon,
  SquaresPlusIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  BoltIcon,
  StarIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { PencilSquareIcon } from '@heroicons/react/24/solid';

export default function OwnerDashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useStations(0, 50);

  const myStations = data?.content.filter((s) => s.ownerId === user?.id) || [];
  const totalSlots = myStations.reduce((s, st) => s + st.totalSlots, 0);
  const availableSlots = myStations.reduce((s, st) => s + st.availableSlots, 0);
  const avgRating = myStations.length > 0
    ? myStations.reduce((s, st) => s + st.averageRating, 0) / myStations.length
    : 0;

  const kpis = [
    { label: 'Stations', value: myStations.length, icon: BuildingOfficeIcon, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Slots', value: totalSlots, icon: BoltIcon, color: 'bg-blue-50 text-blue-600' },
    { label: 'Available', value: availableSlots, icon: SquaresPlusIcon, color: 'bg-amber-50 text-amber-600' },
    { label: 'Avg Rating', value: avgRating > 0 ? avgRating.toFixed(1) : 'N/A', icon: StarIcon, color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <h1 className="text-2xl font-bold text-gray-900">My Stations</h1>
        <Link to="/owner/stations/new"><Button><PlusIcon className="h-4 w-4 mr-2" />Add Station</Button></Link>
      </div>

      {isLoading ? <Spinner /> : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {kpis.map((k, i) => (
              <Card key={k.label} variant="elevated" className={`p-5 animate-fade-in-up animate-stagger-${i + 1}`}>
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${k.color}`}>
                    <k.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{k.value}</p>
                    <p className="text-xs text-gray-500">{k.label}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Station Cards */}
          {myStations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myStations.map((station, i) => {
                const ratio = station.totalSlots > 0 ? station.availableSlots / station.totalSlots : 0;
                const stripColor = ratio > 0.5 ? 'bg-emerald-500' : ratio > 0 ? 'bg-amber-500' : 'bg-red-500';
                return (
                  <Card key={station.id} variant="elevated" className={`overflow-hidden group animate-fade-in-up animate-stagger-${Math.min(i + 1, 6)}`}>
                    <div className="flex">
                      <div className={`w-1.5 ${stripColor}`} />
                      <div className="flex-1 p-5">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{station.name}</h3>
                            <p className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                              <MapPinIcon className="h-3.5 w-3.5" /> {station.address}
                            </p>
                          </div>
                          <Link to={`/owner/stations/${station.id}/edit`}>
                            <PencilSquareIcon className="h-5 w-5 text-gray-400 hover:text-emerald-600 transition-colors" />
                          </Link>
                        </div>

                        <div className="flex items-center gap-3 mt-3 text-sm">
                          <Badge color="green">{station.availableSlots}/{station.totalSlots} slots</Badge>
                          {station.averageRating > 0 && (
                            <span className="flex items-center gap-1 text-amber-600">
                              <StarIcon className="h-3.5 w-3.5" /> {station.averageRating.toFixed(1)}
                            </span>
                          )}
                        </div>

                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                          <Link to={`/owner/stations/${station.id}/slots`}><Button variant="secondary" size="sm"><SquaresPlusIcon className="h-4 w-4 mr-1" />Slots</Button></Link>
                          <Link to={`/owner/stations/${station.id}/bookings`}><Button variant="secondary" size="sm"><CalendarDaysIcon className="h-4 w-4 mr-1" />Bookings</Button></Link>
                          <Link to={`/owner/stations/${station.id}/analytics`}><Button variant="secondary" size="sm"><ChartBarIcon className="h-4 w-4 mr-1" />Analytics</Button></Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card variant="elevated" className="p-12 text-center animate-fade-in-up">
              <BuildingOfficeIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">You haven't created any stations yet.</p>
              <Link to="/owner/stations/new"><Button>Create Your First Station</Button></Link>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
