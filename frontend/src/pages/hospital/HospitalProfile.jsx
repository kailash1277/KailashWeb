import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Building2, MapPin } from 'lucide-react';

export default function HospitalProfile() {
  const { t, tStatus } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getHospitalProfile();
        setProfile(data);
      } catch (err) {
        console.error("Failed to load hospital profile:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          {t('hospital.facilityProfileTitle')}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {t('hospital.facilityProfileSub')}
        </p>
      </div>

      <Card className="p-6 sm:p-8 bg-gradient-to-r from-blue-50/50 to-white border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md shrink-0">
            <Building2 className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{profile?.hospital_name}</h2>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile?.address}, {profile?.city}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant={profile?.verification_status === 'VERIFIED' ? 'emerald' : 'amber'}>
                {tStatus(profile?.verification_status)}
              </Badge>
              <Badge variant="neutral">{profile?.facility_type}</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Details Grid */}
      <Card className="p-6 space-y-4">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
          {t('hospital.officialInfo')}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.officialEmail')}</span>
            <div className="text-slate-900 font-semibold text-sm">{profile?.official_email}</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.phoneHotline')}</span>
            <div className="text-slate-900 font-semibold text-sm" dir="ltr">{profile?.phone}</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.stateLicense')}</span>
            <div className="text-slate-900 font-mono font-semibold text-sm">{profile?.license_number}</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.primaryContact')}</span>
            <div className="text-slate-900 font-semibold text-sm">{profile?.contact_person}</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
