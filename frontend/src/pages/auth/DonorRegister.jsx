import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import CountrySelect from '../../components/common/CountrySelect';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { getCountryByCode } from '../../data/countries';
import { User, Mail, Phone, Calendar, MapPin, Lock, AlertCircle, ShieldCheck } from 'lucide-react';

export default function DonorRegister() {
  const { registerDonor } = useAuth();
  const { country, setCountry, t, tMessage } = useLanguage();
  const navigate = useNavigate();

  const [selectedCountry, setSelectedCountry] = useState(country || 'IN');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    mobile_number: '',
    date_of_birth: '',
    gender: 'Prefer not to say',
    blood_group: 'O',
    rh_factor: '+',
    city: '',
    area: '',
    last_donation_date: '',
    is_available: true,
    password: '',
    confirm_password: '',
    consent_contact: true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedCountryObj = useMemo(
    () => getCountryByCode(selectedCountry),
    [selectedCountry]
  );

  const bloodGroupOptions = [
    { value: 'O', label: `${t('auth.bloodGroupLabel')} O` },
    { value: 'A', label: `${t('auth.bloodGroupLabel')} A` },
    { value: 'B', label: `${t('auth.bloodGroupLabel')} B` },
    { value: 'AB', label: `${t('auth.bloodGroupLabel')} AB` },
  ];

  const rhOptions = [
    { value: '+', label: t('auth.rhPositive') },
    { value: '-', label: t('auth.rhNegative') },
  ];

  const genderOptions = [
    { value: 'Male', label: t('auth.male') },
    { value: 'Female', label: t('auth.female') },
    { value: 'Other', label: t('auth.other') },
    { value: 'Prefer not to say', label: t('auth.preferNotToSay') }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCountryChange = (nextCode) => {
    setSelectedCountry(nextCode);
    // Updates selected country preference without overwriting preferred UI language
    setCountry(nextCode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError(t('validation.passwordsNoMatch'));
      return;
    }

    if (formData.password.length < 6) {
      setError(t('validation.passwordMinLength'));
      return;
    }

    if (!formData.consent_contact) {
      setError(t('validation.consentRequired'));
      return;
    }

    const rawPhone = formData.mobile_number.trim();
    const formattedPhone = rawPhone.startsWith('+')
      ? rawPhone
      : `${selectedCountryObj.dialCode} ${rawPhone}`;

    setLoading(true);
    try {
      await registerDonor({
        full_name: formData.full_name,
        email: formData.email,
        mobile_number: formattedPhone,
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
      setError(tMessage(err.message) || t('validation.registrationFailed'));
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
            {t('auth.donorRegisterTitle')}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {t('auth.donorRegisterSubtitle')}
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
              {t('auth.personalInfo')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.fullName')}
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                placeholder={t('auth.fullName')}
                icon={User}
              />
              <Input
                label={t('auth.contactEmail')}
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="donor@example.com"
                icon={Mail}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CountrySelect
                id="donor-register-country"
                label={t('auth.countryLabel')}
                value={selectedCountry}
                onChange={handleCountryChange}
                helperText={t('auth.countryHelper')}
              />
              <Input
                label={`${t('auth.mobilePhone')} (${selectedCountryObj.dialCode})`}
                type="tel"
                name="mobile_number"
                value={formData.mobile_number}
                onChange={handleChange}
                required
                placeholder={`${selectedCountryObj.dialCode} 98401 23456`}
                icon={Phone}
                helperText={t('auth.phonePrivacyHelper')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.dateOfBirth')}
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                icon={Calendar}
              />
              <Select
                label={t('auth.gender')}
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
              {t('auth.bloodServiceProfile')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label={t('auth.bloodGroupLabel')}
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                options={bloodGroupOptions}
              />
              <Select
                label={t('auth.rhFactorLabel')}
                name="rh_factor"
                value={formData.rh_factor}
                onChange={handleChange}
                options={rhOptions}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={t('auth.cityLabel')}
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder={t('auth.cityPlaceholder')}
                icon={MapPin}
              />
              <Input
                label={t('auth.areaLabel')}
                name="area"
                value={formData.area}
                onChange={handleChange}
                required
                placeholder={t('auth.areaPlaceholder')}
                icon={MapPin}
              />
              <Input
                label={t('auth.lastDonationDate')}
                type="date"
                name="last_donation_date"
                value={formData.last_donation_date}
                onChange={handleChange}
                helperText={t('auth.firstTimeHelper')}
              />
            </div>
          </div>

          {/* Section 3: Availability & Security */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              {t('auth.availabilitySecurity')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.createPassword')}
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                showPasswordToggle
                placeholder="••••••••"
                icon={Lock}
              />
              <Input
                label={t('auth.confirmPasswordLabel')}
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                showPasswordToggle
                placeholder="••••••••"
                icon={Lock}
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-800">{t('auth.initialAvailability')}</div>
                <div className="text-[11px] text-slate-500">{t('auth.toggleAnytime')}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <span dir="ltr" className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    name="is_available"
                    checked={formData.is_available}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </span>
                <span className="ms-2 text-xs font-bold text-slate-700">
                  {formData.is_available ? t('auth.available') : t('auth.unavailable')}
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
                {t('auth.consentContactText')}
              </span>
            </label>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>{t('auth.donorNoticeTitle')}</strong> {t('auth.donorNoticeBody')}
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
            {t('auth.registerDonorBtn')}
          </Button>

        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            {t('auth.alreadyRegisteredDonor')}{' '}
            <Link to="/login/donor" className="font-bold text-rose-600 hover:text-rose-700">
              {t('auth.signInLink')}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
