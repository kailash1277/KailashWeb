import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../assets/Logo';
import { Heart, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">

          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Logo className="w-10 h-10" textDark={false} />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-rose-400">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span className="font-medium">{t('common.tagline')}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.platformHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">{t('footer.home')}</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">{t('footer.howItWorks')}</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">{t('footer.about')}</Link>
              </li>
              <li>
                <Link to="/register/donor" className="hover:text-white transition-colors">{t('footer.registerDonor')}</Link>
              </li>
              <li>
                <Link to="/register/hospital" className="hover:text-white transition-colors">{t('footer.registerFacility')}</Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.portalsHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login/donor" className="hover:text-white transition-colors">{t('footer.donorPortal')}</Link>
              </li>
              <li>
                <Link to="/login/hospital" className="hover:text-white transition-colors">{t('footer.hospitalPortal')}</Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors">{t('footer.adminVerification')}</Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.supportHeading')}
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span>{t('footer.location')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span dir="ltr">{t('footer.helpline')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>{t('footer.email')}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Clinical Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 max-w-2xl text-start">
            <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <p className="leading-normal">
              <strong className="text-slate-400">{t('footer.clinicalNoticeLabel')}</strong> {t('footer.clinicalDisclaimer')}
            </p>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <span>&copy; {new Date().getFullYear()} {t('common.appName')}.</span>
            <span>{t('footer.allRightsReserved')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
