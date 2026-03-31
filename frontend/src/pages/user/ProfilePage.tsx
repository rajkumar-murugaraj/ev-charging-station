import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import client from '../../api/client';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await client.put('/api/users/profile', { name, phone: phone || undefined });
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally { setSaving(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      await client.put('/api/users/change-password', { currentPassword, newPassword });
      toast.success('Password changed');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setChangingPw(false); }
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-emerald-500/30">
              {initial}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
              <p className="text-gray-400 text-sm">{user?.email}</p>
              <span className="inline-flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
                <ShieldCheckIcon className="h-3.5 w-3.5" /> {user?.role}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="elevated" className="p-6 animate-fade-in-up animate-stagger-1">
          <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-emerald-600" /> Personal Info
          </h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm text-gray-500">
                <EnvelopeIcon className="h-4 w-4" /> {user?.email}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm text-gray-500">
                <ShieldCheckIcon className="h-4 w-4" /> {user?.role}
              </div>
            </div>
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
            <Button type="submit" loading={saving} className="w-full">Save Changes</Button>
          </form>
        </Card>

        <Card variant="elevated" className="p-6 animate-fade-in-up animate-stagger-2">
          <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
            <LockClosedIcon className="h-5 w-5 text-amber-600" /> Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input label="Current Password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            <Input label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required placeholder="Min 6 characters" />
            <Button type="submit" loading={changingPw} className="w-full">Change Password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
