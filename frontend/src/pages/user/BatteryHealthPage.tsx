import { useState } from 'react';
import { useBatteryHealth } from '../../hooks/useAI';
import { BatteryHealthRequest, BatteryHealthResponse } from '../../types';
import {
  BoltIcon,
  HeartIcon,
  LightBulbIcon,
  ChartBarIcon,
  SparklesIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

const CHARGING_FREQUENCIES = ['Daily', 'Every 2-3 days', 'Weekly', 'Rarely'];

const healthColor: Record<string, string> = {
  EXCELLENT: 'text-emerald-600',
  GOOD: 'text-green-600',
  FAIR: 'text-amber-600',
  POOR: 'text-red-600',
};

const healthBg: Record<string, string> = {
  EXCELLENT: 'bg-emerald-50 border-emerald-200',
  GOOD: 'bg-green-50 border-green-200',
  FAIR: 'bg-amber-50 border-amber-200',
  POOR: 'bg-red-50 border-red-200',
};

export default function BatteryHealthPage() {
  const mutation = useBatteryHealth();
  const [result, setResult] = useState<BatteryHealthResponse | null>(null);
  const [form, setForm] = useState<BatteryHealthRequest>({
    vehicleModel: '',
    currentBatteryPercent: 80,
    batteryCapacityKwh: 40,
    currentTemperatureCelsius: 30,
    chargingFrequency: 'Every 2-3 days',
    averageDailyKm: 40,
    vehicleAgeMonths: 12,
  });

  const update = (field: keyof BatteryHealthRequest, value: string | number) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicleModel.trim()) return;
    mutation.mutate(form, {
      onSuccess: (data) => setResult(data),
    });
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white">
            <HeartIcon className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-bold text-gray-900">Battery Health Analysis</h1>
        </div>
        <p className="text-gray-500 ml-13">Get AI-powered insights about your EV battery condition and optimization tips.</p>
      </div>

      {!result ? (
        /* Form */
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <BoltIcon className="h-5 w-5 text-emerald-600" />
              Vehicle Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Vehicle Model */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Model *</label>
                <input
                  type="text"
                  required
                  value={form.vehicleModel}
                  onChange={(e) => update('vehicleModel', e.target.value)}
                  placeholder="e.g. Tata Nexon EV, MG ZS EV"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Battery Percent */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Battery %</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.currentBatteryPercent ?? 80}
                    onChange={(e) => update('currentBatteryPercent', Number(e.target.value))}
                    className="flex-1 accent-emerald-600"
                  />
                  <span className="text-sm font-semibold text-gray-900 w-10 text-right">{form.currentBatteryPercent}%</span>
                </div>
              </div>

              {/* Battery Capacity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Battery Capacity (kWh)</label>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={form.batteryCapacityKwh ?? ''}
                  onChange={(e) => update('batteryCapacityKwh', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Temperature (°C)</label>
                <input
                  type="number"
                  min={-20}
                  max={60}
                  value={form.currentTemperatureCelsius ?? ''}
                  onChange={(e) => update('currentTemperatureCelsius', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Daily KM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Average Daily Distance (km)</label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={form.averageDailyKm ?? ''}
                  onChange={(e) => update('averageDailyKm', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Vehicle Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Age (months)</label>
                <input
                  type="number"
                  min={0}
                  max={240}
                  value={form.vehicleAgeMonths ?? ''}
                  onChange={(e) => update('vehicleAgeMonths', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Charging Frequency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Charging Frequency</label>
                <select
                  value={form.chargingFrequency ?? ''}
                  onChange={(e) => update('chargingFrequency', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                >
                  {CHARGING_FREQUENCIES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending || !form.vehicleModel.trim()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-shadow disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {mutation.isPending ? (
              <>
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <SparklesIcon className="h-4 w-4" />
                Analyze Battery Health
              </>
            )}
          </button>

          {mutation.isError && (
            <p className="text-sm text-red-600 text-center">Something went wrong. Please try again.</p>
          )}
        </form>
      ) : (
        /* Results */
        <div className="space-y-6 animate-fade-in-up">
          {/* Health Score */}
          <div className={`rounded-2xl border p-6 ${healthBg[result.healthStatus] || 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <HeartIcon className="h-5 w-5" />
                Battery Health Score
              </h2>
              <button onClick={handleReset} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
                <ArrowPathIcon className="h-4 w-4" /> New Analysis
              </button>
            </div>
            <div className="flex items-end gap-4">
              <span className={`text-5xl font-bold ${healthColor[result.healthStatus] || 'text-gray-900'}`}>
                {result.estimatedBatteryHealth}%
              </span>
              <span className={`text-lg font-semibold mb-1 ${healthColor[result.healthStatus] || 'text-gray-600'}`}>
                {result.healthStatus}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">{result.vehicleModel}</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500 mb-1">Optimal Charge Range</p>
              <p className="text-lg font-bold text-gray-900">{result.optimalChargeRange}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500 mb-1">Recommended Charger</p>
              <p className="text-lg font-bold text-gray-900">{result.recommendedChargerType}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500 mb-1">Charging Habit</p>
              <p className="text-lg font-bold text-gray-900">{result.chargingPattern.chargingHabit}</p>
            </div>
          </div>

          {/* Charging Pattern */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <ChartBarIcon className="h-5 w-5 text-emerald-600" />
              Charging Pattern
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-500">Total Charges</p>
                <p className="text-lg font-bold text-gray-900">{result.chargingPattern.totalCharges}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Most Used Charger</p>
                <p className="text-lg font-bold text-gray-900">{result.chargingPattern.mostUsedChargerType}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Avg Charge Amount</p>
                <p className="text-lg font-bold text-gray-900">{result.chargingPattern.averageChargeAmount} kWh</p>
              </div>
            </div>
          </div>

          {/* Tips */}
          {result.tips.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <LightBulbIcon className="h-5 w-5 text-amber-500" />
                Optimization Tips
              </h3>
              <ul className="space-y-3">
                {result.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-gray-700">{tip}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Analysis */}
          {result.aiAnalysis && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
              <h3 className="font-semibold text-blue-900 flex items-center gap-2 mb-2">
                <SparklesIcon className="h-5 w-5" />
                AI Analysis
              </h3>
              <p className="text-sm text-blue-800 leading-relaxed">{result.aiAnalysis}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
