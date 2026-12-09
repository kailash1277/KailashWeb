import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { Mail, Lock, Building2, AlertCircle } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/constants';

export default function HospitalLogin() {
  const { loginHospital } = useAuth();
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
      setError(err.message || 'Failed to login as healthcare facility');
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
            Healthcare Facility Sign In
          </h2>
          <p className="text-xs text-slate-500">
            For hospitals, clinics, and transfusion services
          </p>
        </div>

        {/* Demo Fill Helper */}
        <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-2xl flex items-center justify-between">
          <div className="text-xs text-blue-900">
            <span className="font-bold">Demo Account:</span> Example City Hospital
          </div>
          <button
            type="button"
            onClick={fillDemoHospital}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            Auto-Fill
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
            label="Official Facility Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="transfusion@cityhospital.org"
            icon={Mail}
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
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
            Sign In to Facility Portal
          </Button>

          <div className="text-right">
            <Link to="/reset-password?role=HOSPITAL" className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              Forgot or create new password?
            </Link>
          </div>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-3">
          <p className="text-xs text-slate-600">
            New healthcare facility?{' '}
            <Link to="/register/hospital" className="font-bold text-blue-600 hover:text-blue-700">
              Register Facility
            </Link>
          </p>
          <div className="text-[11px] text-slate-400">
            Voluntary blood donor?{' '}
            <Link to="/login/donor" className="text-rose-600 font-semibold hover:underline">
              Donor Sign In
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
