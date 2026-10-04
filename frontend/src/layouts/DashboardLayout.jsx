import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import DemoBanner from '../components/layout/DemoBanner';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ role = 'DONOR' }) {
  const { user } = useAuth();
  const effectiveRole = role || user?.role || 'DONOR';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <DemoBanner />
      <Navbar />
      <div className="flex-1 flex w-full">
        <Sidebar role={effectiveRole} />
        <main className="flex-1 min-w-0 p-3 sm:p-6 pb-20 md:pb-8">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
