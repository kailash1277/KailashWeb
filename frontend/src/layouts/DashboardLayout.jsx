import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import DemoBanner from '../components/layout/DemoBanner';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import BackToTopButton from '../components/common/BackToTopButton';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ role = 'DONOR' }) {
  const { user } = useAuth();
  const location = useLocation();
  const effectiveRole = role || user?.role || 'DONOR';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <DemoBanner />
      <Navbar />
      <div className="flex-1 flex w-full">
        <Sidebar role={effectiveRole} />
        <main className="flex-1 min-w-0 p-3 sm:p-6 pb-20 md:pb-8">
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileBottomNav />
      <BackToTopButton />
    </div>
  );
}
