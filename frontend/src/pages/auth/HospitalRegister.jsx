import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { Building2, Mail, Phone, MapPin, FileCheck, User, Lock, AlertCircle, ShieldAlert } from 'lucide-react';

export default function HospitalRegister() {
  const { registerHospital } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    hospital_name: '',
    facility_type: 'Hospital',
    official_email: '',
    phone: '',
    address: '',
    city: 'Chennai',
    license_number: '',
    contact_person: '',
    password: '',
    confirm_password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const facilityTypeOptions = [
    { value: 'Hospital', label: 'Multi-Specialty Hospital' },
    { value: 'Clinic', label: 'Community Clinic / Day Surgery' },
    { value: 'Trauma Center', label: 'Emergency Trauma Center' },
    { value: 'Blood Bank', label: 'Licensed Blood Bank / Storage Unit' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      await registerHospital({
        hospital_name: formData.hospital_name,
        facility_type: formData.facility_type,
        official_email: formData.official_email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        license_number: formData.license_number,
        contact_person: formData.contact_person,
        password: formData.password
      });
      navigate('/hospital/dashboard');
    } catch (err) {
      setError(err.message || 'Hospital registration failed');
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
            Register Healthcare Facility
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hospitals, trauma units, and licensed clinics requiring blood coordination.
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
              Facility Credentials
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Hospital / Clinic Name"
                name="hospital_name"
                value={formData.hospital_name}
                onChange={handleChange}
                required
                placeholder="e.g. Apollo Speciality Hospital"
                icon={Building2}
              />
              <Select
                label="Facility Type"
                name="facility_type"
                value={formData.facility_type}
                onChange={handleChange}
                options={facilityTypeOptions}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Official Email (Transfusion/Desk)"
                type="email"
                name="official_email"
                value={formData.official_email}
                onChange={handleChange}
                required
                placeholder="transfusion@hospital.com"
                icon={Mail}
              />
              <Input
                label="Telephone / Hotline"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="+91 44 2836 1000"
                icon={Phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="State Medical / License Number"
                name="license_number"
                value={formData.license_number}
                onChange={handleChange}
                required
                placeholder="TN-MED-CHN-2024-XXXX"
                icon={FileCheck}
                helperText="Subject to administrative verification"
              />
              <Input
                label="Key Contact Person & Designation"
                name="contact_person"
                value={formData.contact_person}
                onChange={handleChange}
                required
                placeholder="Dr. S. Raman, MD (Transfusion)"
                icon={User}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Facility Street Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="21 Greams Road, Thousand Lights"
                  icon={MapPin}
                />
              </div>
              <Input
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder="Chennai"
                icon={MapPin}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
              Account Credentials
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Create Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                icon={Lock}
              />
              <Input
                label="Confirm Password"
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                icon={Lock}
              />
            </div>
          </div>

          {/* Verification Pending Regulatory Notice */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Regulatory Verification Notice:</strong> Upon registration, your facility status will be set to <strong>VERIFICATION PENDING</strong>. Healthcare facilities must be verified by the platform administration before donor contact coordinates are released.
            </div>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={loading}
          >
            Submit Facility Registration
          </Button>

        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            Already registered your facility?{' '}
            <Link to="/login/hospital" className="font-bold text-blue-600 hover:text-blue-700">
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
