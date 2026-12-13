import React, { useState } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import ChangePasswordSection from '../../components/common/ChangePasswordSection';
import RegionLanguageSettingsCard from '../../components/common/RegionLanguageSettingsCard';
import AppearanceSettingsCard from '../../components/common/AppearanceSettingsCard';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Bell, Lock, Check } from 'lucide-react';

export default function HospitalSettings() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
          {t('settings.hospitalTitle')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t('settings.hospitalSub')}
        </p>
      </div>

      <AppearanceSettingsCard />

      <RegionLanguageSettingsCard />

      {saved && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{t('common.settingsSaved')}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Bell className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t('settings.coordNotifs')}
            </h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">{t('settings.instantDonorAlerts')}</div>
                <div className="text-[11px] text-slate-500">{t('settings.instantDonorAlertsDesc')}</div>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">{t('settings.contactAuthAlerts')}</div>
                <div className="text-[11px] text-slate-500">{t('settings.contactAuthAlertsDesc')}</div>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Lock className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t('settings.accountSecurity')}
            </h3>
          </div>

          <Input
            label={t('settings.officialAccountEmail')}
            value={user?.email || ''}
            disabled
            helperText={t('settings.officialLoginId')}
          />
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="secondary" size="md">
            {t('settings.savePreferences')}
          </Button>
        </div>
      </form>

      <ChangePasswordSection buttonVariant="secondary" />
    </div>
  );
}
