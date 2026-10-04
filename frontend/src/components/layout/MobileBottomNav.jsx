import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  LayoutDashboard,
  Activity,
  Droplet,
  Bell,
  User,
  PlusCircle,
  Users,
  Building2
} from 'lucide-react';

export default function MobileBottomNav() {
  const { user, isAuthenticated, isDonor, isHospital } = useAuth();
  const { unreadCount } = useNotifications();

  if (!isAuthenticated) return null;

  const donorTabs = [
    { label: 'Home', path: '/donor/dashboard', icon: LayoutDashboard },
    { label: 'Status', path: '/donor/availability', icon: Activity },
    { label: 'Requests', path: '/donor/requests', icon: Droplet },
    { label: 'Alerts', path: '/donor/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile', path: '/donor/profile', icon: User },
  ];

  const hospitalTabs = [
    { label: 'Home', path: '/hospital/dashboard', icon: LayoutDashboard },
    { label: 'New', path: '/hospital/requests/new', icon: PlusCircle },
    { label: 'Requests', path: '/hospital/requests', icon: Droplet },
    { label: 'Matches', path: '/hospital/matches', icon: Users },
    { label: 'Alerts', path: '/hospital/notifications', icon: Bell, badge: unreadCount },
  ];

  const tabs = isHospital ? hospitalTabs : donorTabs;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-1.5 px-2 shadow-lg">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors relative ${
                  isActive ? 'text-rose-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
