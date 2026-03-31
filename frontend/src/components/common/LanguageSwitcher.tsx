import { GlobeAltIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
];

export default function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => localStorage.getItem('locale') || 'en');

  const change = (code: string) => {
    setCurrent(code);
    localStorage.setItem('locale', code);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
        <GlobeAltIcon className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border p-2 z-40 w-36">
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={() => change(l.code)}
              className={`block w-full text-left px-3 py-1.5 text-sm rounded-lg ${current === l.code ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
