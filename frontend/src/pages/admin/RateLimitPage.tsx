import { ShieldExclamationIcon } from '@heroicons/react/24/outline';

export default function RateLimitPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <ShieldExclamationIcon className="h-7 w-7 text-red-600" />
        <h1 className="text-2xl font-bold text-gray-900">API Rate Limits</h1>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm animate-fade-in-up animate-stagger-1">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors animate-fade-in-up animate-stagger-2">
            <p className="text-xs text-gray-500">Auth Rate Limit</p>
            <p className="text-xl font-bold text-gray-900">10 req/min</p>
            <p className="text-xs text-gray-400">per IP address</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors animate-fade-in-up animate-stagger-3">
            <p className="text-xs text-gray-500">API Rate Limit</p>
            <p className="text-xl font-bold text-gray-900">100 req/min</p>
            <p className="text-xs text-gray-400">per authenticated user</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors animate-fade-in-up animate-stagger-4">
            <p className="text-xs text-gray-500">Strategy</p>
            <p className="text-xl font-bold text-gray-900">Bucket4j</p>
            <p className="text-xs text-gray-400">token bucket algorithm</p>
          </div>
        </div>
        <p className="text-sm text-gray-500 animate-fade-in-up animate-stagger-5">Rate limit monitoring is available via Spring Actuator metrics endpoint at <code className="bg-gray-100 px-1 rounded">/actuator/metrics</code>.</p>
      </div>
    </div>
  );
}
