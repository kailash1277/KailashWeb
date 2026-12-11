import React from 'react';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import ChangePasswordSection from '../../components/common/ChangePasswordSection';
import { useAuth } from '../../context/AuthContext';
import { Shield } from 'lucide-react';

export default function AdminSettings() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Administrator Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your administrator account and password security
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Shield className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Administrator Account
          </h3>
        </div>

        <Input
          label="Admin Email"
          value={user?.email || ''}
          disabled
          helperText="Single active administrator account (enforced by ADMIN_EMAIL & database constraints)"
        />
        <p className="text-xs text-slate-500">
          In production deployments, administrator credentials are synchronized from backend environment variables (<code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code>).
        </p>
      </Card>

      <ChangePasswordSection buttonVariant="secondary" />
    </div>
  );
}
