import { BoltIcon, StopIcon } from '@heroicons/react/24/outline';
import { useActiveSessions, useStopSession } from '../../hooks/useSessions';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function ChargingSessionPage() {
  const { data: sessions, isLoading } = useActiveSessions();
  const stop = useStopSession();

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <BoltIcon className="h-7 w-7 text-yellow-500" />
        <h1 className="text-2xl font-bold text-gray-900">Active Charging Sessions</h1>
      </div>

      {(!sessions || sessions.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <BoltIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No active charging sessions.</p>
        </div>
      ) : (
        <div className="grid gap-6 animate-fade-in-up animate-stagger-1">
          {sessions.map(s => {
            const progress = s.targetBatteryPercent > s.startBatteryPercent
              ? ((s.currentBatteryPercent - s.startBatteryPercent) / (s.targetBatteryPercent - s.startBatteryPercent)) * 100
              : 0;
            return (
              <div key={s.id} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{s.stationName}</h3>
                    <p className="text-sm text-gray-500">Slot {s.slotNumber}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full animate-pulse">CHARGING</span>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Battery</span>
                    <span className="font-semibold">{s.currentBatteryPercent?.toFixed(0)}% / {s.targetBatteryPercent}%</span>
                  </div>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, progress)}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Energy Delivered</p>
                    <p className="text-lg font-bold text-gray-900">{s.energyDeliveredKwh?.toFixed(1)} kWh</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Cost So Far</p>
                    <p className="text-lg font-bold text-gray-900">{'\u20B9'}{s.costAccumulated?.toFixed(2)}</p>
                  </div>
                </div>

                <button onClick={() => stop.mutate(s.id, { onSuccess: () => toast.success('Charging stopped') })}
                  disabled={stop.isPending}
                  className="w-full py-3 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  <StopIcon className="h-4 w-4" /> Stop Charging
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
