import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { User, Phone, MapPin, Calendar, Heart, ShieldCheck, Check } from 'lucide-react';

export default function DonorProfile() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    mobile_number: '',
    city: '',
    area: '',
    blood_group: 'O',
    rh_factor: '+',
    last_donation_date: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDonorProfile();
        setProfile(data);
        setFormData({
          full_name: data.full_name || '',
          mobile_number: data.mobile_number || '',
          city: data.city || 'Chennai',
          area: data.area || '',
          blood_group: data.blood_group || 'O',
          rh_factor: data.rh_factor || '+',
          last_donation_date: data.last_donation_date || ''
        });
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await api.updateDonorProfile(formData);
      setProfile(updated);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          My Donor Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your blood information and local community service area
        </p>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <Card className="p-6 bg-gradient-to-r from-rose-50/50 to-white border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-rose-600/20">
            {profile?.blood_group}{profile?.rh_factor}
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900">{profile?.full_name}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile?.area}, {profile?.city}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={profile?.is_available ? 'emerald' : 'neutral'} size="sm">
                {profile?.is_available ? 'Active & Available' : 'Paused / Unavailable'}
              </Badge>
              <Badge variant="blue" size="sm">Voluntary Community Donor</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Form */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
            Edit Information
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              required
              icon={User}
            />
            <Input
              label="Mobile Number"
              name="mobile_number"
              value={formData.mobile_number}
              onChange={handleChange}
              required
              icon={Phone}
              helperText="Encrypted & protected by consent workflow"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Blood Group"
              name="blood_group"
              value={formData.blood_group}
              onChange={handleChange}
              options={['O', 'A', 'B', 'AB']}
            />
            <Select
              label="Rh Factor"
              name="rh_factor"
              value={formData.rh_factor}
              onChange={handleChange}
              options={[{ value: '+', label: 'Rh Positive (+)' }, { value: '-', label: 'Rh Negative (-)' }]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              icon={MapPin}
            />
            <Input
              label="Area / Neighborhood"
              name="area"
              value={formData.area}
              onChange={handleChange}
              required
              icon={MapPin}
            />
            <Input
              label="Last Donation Date"
              type="date"
              name="last_donation_date"
              value={formData.last_donation_date}
              onChange={handleChange}
              icon={Calendar}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={saving}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Privacy Guarantee */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Your personal details are strictly protected. Healthcare facilities can only view your blood group, service area, and coordination compatibility. Phone numbers are revealed exclusively when you give explicit permission.
        </p>
      </div>

    </div>
  );
}
