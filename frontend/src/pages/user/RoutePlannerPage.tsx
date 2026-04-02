import { useState } from 'react';
import { usePlanRoute } from '../../hooks/useAI';
import { useGeolocation } from '../../hooks/useGeolocation';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { RoutePlanResponse } from '../../types';
import { MapPinIcon, BoltIcon } from '@heroicons/react/24/solid';
import StationMap from '../../components/station/StationMap';

export default function RoutePlannerPage() {
  const { location } = useGeolocation();
  const planRoute = usePlanRoute();
  const [result, setResult] = useState<RoutePlanResponse | null>(null);
  const [form, setForm] = useState({
    startLatitude: location?.latitude?.toString() || '',
    startLongitude: location?.longitude?.toString() || '',
    endLatitude: '',
    endLongitude: '',
    currentBatteryPercent: '80',
    batteryCapacityKwh: '60',
    consumptionPerKm: '0.18',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    planRoute.mutate({
      startLatitude: Number(form.startLatitude),
      startLongitude: Number(form.startLongitude),
      endLatitude: Number(form.endLatitude),
      endLongitude: Number(form.endLongitude),
      currentBatteryPercent: Number(form.currentBatteryPercent),
      batteryCapacityKwh: Number(form.batteryCapacityKwh),
      consumptionPerKm: Number(form.consumptionPerKm),
    }, { onSuccess: setResult });
  };

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 animate-fade-in-up">Route Planner</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 animate-fade-in-up animate-stagger-1">
          <h2 className="font-semibold text-gray-900 mb-4">Plan Your Trip</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start Lat" value={form.startLatitude} onChange={(e) => update('startLatitude', e.target.value)} required />
              <Input label="Start Lng" value={form.startLongitude} onChange={(e) => update('startLongitude', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="End Lat" value={form.endLatitude} onChange={(e) => update('endLatitude', e.target.value)} required />
              <Input label="End Lng" value={form.endLongitude} onChange={(e) => update('endLongitude', e.target.value)} required />
            </div>
            <Input label="Battery %" type="number" value={form.currentBatteryPercent} onChange={(e) => update('currentBatteryPercent', e.target.value)} />
            <Input label="Battery Capacity (kWh)" type="number" value={form.batteryCapacityKwh} onChange={(e) => update('batteryCapacityKwh', e.target.value)} />
            <Input label="Consumption (kWh/km)" type="number" step="0.01" value={form.consumptionPerKm} onChange={(e) => update('consumptionPerKm', e.target.value)} />
            <Button type="submit" loading={planRoute.isPending} className="w-full">Plan Route</Button>
          </form>
        </Card>

        {result && (
          <Card className="p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Route Summary</h2>
            <div className="space-y-3 text-sm">
              <p><span className="text-gray-500">Distance:</span> <span className="font-medium">{result.totalDistanceKm} km</span></p>
              <p><span className="text-gray-500">Travel time:</span> <span className="font-medium">{Math.round(result.estimatedTravelTimeMinutes)} min</span></p>
              <p><span className="text-gray-500">Charging stops:</span> <span className="font-medium">{result.chargingStops}</span></p>
              <p><span className="text-gray-500">Charging cost:</span> <span className="font-medium">{'\u20B9'}{result.estimatedChargingCost}</span></p>
              <p><span className="text-gray-500">Charging time:</span> <span className="font-medium">{Math.round(result.estimatedChargingTimeMinutes)} min</span></p>
            </div>
            {result.aiTip && (
              <div className="mt-4 bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-blue-800">{result.aiTip}</p>
              </div>
            )}
            <div className="mt-4 space-y-3">
              {result.stops.map((stop) => (
                <div key={stop.stopNumber} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 mt-0.5">
                    {stop.type === 'CHARGING' ? <BoltIcon className="h-5 w-5 text-green-600" /> : <MapPinIcon className="h-5 w-5 text-gray-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {stop.type === 'START' ? 'Start' : stop.type === 'DESTINATION' ? 'Destination' : stop.stationName}
                    </p>
                    {stop.address && <p className="text-xs text-gray-500">{stop.address}</p>}
                    {stop.estimatedBatteryOnArrival != null && (
                      <p className="text-xs text-gray-500">Battery on arrival: {stop.estimatedBatteryOnArrival}%</p>
                    )}
                    {stop.estimatedChargeTimeMinutes != null && stop.estimatedChargeTimeMinutes > 0 && (
                      <p className="text-xs text-green-600">Charge {Math.round(stop.estimatedChargeTimeMinutes)} min</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {result && (
          <div className="lg:col-span-2 animate-fade-in-up animate-stagger-2">
            <Card className="p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Route Map</h2>
              <div className="h-[400px] rounded-xl overflow-hidden border border-gray-200">
                <StationMap
                  stations={[]}
                  center={[Number(form.startLatitude) || 20.5937, Number(form.startLongitude) || 78.9629]}
                  zoom={6}
                  showUserLocation={false}
                  className="h-full w-full relative"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.stops.map((stop, i) => (
                  <span key={i} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                    stop.type === 'START' ? 'bg-blue-100 text-blue-700' :
                    stop.type === 'DESTINATION' ? 'bg-red-100 text-red-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {i + 1}. {stop.type === 'START' ? 'Start' : stop.type === 'DESTINATION' ? 'End' : stop.stationName}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
