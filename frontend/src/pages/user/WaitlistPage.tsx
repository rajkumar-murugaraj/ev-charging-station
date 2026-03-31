import { ClockIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useMyWaitlist, useLeaveWaitlist } from '../../hooks/useWaitlist';
import Spinner from '../../components/ui/Spinner';
import { Link } from 'react-router-dom';

export default function WaitlistPage() {
  const { data: entries, isLoading } = useMyWaitlist();
  const leave = useLeaveWaitlist();

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <ClockIcon className="h-7 w-7 text-amber-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Waitlist</h1>
      </div>

      {(!entries || entries.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <ClockIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">You're not on any waitlists.</p>
          <Link to="/stations" className="text-emerald-600 text-sm mt-2 inline-block hover:underline">Browse Stations</Link>
        </div>
      ) : (
        <div className="grid gap-4 animate-fade-in-up animate-stagger-1">
          {entries.map(e => (
            <div key={e.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
              <div>
                <Link to={`/stations/${e.stationId}`} className="font-semibold text-gray-900 hover:text-emerald-600">{e.stationName}</Link>
                <div className="flex gap-4 mt-1 text-sm text-gray-500">
                  {e.chargerType && <span>{e.chargerType.replace('_', ' ')}</span>}
                  <span className="font-medium text-amber-600">Position: #{e.position}</span>
                  <span>{e.status}</span>
                </div>
              </div>
              <button onClick={() => leave.mutate(e.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
