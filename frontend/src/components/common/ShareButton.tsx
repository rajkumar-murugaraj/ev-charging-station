import { ShareIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ShareButton({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false);
  const fullUrl = window.location.origin + url;

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title, url: fullUrl }); } catch {}
    } else {
      setOpen(!open);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(fullUrl);
    toast.success('Link copied!');
    setOpen(false);
  };

  return (
    <div className="relative">
      <button onClick={share} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
        <ShareIcon className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border p-3 z-40 w-48 space-y-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(title + ' ' + fullUrl)}`} target="_blank" rel="noreferrer" className="block text-sm text-gray-700 hover:text-green-600 px-2 py-1">WhatsApp</a>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(fullUrl)}`} target="_blank" rel="noreferrer" className="block text-sm text-gray-700 hover:text-blue-500 px-2 py-1">Twitter</a>
          <button onClick={copy} className="block text-sm text-gray-700 hover:text-gray-900 px-2 py-1 w-full text-left">Copy Link</button>
        </div>
      )}
    </div>
  );
}
