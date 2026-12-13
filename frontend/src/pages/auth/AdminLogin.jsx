import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Shield, Mail, Lock, AlertCircle, WifiOff, RefreshCw } from 'lucide-react';

export default function AdminLogin() {
  const { loginAdmin, isAuthenticated, isAdmin, user, loading: authLoading } = useAuth();
  const { t, tStatus, tMessage } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const [checkingConnection, setCheckingConnection] = useState(false);
  const [loading, setLoading] = useState(false);

  const verifyBackendConnection = useCallback(async () => {
    setCheckingConnection(true);
    try {
      await api.healthCheck();
      setConnectionError('');
    } catch (err) {
      if (err?.isConnectionError || (err?.status && err.status >= 500)) {
        setConnectionError(
          tMessage(err.message) || t('validation.backendUnreachable')
        );
      }
    } finally {
      setCheckingConnection(false);
    }
  }, [t, tMessage]);

  useEffect(() => {
    verifyBackendConnection();
  }, [verifyBackendConnection]);

  if (!authLoading && isAuthenticated && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      setError(t('validation.enterAdminCredentials'));
      return;
    }

    setLoading(true);
    try {
      await loginAdmin(normalizedEmail, password);
      setConnectionError('');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      if (err?.isConnectionError || (err?.status && err.status >= 500)) {
        setConnectionError(
          tMessage(err.message) || t('validation.backendUnreachable')
        );
        setError('');
      } else {
        setError(tMessage(err.message) || t('validation.loginFailedAdmin'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl">

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-2 border border-purple-100">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('auth.adminTitle')}
          </h2>
          <p className="text-xs text-slate-500">
            {t('auth.adminSubtitle')}
          </p>
        </div>

        {!authLoading && isAuthenticated && !isAdmin && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
            {t('auth.signedInAsNonAdmin', {
              email: user?.email || '',
              role: tStatus(user?.role || '')
            })}
          </div>
        )}

        {connectionError && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <WifiOff className="w-4 h-4 flex-shrink-0 text-amber-700 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">{t('auth.backendConnectionError')}</div>
                <div>{connectionError}</div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={verifyBackendConnection}
                disabled={checkingConnection}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-900 bg-white px-2.5 py-1 rounded-lg border border-amber-300 hover:bg-amber-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${checkingConnection ? 'animate-spin' : ''}`} />
                <span>{checkingConnection ? t('common.checking') : t('common.retryConnection')}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('auth.adminEmailLabel')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            autoComplete="username"
            placeholder={t('auth.adminEmailPlaceholder')}
            icon={Mail}
          />

          <Input
            label={t('auth.passwordLabel')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            autoComplete="current-password"
            showPasswordToggle
            placeholder="••••••••"
            icon={Lock}
          />

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full bg-slate-900 hover:bg-slate-800 mt-2"
            loading={loading}
          >
            {loading ? t('auth.authenticating') : t('auth.authenticateAdmin')}
          </Button>
        </form>

      </div>
    </div>
  );
}
