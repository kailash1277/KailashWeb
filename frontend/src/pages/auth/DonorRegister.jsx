import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { User, Mail, Phone, Calendar, MapPin, Heart, Lock, AlertCircle, ShieldCheck } from 'lucide-react';

export default function DonorRegister() {
  const { registerDonor } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    mobile_number: '',
    date_of_birth: '',
    gender: 'Prefer not to say',
    blood_group: 'O',
    rh_factor: '+',
    city: 'Chennai',
    area: '',
    last_donation_date: '',
    is_available: true,
    password: '',
    confirm_password: '',
    consent_contact: true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const bloodGroupOptions = [
    { value: 'O', label: 'Blood Group O' },
    { value: 'A', label: 'Blood Group A' },
    { value: 'B', label: 'Blood Group B' },
    { value: 'AB', label: 'Blood Group AB' },
  ];

  const rhOptions = [
    { value: '+', label: 'Rh Positive (+)' },
    { value: '-', label: 'Rh Negative (-)' },
  ];

  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Other', label: 'Other' },
    { value: 'Prefer not to say', label: 'Prefer not to say' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!formData.consent_contact) {
      setError('Please agree to be voluntarily contacted for blood donation needs');
      return;
    }

    setLoading(true);
    try {
      await registerDonor({
        full_name: formData.full_name,
        email: formData.email,
        mobile_number: formData.mobile_number,
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender,
        blood_group: formData.blood_group,
        rh_factor: formData.rh_factor,
        city: formData.city,
        area: formData.area,
        last_donation_date: formData.last_donation_date || null,
        is_available: formData.is_available,
        password: formData.password,
        consent_contact: formData.consent_contact
      });
      navigate('/donor/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Register as a Voluntary Donor
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Your willingness to donate blood can save a life in your local community.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              Personal Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                placeholder="e.g. Karthik Subramanian"
                icon={User}
              />
              <Input
                label="Official / Contact Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="karthik@example.com"
                icon={Mail}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Mobile Phone"
                type="tel"
                name="mobile_number"
                value={formData.mobile_number}
                onChange={handleChange}
                required
                placeholder="+91 98401 23456"
                icon={Phone}
                helperText="Protected by privacy consent"
              />
              <Input
                label="Date of Birth"
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                icon={Calendar}
              />
              <Select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={genderOptions}
              />
            </div>
          </div>

          {/* Section 2: Blood Profile & Location */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              Blood & Service Area Profile
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Blood Group"
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                options={bloodGroupOptions}
              />
              <Select
                label="Rh Factor"
                name="rh_factor"
                value={formData.rh_factor}
                onChange={handleChange}
                options={rhOptions}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder="Chennai"
                icon={MapPin}
              />
              <Input
                label="Area / Neighborhood"
                name="area"
                value={formData.area}
                onChange={handleChange}
                required
                placeholder="e.g. Thousand Lights / Adyar"
                icon={MapPin}
              />
              <Input
                label="Last Blood Donation Date"
                type="date"
                name="last_donation_date"
                value={formData.last_donation_date}
                onChange={handleChange}
                helperText="Leave empty if first-time donor"
              />
            </div>
          </div>

          {/* Section 3: Availability & Security */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              Availability & Security
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Create Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                icon={Lock}
              />
              <Input
                label="Confirm Password"
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                icon={Lock}
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">Initial Availability Status</div>
                <div className="text-[11px] text-slate-500">You can toggle this at any time in your dashboard</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                <span className="ml-2 text-xs font-bold text-slate-700">
                  {formData.is_available ? 'Available' : 'Unavailable'}
                </span>
              </label>
            </div>
          </div>

          {/* Consent Checkbox & Mandatory Medical Disclaimer */}
          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="consent_contact"
                checked={formData.consent_contact}
                onChange={handleChange}
                className="mt-1 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
              />
              <span className="text-xs text-slate-700 leading-normal">
                I voluntarily agree to be contacted about urgent blood donation opportunities matching my profile and location.
              </span>
            </label>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Important Notice:</strong> Registration does not automatically confirm medical eligibility to donate. Final clinical eligibility, crossmatching, and blood safety testing are determined by licensed medical personnel at the donation facility according to regulatory guidance.
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={loading}
          >
            Register Donor Profile
          </Button>

        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            Already registered as a donor?{' '}
            <Link to="/login/donor" className="font-bold text-rose-600 hover:text-rose-700">
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
