import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../assets/Logo';
import { Heart, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { CLINICAL_DISCLAIMER } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Logo className="w-10 h-10" textDark={false} />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              OORUM BLOOD is a community-oriented platform connecting voluntary donors with healthcare facilities through transparent, AI-assisted coordination.
            </p>
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-rose-400">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span className="font-medium">Every Drop. One Community. One Life.</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About Oorum</Link>
              </li>
              <li>
                <Link to="/register/donor" className="hover:text-white transition-colors">Register as Donor</Link>
              </li>
              <li>
                <Link to="/register/hospital" className="hover:text-white transition-colors">Register Facility</Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login/donor" className="hover:text-white transition-colors">Donor Portal</Link>
              </li>
              <li>
                <Link to="/login/hospital" className="hover:text-white transition-colors">Hospital Portal</Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors">Admin Verification</Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Community Support
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span>Regional Coordination Office, Chennai, Tamil Nadu</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>+91 44 2836 0000 (Helpline)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>coordination@oorumblood.local</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Clinical Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 max-w-2xl text-left">
            <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <p className="leading-normal">
              <strong className="text-slate-400">Clinical Safety Notice:</strong> {CLINICAL_DISCLAIMER}
            </p>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <span>&copy; {new Date().getFullYear()} OORUM BLOOD.</span>
            <span>All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
