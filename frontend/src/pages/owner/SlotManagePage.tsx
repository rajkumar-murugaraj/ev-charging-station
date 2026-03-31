import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSlots, useCreateSlot, useDeleteSlot } from '../../hooks/useSlots';
import { useStation } from '../../hooks/useStations';
import { ChargerType } from '../../types';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { TrashIcon, PlusIcon, BoltIcon, XMarkIcon } from '@heroicons/react/24/outline';

const STATUS_DOT: Record<string, string> = {
  AVAILABLE: 'bg-emerald-500',
  OCCUPIED: 'bg-red-500',
  MAINTENANCE: 'bg-amber-500',
};

const CHARGER_ICON_BG: Record<string, string> = {
  AC_SLOW: 'bg-blue-50 text-blue-600',
  AC_FAST: 'bg-emerald-50 text-emerald-600',
  DC_FAST: 'bg-amber-50 text-amber-600',
};

export default function SlotManagePage() {
  const { id } = useParams<{ id: string }>();
  const stationId = Number(id);
  const { data: station } = useStation(stationId);
  const { data: slots, isLoading } = useSlots(stationId);
  const createSlot = useCreateSlot(stationId);
  const deleteSlot = useDeleteSlot(stationId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ slotNumber: '', chargerType: ChargerType.AC_FAST, pricePerHour: '' });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createSlot.mutate(
      { slotNumber: form.slotNumber, chargerType: form.chargerType, pricePerHour: Number(form.pricePerHour) },
      { onSuccess: () => { setShowForm(false); setForm({ slotNumber: '', chargerType: ChargerType.AC_FAST, pricePerHour: '' }); } }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Slots</h1>
          {station && (
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              {station.name}
              {slots && <span className="ml-2"><Badge color="blue">{slots.length} slot{slots.length !== 1 ? 's' : ''}</Badge></span>}
            </p>
          )}
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <><XMarkIcon className="h-4 w-4 mr-1" />Close</> : <><PlusIcon className="h-4 w-4 mr-1" />Add Slot</>}
        </Button>
      </div>

      {/* Add Slot Form */}
      {showForm && (
        <Card variant="elevated" className="p-6 mb-6 animate-scale-in border-l-4 border-emerald-500">
          <h3 className="font-bold text-gray-900 mb-4">New Slot</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Slot Number" value={form.slotNumber} onChange={(e) => setForm({ ...form, slotNumber: e.target.value })} required placeholder="e.g., A1" />
            <Select
              label="Charger Type"
              value={form.chargerType}
              onChange={(e) => setForm({ ...form, chargerType: e.target.value as ChargerType })}
              options={[
                { value: ChargerType.AC_SLOW, label: 'AC Slow (7 kW)' },
                { value: ChargerType.AC_FAST, label: 'AC Fast (22 kW)' },
                { value: ChargerType.DC_FAST, label: 'DC Fast (50 kW)' },
              ]}
            />
            <Input label="Price/hr (₹)" type="number" step="0.01" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: e.target.value })} required />
            <div className="sm:col-span-3 flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" loading={createSlot.isPending}>Create Slot</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? <Spinner /> : (
        <>
          {slots && slots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {slots.map((slot, i) => (
                <Card key={slot.id} variant="elevated" className={`p-5 group animate-fade-in-up animate-stagger-${Math.min(i + 1, 6)}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${CHARGER_ICON_BG[slot.chargerType] || 'bg-gray-50 text-gray-600'}`}>
                        <BoltIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">Slot {slot.slotNumber}</p>
                        <p className="text-xs text-gray-500">{slot.chargerType.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteSlot.mutate(slot.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-50"
                    >
                      <TrashIcon className="h-4 w-4 text-red-500" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${STATUS_DOT[slot.status] || 'bg-gray-400'}`} />
                      <span className="text-xs font-medium text-gray-600">{slot.status}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{'\u20B9'}{slot.pricePerHour.toFixed(2)}/hr</span>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card variant="elevated" className="p-12 text-center animate-fade-in-up">
              <BoltIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No slots yet. Add your first slot above.</p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
