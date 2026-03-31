import { Link } from 'react-router-dom';
import { useStations } from '../../hooks/useStations';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import {
  BuildingOfficeIcon,
  BoltIcon,
  CheckCircleIcon,
  StarIcon,
  ChartBarIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

export default function AdminDashboardPage() {
  const { data, isLoading } = useStations(0, 100);

  const totalStations = data?.totalElements || 0;
  const totalSlots = data?.content.reduce((sum, s) => sum + s.totalSlots, 0) || 0;
  const availableSlots = data?.content.reduce((sum, s) => sum + s.availableSlots, 0) || 0;

  const kpis = [
    { label: 'Total Stations', value: totalStations, icon: BuildingOfficeIcon, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Slots', value: totalSlots, icon: BoltIcon, color: 'bg-blue-50 text-blue-600' },
    { label: 'Available', value: availableSlots, icon: CheckCircleIcon, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div>
      <div className="mb-6 animate-fade-in-up">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Overview of all stations and slots</p>
      </div>

      {isLoading ? <Spinner /> : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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

          {/* Stations Table */}
          <Card variant="elevated" className="overflow-hidden animate-fade-in-up animate-stagger-4">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">All Stations</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 font-medium">Station</th>
                    <th className="px-5 py-3 font-medium">Owner</th>
                    <th className="px-5 py-3 font-medium text-center">Slots</th>
                    <th className="px-5 py-3 font-medium text-center">Rating</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data?.content.map((s, i) => (
                    <tr key={s.id} className={`hover:bg-gray-50 transition-colors ${i % 2 === 1 ? 'bg-gray-50/50' : ''}`}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{s.name}</p>
                        <p className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <MapPinIcon className="h-3 w-3" /> {s.address}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{s.ownerName}</td>
                      <td className="px-5 py-4 text-center">
                        <Badge color={s.availableSlots > 0 ? 'green' : 'red'}>
                          {s.availableSlots}/{s.totalSlots}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-center">
                        {s.averageRating > 0 ? (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <StarIcon className="h-3.5 w-3.5" /> {s.averageRating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link to={`/owner/stations/${s.id}/analytics`} className="inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors">
                          <ChartBarIcon className="h-4 w-4" /> Analytics
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
