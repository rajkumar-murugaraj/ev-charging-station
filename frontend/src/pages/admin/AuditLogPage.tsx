import { useState } from 'react';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { useAuditLogs } from '../../hooks/useAdmin';
import Spinner from '../../components/ui/Spinner';

export default function AuditLogPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useAuditLogs(page);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <ClipboardDocumentListIcon className="h-7 w-7 text-gray-600" />
        <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden shadow-sm animate-fade-in-up animate-stagger-1">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Time</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">User</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Entity</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Details</th>
            </tr>
          </thead>
          <tbody>
            {data?.content?.map((log, i) => (
              <tr key={log.id} className={`border-b last:border-0 hover:bg-gray-50 transition-colors animate-fade-in-up animate-stagger-${Math.min(i + 2, 6)}`}>
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-900">{log.userName || '-'}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">{log.action}</span></td>
                <td className="px-4 py-3 text-gray-600">{log.entityType} #{log.entityId}</td>
                <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4 animate-fade-in-up animate-stagger-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50 hover:bg-gray-50 transition-colors">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-600">{page + 1} / {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}
