import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/constants';

export default function HospitalLogin() {
  const { loginHospital } = useAuth();
  const { t, tMessage } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginHospital(email, password);
      navigate('/hospital/dashboard');
    } catch (err) {
      setError(tMessage(err.message) || t('validation.loginFailedHospital'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoHospital = () => {
    setEmail(DEMO_CREDENTIALS.hospital.email);
    setPassword(DEMO_CREDENTIALS.hospital.password);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('auth.hospitalLoginTitle')}
          </h2>
          <p className="text-xs text-slate-500">
            {t('auth.hospitalLoginSubtitle')}
          </p>
        </div>

        {/* Demo Fill Helper */}
        <div className="p-3 bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-800/60 rounded-2xl flex items-center justify-between gap-2">
          <div className="text-xs text-blue-900 dark:text-blue-200">
            <span className="font-bold">{t('auth.demoAccountLabel')}</span> {t('auth.demoHospitalLabel')}
          </div>
          <button
            type="button"
            onClick={fillDemoHospital}
            className="text-xs font-bold text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0"
          >
            {t('auth.autoFill')}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('auth.officialEmailLabel')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="transfusion@cityhospital.org"
            icon={Mail}
          />

          <Input
            label={t('auth.passwordLabel')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            showPasswordToggle
            placeholder="••••••••"
            icon={Lock}
          />

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full mt-2"
            loading={loading}
          >
            {loading ? t('auth.signingIn') : t('auth.signInHospitalBtn')}
          </Button>

          <div className="text-end">
            <Link to="/reset-password?role=HOSPITAL" className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              {t('auth.forgotPassword')}
            </Link>
          </div>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-3">
          <p className="text-xs text-slate-600">
            {t('auth.newFacility')}{' '}
            <Link to="/register/hospital" className="font-bold text-blue-600 hover:text-blue-700">
              {t('auth.registerFacilityLink')}
            </Link>
          </p>
          <div className="text-[11px] text-slate-400">
            {t('auth.voluntaryDonor')}{' '}
            <Link to="/login/donor" className="text-rose-600 font-semibold hover:underline">
              {t('auth.donorSignInLink')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
