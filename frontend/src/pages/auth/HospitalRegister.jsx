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
import { Building2, Mail, Phone, MapPin, FileCheck, User, Lock, AlertCircle, ShieldAlert } from 'lucide-react';

export default function HospitalRegister() {
  const { registerHospital } = useAuth();
  const { country, setCountry, t, tMessage } = useLanguage();
  const navigate = useNavigate();

  const [selectedCountry, setSelectedCountry] = useState(country || 'IN');
  const [formData, setFormData] = useState({
    hospital_name: '',
    facility_type: 'Hospital',
    official_email: '',
    phone: '',
    address: '',
    city: '',
    license_number: '',
    contact_person: '',
    password: '',
    confirm_password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedCountryObj = useMemo(
    () => getCountryByCode(selectedCountry),
    [selectedCountry]
  );

  const facilityTypeOptions = [
    { value: 'Hospital', label: 'Hospital' },
    { value: 'Clinic', label: 'Clinic' },
    { value: 'Trauma Center', label: 'Trauma Center' },
    { value: 'Blood Bank', label: 'Blood Bank' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

    const rawPhone = formData.phone.trim();
    const formattedPhone = rawPhone.startsWith('+')
      ? rawPhone
      : `${selectedCountryObj.dialCode} ${rawPhone}`;

    setLoading(true);
    try {
      await registerHospital({
        hospital_name: formData.hospital_name,
        facility_type: formData.facility_type,
        official_email: formData.official_email,
        phone: formattedPhone,
        address: formData.address,
        city: formData.city,
        license_number: formData.license_number,
        contact_person: formData.contact_person,
        password: formData.password
      });
      navigate('/hospital/dashboard');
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
            {t('auth.hospitalRegisterTitle')}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {t('auth.hospitalRegisterSubtitle')}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              {t('auth.facilityCredentials')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.hospitalName')}
                name="hospital_name"
                value={formData.hospital_name}
                onChange={handleChange}
                required
                placeholder={t('auth.hospitalName')}
                icon={Building2}
              />
              <Select
                label={t('auth.facilityType')}
                name="facility_type"
                value={formData.facility_type}
                onChange={handleChange}
                options={facilityTypeOptions}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CountrySelect
                id="hospital-register-country"
                label={t('auth.countryLabel')}
                value={selectedCountry}
                onChange={handleCountryChange}
                helperText={t('auth.countryHelper')}
              />
              <Input
                label={`${t('auth.telephoneHotline')} (${selectedCountryObj.dialCode})`}
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder={`${selectedCountryObj.dialCode} 44 2836 1000`}
                icon={Phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.officialDeskEmail')}
                type="email"
                name="official_email"
                value={formData.official_email}
                onChange={handleChange}
                required
                placeholder="transfusion@hospital.com"
                icon={Mail}
              />
              <Input
                label={t('auth.medicalLicense')}
                name="license_number"
                value={formData.license_number}
                onChange={handleChange}
                required
                placeholder="MED-REG-2026-XXXX"
                icon={FileCheck}
                helperText={t('auth.licenseHelper')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={t('auth.contactPersonRole')}
                name="contact_person"
                value={formData.contact_person}
                onChange={handleChange}
                required
                placeholder="Dr. Raman, MD"
                icon={User}
              />
              <Input
                label={t('auth.streetAddress')}
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                placeholder={t('auth.streetAddress')}
                icon={MapPin}
              />
              <Input
                label={t('auth.cityLabel')}
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder={t('auth.cityPlaceholder')}
                icon={MapPin}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              {t('auth.accountCredentials')}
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
          </div>

          {/* Verification Pending Regulatory Notice */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>{t('auth.regulatoryTitle')}</strong> {t('auth.regulatoryBody')}
            </div>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={loading}
          >
            {t('auth.submitFacilityBtn')}
          </Button>

        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            {t('auth.alreadyRegisteredFacility')}{' '}
            <Link to="/login/hospital" className="font-bold text-blue-600 hover:text-blue-700">
              {t('auth.signInLink')}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
