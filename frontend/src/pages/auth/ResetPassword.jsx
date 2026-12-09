import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { api } from '../../services/api';
import { Mail, Lock, Phone, FileCheck, AlertCircle, CheckCircle2, User, Building2 } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'HOSPITAL' ? 'HOSPITAL' : 'DONOR';

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [verificationValue, setVerificationValue] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const isHospital = role === 'HOSPITAL';

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setVerificationValue('');
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.resetPassword({
        role,
        email,
        verification_value: verificationValue,
        new_password: newPassword
      });
      setSuccess(res.message || 'New password created successfully. You can now sign in.');
      setVerificationValue('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Create New Password
          </h2>
          <p className="text-xs text-slate-500">
            Verify your registered account details to set a new password
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => handleRoleSwitch('DONOR')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !isHospital
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Donor</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch('HOSPITAL')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isHospital
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Hospital</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{success}</span>
            </div>
            <div>
              <Link
                to={isHospital ? '/login/hospital' : '/login/donor'}
                className={`font-bold underline ${isHospital ? 'text-blue-700' : 'text-rose-700'}`}
              >
                Go to {isHospital ? 'Hospital Sign In' : 'Donor Sign In'}
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={isHospital ? 'Official Facility Email' : 'Registered Email'}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={isHospital ? 'transfusion@cityhospital.org' : 'you@domain.com'}
            icon={Mail}
          />

          <Input
            label={isHospital ? 'State Medical / License Number' : 'Registered Mobile Number'}
            type={isHospital ? 'text' : 'tel'}
            value={verificationValue}
            onChange={(e) => setVerificationValue(e.target.value)}
            required
            placeholder={isHospital ? 'TN-MED-CHN-2024-XXXX' : '+91 98401 23456'}
            icon={isHospital ? FileCheck : Phone}
          />

          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="Minimum 6 characters"
            icon={Lock}
          />

          <Input
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="Re-enter new password"
            icon={Lock}
          />

          <Button
            type="submit"
            variant={isHospital ? 'secondary' : 'primary'}
            size="lg"
            className="w-full mt-2"
            loading={loading}
          >
            Create New Password
          </Button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Remembered your password?{' '}
          <Link
            to={isHospital ? '/login/hospital' : '/login/donor'}
            className={`font-bold ${isHospital ? 'text-blue-600 hover:text-blue-700' : 'text-rose-600 hover:text-rose-700'}`}
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
