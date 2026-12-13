import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/constants';

export default function DonorLogin() {
  const { loginDonor } = useAuth();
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
      await loginDonor(email, password);
      navigate('/donor/dashboard');
    } catch (err) {
      setError(tMessage(err.message) || t('validation.loginFailedDonor'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoDonor = () => {
    setEmail(DEMO_CREDENTIALS.donor.email);
    setPassword(DEMO_CREDENTIALS.donor.password);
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
            {t('auth.donorLoginTitle')}
          </h2>
          <p className="text-xs text-slate-500">
            {t('auth.donorLoginSubtitle')}
          </p>
        </div>

        {/* Demo Fill Helper */}
        <div className="p-3 bg-rose-50/60 border border-rose-100 rounded-2xl flex items-center justify-between gap-2">
          <div className="text-xs text-rose-800">
            <span className="font-bold">{t('auth.demoAccountLabel')}</span> {t('auth.demoDonorLabel')}
          </div>
          <button
            type="button"
            onClick={fillDemoDonor}
            className="text-xs font-bold text-rose-600 hover:text-rose-800 bg-white px-2.5 py-1 rounded-lg border border-rose-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0"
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
            label={t('auth.emailLabel')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@domain.com"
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
            variant="primary"
            size="lg"
            className="w-full mt-2"
            loading={loading}
          >
            {loading ? t('auth.signingIn') : t('auth.signInDonorBtn')}
          </Button>

          <div className="text-end">
            <Link to="/reset-password?role=DONOR" className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline">
              {t('auth.forgotPassword')}
            </Link>
          </div>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-3">
          <p className="text-xs text-slate-600">
            {t('auth.noAccountDonor')}{' '}
            <Link to="/register/donor" className="font-bold text-rose-600 hover:text-rose-700">
              {t('auth.registerAsDonor')}
            </Link>
          </p>
          <div className="text-[11px] text-slate-400">
            {t('auth.areYouHospital')}{' '}
            <Link to="/login/hospital" className="text-slate-700 font-semibold hover:underline">
              {t('auth.hospitalLoginLink')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
