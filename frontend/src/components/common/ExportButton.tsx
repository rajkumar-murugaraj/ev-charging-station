import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

function downloadBlob(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportButton({ onClick, label = 'Export', loading = false }: { onClick: () => Promise<any>; label?: string; loading?: boolean }) {
  const handleClick = async () => {
    try {
      const res = await onClick();
      const blob = res.data instanceof Blob ? res.data : new Blob([res.data]);
      const contentDisp = res.headers?.['content-disposition'] || '';
      const match = contentDisp.match(/filename=(.+)/);
      downloadBlob(blob, match ? match[1] : 'export');
      toast.success('Downloaded!');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <button onClick={handleClick} disabled={loading}
      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
      <ArrowDownTrayIcon className="h-4 w-4" /> {label}
    </button>
  );
}
