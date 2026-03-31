import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStation } from '../../hooks/useStations';
import { stationsApi } from '../../api/stations';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import StationMap from '../../components/station/StationMap';
import { MapPinIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

// Reverse geocode using OpenStreetMap Nominatim (free, no API key)
async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    if (data.display_name) {
      // Build a cleaner address from parts
      const a = data.address || {};
      const parts = [
        a.road || a.pedestrian || a.neighbourhood || '',
        a.suburb || a.village || a.town || '',
        a.city || a.county || '',
        a.state || '',
        a.postcode || '',
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(', ') : data.display_name;
    }
    return '';
  } catch {
    return '';
  }
}

export default function StationManagePage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existing } = useStation(Number(id));
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [form, setForm] = useState({
    name: '', address: '', latitude: '', longitude: '',
    amenities: '', openingTime: '', closingTime: '',
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name, address: existing.address,
        latitude: String(existing.latitude), longitude: String(existing.longitude),
        amenities: existing.amenities || '', openingTime: existing.openingTime || '', closingTime: existing.closingTime || '',
      });
    }
  }, [existing]);

  const update = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));

  // Fetch address for given coordinates and update form
  const fillAddress = async (lat: number, lng: number) => {
    setGeocoding(true);
    const address = await reverseGeocode(lat, lng);
    if (address) {
      setForm((p) => ({ ...p, address }));
    }
    setGeocoding(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((p) => ({
          ...p,
          latitude: String(latitude),
          longitude: String(longitude),
        }));
        setLocating(false);
        toast.success('Location updated');
        fillAddress(latitude, longitude);
      },
      (err) => {
        toast.error('Failed to get location: ' + err.message);
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleMapSelect = (lat: number, lng: number) => {
    setForm((p) => ({
      ...p,
      latitude: String(lat.toFixed(6)),
      longitude: String(lng.toFixed(6)),
    }));
    fillAddress(lat, lng);
  };

  const mapCenter: [number, number] | undefined =
    form.latitude && form.longitude
      ? [Number(form.latitude), Number(form.longitude)]
      : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name, address: form.address,
      latitude: Number(form.latitude), longitude: Number(form.longitude),
      amenities: form.amenities || undefined,
      openingTime: form.openingTime || undefined, closingTime: form.closingTime || undefined,
    };
    try {
      if (isEdit) {
        await stationsApi.update(Number(id), payload);
        toast.success('Station updated');
      } else {
        await stationsApi.create(payload);
        toast.success('Station created');
      }
      navigate('/owner/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save station');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 animate-fade-in-up">{isEdit ? 'Edit' : 'Create'} Station</h1>
      <Card className="p-6 animate-fade-in-up animate-stagger-1">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Station Name" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <div className="relative">
            <Input label="Address" value={form.address} onChange={(e) => update('address', e.target.value)} required placeholder={geocoding ? 'Fetching address...' : 'Enter address or pick on map'} />
            {geocoding && (
              <div className="absolute right-3 top-9">
                <svg className="animate-spin h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            )}
          </div>
          {/* Location section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Location</label>
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors disabled:opacity-50"
              >
                {locating ? (
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <MapPinIcon className="h-4 w-4" />
                )}
                {locating ? 'Getting location...' : 'Use My Current Location'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input label="Latitude" type="number" step="any" value={form.latitude} onChange={(e) => update('latitude', e.target.value)} required />
              <Input label="Longitude" type="number" step="any" value={form.longitude} onChange={(e) => update('longitude', e.target.value)} required />
            </div>

            {/* Interactive map picker */}
            <div>
              <p className="text-xs text-gray-500 mb-2">Click on the map to set location — address will auto-fill</p>
              <StationMap
                stations={[]}
                center={mapCenter || [20.5937, 78.9629]}
                zoom={mapCenter ? 15 : 5}
                selectable
                onLocationSelect={handleMapSelect}
                selectedPosition={mapCenter}
                darkMode={false}
                className="h-[300px] rounded-xl overflow-hidden border border-gray-200 shadow-md relative"
              />
            </div>
          </div>
          <Input label="Amenities" value={form.amenities} onChange={(e) => update('amenities', e.target.value)} placeholder="WiFi, Restrooms, Cafe..." />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Opening Time" type="time" value={form.openingTime} onChange={(e) => update('openingTime', e.target.value)} />
            <Input label="Closing Time" type="time" value={form.closingTime} onChange={(e) => update('closingTime', e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={saving}>{isEdit ? 'Update' : 'Create'} Station</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
