import React from 'react';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import ChangePasswordSection from '../../components/common/ChangePasswordSection';
import RegionLanguageSettingsCard from '../../components/common/RegionLanguageSettingsCard';
import AppearanceSettingsCard from '../../components/common/AppearanceSettingsCard';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Shield } from 'lucide-react';

export default function AdminSettings() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
          {t('admin.settingsTitle')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t('admin.settingsSub')}
        </p>
      </div>

      <AppearanceSettingsCard />

      <RegionLanguageSettingsCard />

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Shield className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {t('admin.adminAccountCard')}
          </h3>
        </div>

        <Input
          label={t('auth.adminEmailLabel')}
          value={user?.email || ''}
          disabled
          helperText={t('admin.singleAdminHelper')}
        />
        <p className="text-xs text-slate-500">
          {t('admin.envManagedNote')}
        </p>
      </Card>

      <ChangePasswordSection buttonVariant="secondary" />
    </div>
  );
}
