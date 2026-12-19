import React, { useRef } from 'react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import {
  BRAND_LOGO_URL,
  DEFAULT_FACEBOOK_URL,
  STARTER_CATEGORIES,
  buildWhatsAppUrl,
  formatTelHref,
} from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { ContactConfig, FilterCategory, Language, ShowroomCategoryRecord, SiteSettings } from '../types/showroom';
import { FacebookIcon } from './FacebookIcon';
import { PWAInstallButton } from './PWAInstallButton';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterProps {
  contact: ContactConfig;
  categories?: ShowroomCategoryRecord[];
  siteSettings?: SiteSettings;
  language: Language;
  onNavigateHome: (sectionId?: string) => void;
  onSelectCategory: (category: FilterCategory) => void;
  onOpenLeasingPage: () => void;
  onOpenServicePage: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  contact,
  categories = STARTER_CATEGORIES,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  onNavigateHome,
  onSelectCategory,
  onOpenLeasingPage,
  onOpenServicePage,
  onOpenAdmin,
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleSecretTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
      onOpenAdmin();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
    }, 2200);
  };
  const t = TRANSLATIONS[language];
  const activeCategories = categories.length > 0 ? categories : STARTER_CATEGORIES;

  const handleQuickFilter = (category: FilterCategory) => {
    onSelectCategory(category);
  };

  const waHref = buildWhatsAppUrl(
    contact.wa,
    'Hello THARANGA TVS MOTORS, I would like to enquire about your store products.',
  );

  return (
    <footer id="contact" className="bg-[#071f47] border-t border-blue-900 text-blue-100 pt-12 sm:pt-14 pb-24 sm:pb-8">
      <div className="max-w-[1280px] w-[92%] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white rounded-xl p-1.5 shadow-sm shrink-0 flex items-center justify-center">
                <img
                  src={BRAND_LOGO_URL}
                  alt="THARANGA MOTORS ESTD 1980 Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="font-display text-lg font-black tracking-wide text-white block leading-tight">
                  {siteSettings.brand.wordmarkPrimary}{' '}
                  <span className="text-[#93c5fd]">{siteSettings.brand.wordmarkAccent}</span>
                </span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-blue-300 uppercase">
                  ESTD 1980
                </span>
              </div>
            </div>
            <p className="text-xs text-blue-200 leading-relaxed mt-4">
              {language === 'si' ? siteSettings.brand.footerTaglineSi : siteSettings.brand.footerTaglineEn}
            </p>
            <div className="text-[11px] text-blue-300 mt-4 space-y-1">
              <p>{language === 'si' ? siteSettings.brand.weekdaysSi : siteSettings.brand.weekdaysEn}</p>
              <p>{language === 'si' ? siteSettings.brand.sundaySi : siteSettings.brand.sundayEn}</p>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase text-white mb-4">
              {t.footer.storeNav}
            </h3>
            <ul className="space-y-2.5 text-xs text-blue-200">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome()}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {language === 'si' ? 'මුල් පිටුව' : 'Home'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleQuickFilter('All')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.allCategories}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenServicePage}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {language === 'si' ? 'සේවා වේලාවන් වෙන්කිරීම' : 'Book Workshop Service'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLeasingPage}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {language === 'si' ? 'ලීසිං සහ මිල ගණන්' : 'Leasing & Quotation'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('showroom-map')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {language === 'si' ? 'කන්තලේ ශෝරූම් සිතියම' : 'Showroom Map'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase text-white mb-4">
              {t.footer.categories}
            </h3>
            <ul className="space-y-2.5 text-xs text-blue-200">
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleQuickFilter(cat.id)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {language === 'si' ? cat.titleSi : cat.titleEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase text-white mb-4">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2 text-xs text-blue-200 tabular-nums">
              <p className="text-white font-semibold">{siteSettings.brand.fullName}</p>
              <p>{language === 'si' ? siteSettings.brand.addressSi : siteSettings.brand.addressEn}</p>
              <p>
                <a href={formatTelHref(contact.p1)} className="hover:text-white transition-colors">
                  {contact.p1}
                </a>
              </p>
              {contact.p2 && contact.p2.trim() !== '' && contact.p2.trim() !== contact.p1.trim() && (
                <p>
                  <a href={formatTelHref(contact.p2)} className="hover:text-white transition-colors">
                    {contact.p2}
                  </a>
                </p>
              )}
              {siteSettings.contact.email && siteSettings.contact.email.trim() !== '' && (
                <p>
                  <a
                    href={`mailto:${siteSettings.contact.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {siteSettings.contact.email}
                  </a>
                </p>
              )}
              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_6px_18px_rgba(37,211,102,0.3)] transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{t.footer.whatsappDesk}</span>
                </a>
                <a
                  href={DEFAULT_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow THARANGA TVS MOTORS on Facebook"
                  className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1464cc] text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_6px_18px_rgba(24,119,242,0.3)] transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <FacebookIcon className="w-4 h-4 shrink-0" />
                  <span>Facebook</span>
                </a>
                <PWAInstallButton language={language} variant="footer" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-blue-800/70 mt-10 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-blue-200">
          <div>
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase text-white mb-2.5">
              {language === 'si' ? 'බලයලත් අලෙවි නියෝජිතයින්' : 'Authorized Dealers In'}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-blue-200">
              <li>• Brown &amp; Co PLC</li>
              <li>• TVS Lanka (Pvt) Ltd</li>
              <li>• Singer Sri Lanka PLC</li>
              <li>• United Motors Lanka PLC</li>
            </ul>
          </div>
          <div>
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase text-white mb-2.5">
              {language === 'si' ? 'අපගේ නිෂ්පාදන (Agri)' : 'Our Products (Agri)'}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-blue-200">
              <li>• SUMO Combine Harvesters</li>
              <li>• Yanmar Combine Harvesters</li>
              <li>• TAFE Tractors</li>
              <li>• Massey Ferguson Tractors</li>
              <li className="sm:col-span-2">• Agricultural Equipment</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-blue-800/70 mt-6 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-blue-300">
          <span
            onClick={handleSecretTap}
            className="select-none"
          >
            {siteSettings.brand.copyrightText}
          </span>
          <span className="text-blue-300/80">
            {language === 'si' ? siteSettings.brand.footerCountrySi : siteSettings.brand.footerCountryEn}
          </span>
        </div>
      </div>
    </footer>
  );
};
