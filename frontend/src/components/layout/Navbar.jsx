import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from '../../assets/Logo';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Menu, X, Bell, User, Building2, Shield, LogOut, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout, isDonor, isHospital, isAdmin } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardLink = () => {
    if (isDonor) return '/donor/dashboard';
    if (isHospital) return '/hospital/dashboard';
    if (isAdmin) return '/admin/dashboard';
    return '/';
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'For Donors', path: '/register/donor' },
    { label: 'For Hospitals', path: '/register/hospital' },
    { label: 'About', path: '/about' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="focus:outline-none focus:ring-2 focus:ring-rose-500 rounded-lg">
            <Logo className="w-10 h-10" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-semibold transition-colors ${
                    active
                      ? 'text-rose-600'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden lg:flex items-center gap-3.5">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Notifications Link */}
                <Link
                  to={isDonor ? '/donor/notifications' : isHospital ? '/hospital/notifications' : '/admin/dashboard'}
                  className="relative p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Dashboard Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(getDashboardLink())}
                  icon={isDonor ? User : isHospital ? Building2 : Shield}
                >
                  {isDonor ? 'Donor Portal' : isHospital ? 'Facility Portal' : 'Admin Panel'}
                </Button>

                {/* Logout Button */}
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                {/* Login Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <span>Sign In</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {loginDropdownOpen && (
                    <div 
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                      onClick={() => setLoginDropdownOpen(false)}
                    >
                      <Link
                        to="/login/donor"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                      >
                        <User className="w-4 h-4 text-rose-600" />
                        <div>
                          <div className="font-semibold">Donor Sign In</div>
                          <div className="text-[11px] text-slate-400">Voluntary blood donors</div>
                        </div>
                      </Link>

                      <Link
                        to="/login/hospital"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                      >
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <div>
                          <div className="font-semibold">Hospital / Clinic Sign In</div>
                          <div className="text-[11px] text-slate-400">Authorized medical facilities</div>
                        </div>
                      </Link>

                      <div className="border-t border-slate-100 my-1"></div>
                      <Link
                        to="/admin/login"
                        className="flex items-center gap-2 px-4 py-2 text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-slate-400" />
                        <span>Platform Administrator</span>
                      </Link>
                    </div>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    if (isHospital) navigate('/hospital/requests/new');
                    else navigate('/login/hospital');
                  }}
                >
                  Request Blood (Hospitals)
                </Button>

                {/* Primary CTA Button */}
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register/donor')}
                >
                  Become a Donor
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated && (
              <Link
                to={isDonor ? '/donor/notifications' : '/hospital/notifications'}
                className="p-2 text-slate-600 relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-600"></span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(getDashboardLink());
                  }}
                >
                  Go to Dashboard
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/');
                  }}
                >
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login/donor"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2.5 text-xs font-semibold bg-rose-50 text-rose-700 rounded-xl"
                  >
                    Donor Login
                  </Link>
                  <Link
                    to="/login/hospital"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2.5 text-xs font-semibold bg-blue-50 text-blue-700 rounded-xl"
                  >
                    Hospital Login
                  </Link>
                </div>
                <Button
                  variant="primary"
                  className="w-full mt-1"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/register/donor');
                  }}
                >
                  Become a Donor
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
