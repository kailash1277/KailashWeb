import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DemoBanner from '../components/layout/DemoBanner';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import BackToTopButton from '../components/common/BackToTopButton';

export default function RootLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <DemoBanner />
      <Navbar />
      <main className="flex-1 pb-16 md:pb-0">
        <div key={location.pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
      <BackToTopButton />
    </div>
  );
}
