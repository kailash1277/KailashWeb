import React, { useState } from 'react';
import Card from './Card';
import Input from './Input';
import Button from './Button';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { KeyRound, Lock, Check, AlertCircle } from 'lucide-react';

export default function ChangePasswordSection({ buttonVariant = 'primary' }) {
  const { t, tMessage } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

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

    if (currentPassword === newPassword) {
      setError(t('validation.newPasswordSameAsCurrent'));
      return;
    }

    setLoading(true);
    try {
      const res = await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      setSuccess(tMessage(res.message) || t('common.settingsSaved'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(tMessage(err.message) || t('validation.passwordUpdateFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <KeyRound className="w-4 h-4 text-slate-700" />
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          {t('settings.changePasswordTitle')}
        </h3>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={t('settings.currentPassword')}
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          placeholder={t('auth.enterCurrentPassword')}
          icon={Lock}
          showPasswordToggle
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('settings.newPassword')}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder={t('auth.min6Chars')}
            icon={Lock}
            showPasswordToggle
          />
          <Input
            label={t('settings.confirmNewPassword')}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder={t('auth.reenterPassword')}
            icon={Lock}
            showPasswordToggle
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant={buttonVariant} size="md" loading={loading}>
            {t('settings.updatePasswordBtn')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
