import { useState } from 'react';
import { UsersIcon, ShieldCheckIcon, NoSymbolIcon } from '@heroicons/react/24/outline';
import { useAdminUsers, useUpdateUser } from '../../hooks/useAdmin';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const roleColors: Record<string, string> = { USER: 'bg-blue-100 text-blue-700', STATION_OWNER: 'bg-emerald-100 text-emerald-700', ADMIN: 'bg-purple-100 text-purple-700' };

export default function UserManagementPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useAdminUsers(page, 20, search || undefined);
  const updateUser = useUpdateUser();

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <UsersIcon className="h-7 w-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      </div>

      <div className="mb-4 animate-fade-in-up animate-stagger-1">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} placeholder="Search by name or email..."
          className="w-full max-w-md px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow" />
      </div>

      <div className="bg-white rounded-xl border overflow-hidden shadow-sm animate-fade-in-up animate-stagger-2">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">User</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Joined</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.content?.map(u => (
              <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select value={u.role} onChange={e => updateUser.mutate({ id: u.id, data: { role: e.target.value as any } }, { onSuccess: () => toast.success('Role updated') })}
                    className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${roleColors[u.role] || 'bg-gray-100'}`}>
                    <option value="USER">USER</option>
                    <option value="STATION_OWNER">STATION_OWNER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  {u.banned ? <span className="text-xs text-red-600 font-medium flex items-center gap-1"><NoSymbolIcon className="h-3.5 w-3.5" /> Banned</span>
                    : <span className="text-xs text-green-600 font-medium flex items-center gap-1"><ShieldCheckIcon className="h-3.5 w-3.5" /> Active</span>}
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => updateUser.mutate({ id: u.id, data: { banned: !u.banned, banReason: u.banned ? undefined : 'Admin action' } }, { onSuccess: () => toast.success(u.banned ? 'Unbanned' : 'Banned') })}
                    className={`text-xs px-3 py-1 rounded-full ${u.banned ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                    {u.banned ? 'Unban' : 'Ban'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-600">Page {page + 1} of {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}
