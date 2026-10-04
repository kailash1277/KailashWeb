import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Logo from '../../assets/Logo';
import { Shield, Mail, Lock, AlertCircle } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/constants';

export default function AdminLogin() {
  const { loginAdmin } = useAuth();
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
      await loginAdmin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail(DEMO_CREDENTIALS.admin.email);
    setPassword(DEMO_CREDENTIALS.admin.password);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-2 border border-purple-100">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Administrative Access
          </h2>
          <p className="text-xs text-slate-500">
            Platform verification, facility auditing, and donor oversight
          </p>
        </div>

        {/* Demo Fill */}
        <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-2xl flex items-center justify-between">
          <div className="text-xs text-purple-900">
            <span className="font-bold">Demo Account:</span> Platform Admin
          </div>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="text-xs font-bold text-purple-600 hover:text-purple-800 bg-white px-2.5 py-1 rounded-lg border border-purple-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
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
            label="Admin Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@oorumblood.local"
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
            className="w-full bg-slate-900 hover:bg-slate-800 mt-2"
            loading={loading}
          >
            Authenticate Admin
          </Button>
        </form>

      </div>
    </div>
  );
}
