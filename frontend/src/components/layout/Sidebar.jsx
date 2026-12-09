import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import Logo from '../../assets/Logo';
import {
  LayoutDashboard,
  User,
  Activity,
  Droplet,
  Bell,
  Clock,
  Award,
  Settings,
  LogOut,
  PlusCircle,
  Building2,
  Users,
  ShieldCheck,
  FileText,
  FileCheck
} from 'lucide-react';

export default function Sidebar({ role = 'DONOR' }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const donorLinks = [
    { label: 'Dashboard', path: '/donor/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/donor/profile', icon: User },
    { label: 'Availability', path: '/donor/availability', icon: Activity },
    { label: 'Blood Requests', path: '/donor/requests', icon: Droplet },
    { label: 'Notifications', path: '/donor/notifications', icon: Bell, badge: unreadCount },
    { label: 'Donation History', path: '/donor/history', icon: Clock },
    { label: 'Community Impact', path: '/donor/impact', icon: Award },
    { label: 'Settings', path: '/donor/settings', icon: Settings },
  ];

  const hospitalLinks = [
    { label: 'Dashboard', path: '/hospital/dashboard', icon: LayoutDashboard },
    { label: 'Create Blood Request', path: '/hospital/requests/new', icon: PlusCircle },
    { label: 'Active Requests', path: '/hospital/requests', icon: Droplet },
    { label: 'Donor Matches', path: '/hospital/matches', icon: Users },
    { label: 'Notifications', path: '/hospital/notifications', icon: Bell, badge: unreadCount },
    { label: 'Facility Profile', path: '/hospital/profile', icon: Building2 },
    { label: 'Settings', path: '/hospital/settings', icon: Settings },
  ];

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Hospitals Verification', path: '/admin/hospitals', icon: ShieldCheck },
    { label: 'Blood Requests Monitor', path: '/admin/requests', icon: Droplet },
    { label: 'Donors Directory', path: '/admin/donors', icon: Users },
    { label: 'Audit Trail', path: '/admin/audit', icon: FileText },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const links = role === 'HOSPITAL' ? hospitalLinks : role === 'ADMIN' ? adminLinks : donorLinks;

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 min-h-screen flex flex-col justify-between py-6 px-4 hidden md:flex flex-shrink-0">
      <div className="space-y-6">
        {/* Header Logo */}
        <div className="px-3 pb-2 border-b border-slate-100">
          <Logo className="w-9 h-9" subtitle={false} />
          <div className="mt-2 text-[11px] font-bold tracking-wider uppercase text-rose-600">
            {role === 'DONOR' ? 'Donor Portal' : role === 'HOSPITAL' ? 'Healthcare Facility Portal' : 'Admin Control Panel'}
          </div>
        </div>

        {/* User Card */}
        <div className="px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl">
          <div className="text-xs font-semibold text-slate-800 truncate">
            {user?.profile?.full_name || user?.profile?.hospital_name || user?.email || 'User'}
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {user?.email}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-rose-50 text-rose-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-600 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="pt-4 border-t border-slate-100">
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
