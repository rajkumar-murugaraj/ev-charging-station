import { useState } from 'react';
import { WrenchScrewdriverIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useParams } from 'react-router-dom';
import { useStationTickets, useCreateTicket, useUpdateTicketStatus } from '../../hooks/useMaintenance';
import { TicketPriority } from '../../types/maintenance';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = { OPEN: 'bg-red-100 text-red-700', IN_PROGRESS: 'bg-amber-100 text-amber-700', RESOLVED: 'bg-green-100 text-green-700', CLOSED: 'bg-gray-100 text-gray-600' };
const priorityColors: Record<string, string> = { LOW: 'text-blue-600', MEDIUM: 'text-amber-600', HIGH: 'text-orange-600', CRITICAL: 'text-red-600' };

export default function MaintenancePage() {
  const { id } = useParams();
  const stationId = Number(id);
  const [page] = useState(0);
  const { data, isLoading } = useStationTickets(stationId, page);
  const createTicket = useCreateTicket();
  const updateStatus = useUpdateTicketStatus();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', slotId: undefined as number | undefined, priority: 'MEDIUM' as TicketPriority });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createTicket.mutate({ stationId, ...form }, { onSuccess: () => { setShowForm(false); toast.success('Ticket created'); } });
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <WrenchScrewdriverIcon className="h-7 w-7 text-orange-600" />
          <h1 className="text-2xl font-bold text-gray-900">Maintenance Tickets</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm">
          <PlusIcon className="h-4 w-4" /> New Ticket
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border p-5 mb-6 space-y-4">
          <input required value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="Title *" className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Description" rows={3} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          <select value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value as TicketPriority}))} className="px-4 py-2.5 rounded-xl border text-sm bg-white">
            <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option>
          </select>
          <div className="flex gap-2">
            <button type="submit" disabled={createTicket.isPending} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm disabled:opacity-50">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 border rounded-xl text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-4 animate-fade-in-up animate-stagger-2">
        {data?.content?.map(t => (
          <div key={t.id} className="bg-white rounded-xl border p-5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">{t.title}</h3>
                {t.slotNumber && <p className="text-xs text-gray-500">Slot: {t.slotNumber}</p>}
                {t.description && <p className="text-sm text-gray-600 mt-1">{t.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold ${priorityColors[t.priority]}`}>{t.priority}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[t.status]}`}>{t.status.replace('_', ' ')}</span>
              </div>
            </div>
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
              <span className="text-xs text-gray-500">By {t.reportedByName} - {new Date(t.createdAt).toLocaleDateString()}</span>
              {t.status !== 'CLOSED' && t.status !== 'RESOLVED' && (
                <div className="flex gap-1">
                  {t.status === 'OPEN' && <button onClick={() => updateStatus.mutate({ id: t.id, status: 'IN_PROGRESS' })} className="text-xs px-3 py-1 bg-amber-100 text-amber-700 rounded-full hover:bg-amber-200">Start</button>}
                  {t.status === 'IN_PROGRESS' && <button onClick={() => updateStatus.mutate({ id: t.id, status: 'RESOLVED' })} className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200">Resolve</button>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
