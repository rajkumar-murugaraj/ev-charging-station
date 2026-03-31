import { useState } from 'react';
import { TruckIcon, PlusIcon, PencilIcon, TrashIcon, StarIcon } from '@heroicons/react/24/outline';
import { useMyVehicles, useCreateVehicle, useUpdateVehicle, useDeleteVehicle } from '../../hooks/useVehicles';
import { VehicleRequest } from '../../types/vehicle';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const EMPTY: VehicleRequest = { model: '', batteryCapacityKwh: undefined, connectorType: undefined, consumptionPerKm: undefined, licensePlate: '', isDefault: false };

export default function VehiclesPage() {
  const { data: vehicles, isLoading } = useMyVehicles();
  const create = useCreateVehicle();
  const update = useUpdateVehicle();
  const del = useDeleteVehicle();
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<VehicleRequest>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.model.trim()) return;
    if (editing) {
      update.mutate({ id: editing, data: form }, { onSuccess: () => { setEditing(null); setShowForm(false); toast.success('Vehicle updated'); } });
    } else {
      create.mutate(form, { onSuccess: () => { setShowForm(false); setForm(EMPTY); toast.success('Vehicle added'); } });
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <TruckIcon className="h-7 w-7 text-emerald-600" />
          <h1 className="text-2xl font-bold text-gray-900">My Vehicles</h1>
        </div>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY); }} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700">
          <PlusIcon className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 mb-6 space-y-4">
          <h3 className="font-semibold">{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required value={form.model} onChange={e => setForm(f => ({...f, model: e.target.value}))} placeholder="Vehicle Model *" className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
            <input type="number" step="0.1" value={form.batteryCapacityKwh ?? ''} onChange={e => setForm(f => ({...f, batteryCapacityKwh: e.target.value ? Number(e.target.value) : undefined}))} placeholder="Battery Capacity (kWh)" className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
            <select value={form.connectorType ?? ''} onChange={e => setForm(f => ({...f, connectorType: e.target.value as any || undefined}))} className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white">
              <option value="">Connector Type</option>
              <option value="AC_SLOW">AC Slow</option>
              <option value="AC_FAST">AC Fast</option>
              <option value="DC_FAST">DC Fast</option>
            </select>
            <input type="number" step="0.01" value={form.consumptionPerKm ?? ''} onChange={e => setForm(f => ({...f, consumptionPerKm: e.target.value ? Number(e.target.value) : undefined}))} placeholder="Consumption (kWh/km)" className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
            <input value={form.licensePlate ?? ''} onChange={e => setForm(f => ({...f, licensePlate: e.target.value}))} placeholder="License Plate" className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isDefault ?? false} onChange={e => setForm(f => ({...f, isDefault: e.target.checked}))} className="accent-emerald-600" /> Default vehicle</label>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={create.isPending || update.isPending} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700 disabled:opacity-50">{editing ? 'Update' : 'Add'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 border rounded-xl text-sm hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 animate-fade-in-up animate-stagger-1">
        {(!vehicles || vehicles.length === 0) && !showForm && (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <TruckIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No vehicles added yet.</p>
          </div>
        )}
        {vehicles?.map(v => (
          <div key={v.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{v.model}</h3>
                {v.isDefault && <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full"><StarIcon className="h-3 w-3" /> Default</span>}
              </div>
              <div className="flex gap-4 mt-1 text-xs text-gray-500">
                {v.batteryCapacityKwh && <span>{v.batteryCapacityKwh} kWh</span>}
                {v.connectorType && <span>{v.connectorType.replace('_', ' ')}</span>}
                {v.licensePlate && <span>{v.licensePlate}</span>}
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(v.id); setForm({ model: v.model, batteryCapacityKwh: v.batteryCapacityKwh, connectorType: v.connectorType, consumptionPerKm: v.consumptionPerKm, licensePlate: v.licensePlate, isDefault: v.isDefault }); setShowForm(true); }} className="p-2 text-gray-400 hover:text-gray-600"><PencilIcon className="h-4 w-4" /></button>
              <button onClick={() => { if (confirm('Delete this vehicle?')) del.mutate(v.id); }} className="p-2 text-red-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
