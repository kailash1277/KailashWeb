import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { Mail, Lock, Phone, FileCheck, AlertCircle, CheckCircle2, User, Building2 } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'HOSPITAL' ? 'HOSPITAL' : 'DONOR';
  const { t, tMessage } = useLanguage();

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
      setError(t('validation.passwordMinLength'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t('validation.passwordsNoMatch'));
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
      setSuccess(tMessage(res.message) || t('common.settingsSaved'));
      setVerificationValue('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(tMessage(err.message) || t('validation.resetFailed'));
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
            {t('auth.resetTitle')}
          </h2>
          <p className="text-xs text-slate-500">
            {t('auth.resetSubtitle')}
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
            <span>{t('auth.donorRole')}</span>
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
            <span>{t('auth.hospitalRole')}</span>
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
                {isHospital ? t('auth.goToHospitalSignIn') : t('auth.goToDonorSignIn')}
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={isHospital ? t('auth.officialEmailLabel') : t('auth.registeredEmail')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={isHospital ? 'transfusion@cityhospital.org' : 'you@domain.com'}
            icon={Mail}
          />

          <Input
            label={isHospital ? t('auth.medicalLicense') : t('auth.registeredMobile')}
            type={isHospital ? 'text' : 'tel'}
            value={verificationValue}
            onChange={(e) => setVerificationValue(e.target.value)}
            required
            placeholder={isHospital ? 'MED-REG-2026-XXXX' : '+91 98401 23456'}
            icon={isHospital ? FileCheck : Phone}
          />

          <Input
            label={t('auth.newPassword')}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            showPasswordToggle
            placeholder={t('auth.min6Chars')}
            icon={Lock}
          />

          <Input
            label={t('auth.confirmNewPassword')}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            showPasswordToggle
            placeholder={t('auth.reenterPassword')}
            icon={Lock}
          />

          <Button
            type="submit"
            variant={isHospital ? 'secondary' : 'primary'}
            size="lg"
            className="w-full mt-2"
            loading={loading}
          >
            {t('auth.createNewPasswordBtn')}
          </Button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          {t('auth.rememberedPassword')}{' '}
          <Link
            to={isHospital ? '/login/hospital' : '/login/donor'}
            className={`font-bold ${isHospital ? 'text-blue-600 hover:text-blue-700' : 'text-rose-600 hover:text-rose-700'}`}
          >
            {t('auth.backToSignIn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
