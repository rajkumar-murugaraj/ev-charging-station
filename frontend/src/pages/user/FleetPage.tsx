import { useState } from 'react';
import { TruckIcon, PlusIcon, BoltIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { useMyVehicles, useCreateVehicle, useDeleteVehicle } from '../../hooks/useVehicles';
import { useMyBookings } from '../../hooks/useBookings';
import { VehicleRequest } from '../../types';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function FleetPage() {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<VehicleRequest>({ model: '' });

  const { data: vehicles, isLoading: loadingVehicles } = useMyVehicles();
  const { data: bookingsPage, isLoading: loadingBookings } = useMyBookings(0, 50);
  const createVehicle = useCreateVehicle();
  const deleteVehicle = useDeleteVehicle();

  const bookings = bookingsPage?.content ?? [];

  const handleAdd = async () => {
    if (!form.model.trim()) { toast.error('Vehicle model is required'); return; }
    createVehicle.mutate(form, {
      onSuccess: () => { toast.success('Vehicle added'); setShowAdd(false); setForm({ model: '' }); },
      onError: () => toast.error('Failed to add vehicle'),
    });
  };

  const handleDelete = (id: number) => {
    deleteVehicle.mutate(id, {
      onSuccess: () => toast.success('Vehicle removed'),
      onError: () => toast.error('Failed to remove vehicle'),
    });
  };

  if (loadingVehicles || loadingBookings) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <TruckIcon className="h-7 w-7 text-emerald-600" />
            Fleet Management
          </h1>
          <p className="text-gray-500 mt-1">Manage your vehicles and track charging history</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors text-sm font-medium"
        >
          <PlusIcon className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* Add Vehicle Form */}
      {showAdd && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-900">Add New Vehicle</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Model *</label>
              <input
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="e.g. Tesla Model 3"
                value={form.model}
                onChange={e => setForm(f => ({ ...f, model: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">License Plate</label>
              <input
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="e.g. KA01AB1234"
                value={form.licensePlate || ''}
                onChange={e => setForm(f => ({ ...f, licensePlate: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Battery Capacity (kWh)</label>
              <input
                type="number"
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="e.g. 75"
                value={form.batteryCapacityKwh || ''}
                onChange={e => setForm(f => ({ ...f, batteryCapacityKwh: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Consumption (kWh/km)</label>
              <input
                type="number"
                step="0.01"
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="e.g. 0.18"
                value={form.consumptionPerKm || ''}
                onChange={e => setForm(f => ({ ...f, consumptionPerKm: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              disabled={createVehicle.isPending}
              className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              {createVehicle.isPending ? 'Saving...' : 'Save Vehicle'}
            </button>
            <button onClick={() => setShowAdd(false)} className="px-5 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Fleet Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in-up animate-stagger-1">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Vehicles</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{vehicles?.length ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Sessions</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{bookings.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Spent</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">
            ₹{bookings.reduce((sum, b) => sum + (b.totalAmount ?? 0), 0).toFixed(0)}
          </p>
        </div>
      </div>

      {/* Vehicle List */}
      <div className="animate-fade-in-up animate-stagger-2">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Vehicles</h2>
        {!vehicles?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-400">
            <TruckIcon className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p>No vehicles added yet. Add your first vehicle above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {vehicles.map(v => (
              <div key={v.id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <TruckIcon className="h-5 w-5 text-emerald-600" />
                    <span className="font-semibold text-gray-900">{v.model}</span>
                    {v.isDefault && (
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">Default</span>
                    )}
                  </div>
                  {v.licensePlate && <p className="text-sm text-gray-500">Plate: {v.licensePlate}</p>}
                  {v.batteryCapacityKwh && (
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <BoltIcon className="h-3.5 w-3.5" />
                      {v.batteryCapacityKwh} kWh battery
                    </p>
                  )}
                  {v.connectorType && <p className="text-sm text-gray-500">Connector: {v.connectorType}</p>}
                </div>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="text-xs text-red-500 hover:text-red-700 transition-colors mt-1"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Bookings */}
      <div className="animate-fade-in-up animate-stagger-3">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <CalendarIcon className="h-5 w-5 text-gray-500" />
          Recent Charging Sessions
        </h2>
        {!bookings.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 text-center text-gray-400">
            No charging sessions yet.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Station</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.slice(0, 10).map(b => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{b.stationName}</td>
                    <td className="px-4 py-3 text-gray-500">{format(new Date(b.startTime), 'dd MMM yyyy')}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        b.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                        b.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{b.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-900 font-medium">₹{b.totalAmount?.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
