import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  LayoutDashboard,
  Activity,
  Droplet,
  Bell,
  User,
  PlusCircle,
  Users
} from 'lucide-react';

export default function MobileBottomNav() {
  const { isAuthenticated, isHospital } = useAuth();
  const { unreadCount } = useNotifications();
  const { t } = useLanguage();

  if (!isAuthenticated) return null;

  const donorTabs = [
    { label: t('mobileNav.home'), path: '/donor/dashboard', icon: LayoutDashboard },
    { label: t('mobileNav.status'), path: '/donor/availability', icon: Activity },
    { label: t('mobileNav.requests'), path: '/donor/requests', icon: Droplet },
    { label: t('mobileNav.alerts'), path: '/donor/notifications', icon: Bell, badge: unreadCount },
    { label: t('mobileNav.profile'), path: '/donor/profile', icon: User },
  ];

  const hospitalTabs = [
    { label: t('mobileNav.home'), path: '/hospital/dashboard', icon: LayoutDashboard },
    { label: t('mobileNav.new'), path: '/hospital/requests/new', icon: PlusCircle },
    { label: t('mobileNav.requests'), path: '/hospital/requests', icon: Droplet },
    { label: t('mobileNav.matches'), path: '/hospital/matches', icon: Users },
    { label: t('mobileNav.alerts'), path: '/hospital/notifications', icon: Bell, badge: unreadCount },
  ];

  const tabs = isHospital ? hospitalTabs : donorTabs;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-1.5 px-2 shadow-lg">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors relative ${
                  isActive
                    ? 'text-rose-600 dark:text-rose-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -end-2 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 truncate max-w-[60px]">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
