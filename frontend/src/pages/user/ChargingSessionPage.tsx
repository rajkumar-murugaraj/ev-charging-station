import { BoltIcon, StopIcon, ClockIcon } from '@heroicons/react/24/outline';
import { useActiveSessions, useStopSession } from '../../hooks/useSessions';
import { useSessionProgress } from '../../hooks/useSessionProgress';
import { ChargingSessionResponse } from '../../types/session';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

function SessionCard({ session }: { session: ChargingSessionResponse }) {
  const progress = useSessionProgress(session.status === 'CHARGING' ? session.id : undefined);
  const stop = useStopSession();

  const currentBattery = progress?.currentBatteryPercent ?? session.currentBatteryPercent;
  const targetBattery = progress?.targetBatteryPercent ?? session.targetBatteryPercent;
  const energy = progress?.energyDeliveredKwh ?? session.energyDeliveredKwh;
  const cost = progress?.costAccumulated ?? session.costAccumulated;
  const eta = progress?.estimatedMinutesRemaining ?? null;
  const status = progress?.status ?? session.status;

  const range = targetBattery - session.startBatteryPercent;
  const filled = currentBattery - session.startBatteryPercent;
  const pct = range > 0 ? Math.min(100, (filled / range) * 100) : 0;

  const circumference = 2 * Math.PI * 54;
  const strokeOffset = circumference - (pct / 100) * circumference;

  const isCompleted = status === 'COMPLETED' || status === 'STOPPED';

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="font-semibold text-gray-900 text-lg">{session.stationName}</h3>
          <p className="text-sm text-gray-500">Slot {session.slotNumber}</p>
        </div>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
          isCompleted
            ? 'bg-gray-100 text-gray-600'
            : 'bg-green-100 text-green-700 animate-pulse'
        }`}>
          {status}
        </span>
      </div>

      {/* Circular Battery Gauge */}
      <div className="flex items-center gap-6 mb-5">
        <div className="relative w-32 h-32 flex-shrink-0">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="54" fill="none"
              stroke="url(#batteryGradient)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              className="transition-all duration-1000 ease-out"
            />
            <defs>
              <linearGradient id="batteryGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-gray-900">{currentBattery?.toFixed(0)}%</span>
            <span className="text-xs text-gray-500">Battery</span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {/* ETA */}
          {!isCompleted && eta !== null && (
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500">Time Remaining</p>
                <p className="text-sm font-semibold text-gray-900">
                  {eta < 1 ? 'Almost done!' : `${Math.floor(eta)} min`}
                </p>
              </div>
            </div>
          )}
          {isCompleted && (
            <div className="flex items-center gap-2">
              <BoltIcon className="h-4 w-4 text-green-500" />
              <p className="text-sm font-semibold text-green-700">Charging Complete</p>
            </div>
          )}

          {/* Target */}
          <div>
            <p className="text-xs text-gray-500">Target</p>
            <p className="text-sm font-semibold text-gray-900">{targetBattery}%</p>
          </div>

          {/* Linear progress bar */}
          <div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {session.startBatteryPercent?.toFixed(0)}% → {targetBattery}%
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500">Energy Delivered</p>
          <p className="text-lg font-bold text-gray-900">
            {energy?.toFixed(1)} <span className="text-sm font-normal text-gray-500">kWh</span>
          </p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500">Cost So Far</p>
          <p className="text-lg font-bold text-gray-900">
            {'\u20B9'}{typeof cost === 'number' ? cost.toFixed(2) : Number(cost).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Stop Button */}
      {!isCompleted && (
        <button
          onClick={() => stop.mutate(session.id, { onSuccess: () => toast.success('Charging stopped') })}
          disabled={stop.isPending}
          className="w-full py-3 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
        >
          <StopIcon className="h-4 w-4" /> Stop Charging
        </button>
      )}
    </div>
  );
}

export default function ChargingSessionPage() {
  const { data: sessions, isLoading } = useActiveSessions();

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
          {sessions.map(s => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      )}
    </div>
  );
}
