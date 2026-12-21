import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Globe,
  Home,
  LayoutGrid,
  Menu,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import {
  BRAND_LOGO_URL,
  DEFAULT_FACEBOOK_URL,
  STARTER_CATEGORIES,
  formatTelHref,
} from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { FilterCategory, Language, ShowroomCategoryRecord, SiteSettings } from '../types/showroom';
import { FacebookIcon } from './FacebookIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeCategory: FilterCategory | null;
  categories?: ShowroomCategoryRecord[];
  siteSettings?: SiteSettings;
  language: Language;
  onToggleLanguage: (next: Language) => void;
  onNavigateHome: (sectionId?: string) => void;
  onSelectCategory: (category: FilterCategory) => void;
  onFocusSearch: () => void;
}

const DRAWER_ITEM_ANIMS = [
  'drawer-anim-slide',
  'drawer-anim-pop',
  'drawer-anim-tilt',
  'drawer-anim-drop',
];

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  categories = [],
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  onToggleLanguage,
  onNavigateHome,
  onSelectCategory,
  onFocusSearch,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerVisit, setDrawerVisit] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const t = TRANSLATIONS[language].nav;
  const activeCategories = categories;
  const desktopCategories = activeCategories.slice(0, 8);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(ratio);
      rafId = 0;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Lock body scroll and listen for Escape while mobile side menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const toggleMobileMenu = () => {
    setMobileOpen((prev) => {
      const next = !prev;
      if (next) setDrawerVisit((v) => v + 1);
      return next;
    });
  };

  const handleCatalogNav = (category: FilterCategory) => {
    setMobileOpen(false);
    onSelectCategory(category);
  };

  const handleHomeNav = () => {
    setMobileOpen(false);
    onNavigateHome();
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateHome();
  };

  const navLinkClass = (cat: FilterCategory) =>
    `whitespace-nowrap shrink-0 py-1 transition-colors border-b cursor-pointer ${
      activeCategory === cat
        ? 'text-[#0052cc] border-[#0052cc]'
        : 'text-[#33557a] border-transparent hover:text-[#0b2545] hover:border-[#0052cc]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-blue-100 h-[68px] sm:h-[72px] shadow-xs">
        <div className="max-w-[1440px] w-[94%] lg:w-[92%] mx-auto h-full flex items-center justify-between gap-2 sm:gap-4 lg:gap-6 min-w-0">
          {/* Zone 1: Static Brand Wordmark */}
          <a
            href="#home"
            onClick={handleBrandClick}
            className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-2 focus-visible:outline-[#0052cc] focus-visible:outline-offset-4"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="THARANGA MOTORS ESTD 1980 Logo"
              className="w-9 h-9 sm:w-11 sm:h-11 object-contain mix-blend-multiply shrink-0"
            />
            <span className="font-display text-base sm:text-xl font-black tracking-wide text-[#0b2545] truncate">
              {siteSettings.brand.wordmarkPrimary}{' '}
              <span className="text-[#0052cc]">{siteSettings.brand.wordmarkAccent}</span>
            </span>
          </a>

          {/* Zone 2: Desktop Home + Category links (use side drawer below lg to prevent tablet overflow) */}
          <nav
            aria-label="Store Categories"
            className="hidden lg:flex items-center gap-1.5 xl:gap-3 text-[10px] xl:text-[11.5px] font-semibold tracking-wide whitespace-nowrap min-w-0"
          >
            <button
              type="button"
              onClick={handleHomeNav}
              aria-current={activeCategory === null ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                activeCategory === null
                  ? 'bg-[#0052cc] text-white border-[#0052cc] shadow-xs'
                  : 'bg-[#f3f7fc] text-[#0b2545] border-blue-200 hover:bg-[#eff6ff] hover:text-[#0052cc] hover:border-[#0052cc]/40'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'si' ? 'මුල් පිටුව' : 'Home'}</span>
            </button>
            {desktopCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCatalogNav(cat.id)}
                className={navLinkClass(cat.id)}
              >
                {language === 'si' ? cat.titleSi : cat.titleEn}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language Switcher + Search + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Language Switcher"
              className="inline-flex items-center bg-[#f3f7fc] border border-blue-200 rounded-full p-0.5 text-[10px] sm:text-[11px] font-bold"
            >
              <Globe className="w-3.5 h-3.5 text-[#0052cc] ml-2 mr-1 hidden xl:block" />
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                className={`px-2 sm:px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#0052cc] text-white'
                    : 'text-[#33557a] hover:text-[#0b2545]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('si')}
                className={`px-2 sm:px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'si'
                    ? 'bg-[#0052cc] text-white'
                    : 'text-[#33557a] hover:text-[#0b2545]'
                }`}
              >
                සිං
              </button>
            </div>

            <button
              type="button"
              onClick={onFocusSearch}
              aria-label="Search store catalog"
              className="hidden sm:grid w-9 h-9 place-items-center rounded-full text-[#33557a] hover:text-[#0052cc] hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 grid place-items-center rounded-full text-[#0b2545] hover:text-[#0052cc] hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
            >
              <span
                className={`transition-transform duration-300 ${
                  mobileOpen ? 'rotate-90 scale-95' : 'rotate-0 scale-100'
                }`}
              >
                {mobileOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </span>
            </button>
          </div>
        </div>

        {/* Blue Scroll Progress Line */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0052cc] to-[#38bdf8] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </header>

      {/* Mobile / Tablet Slide-In Side Drawer (rendered outside header so backdrop-blur never traps fixed positioning) */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Blurred Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-[#0b2545]/45 backdrop-blur-xs"
        />

        {/* Animated Right Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={language === 'si' ? 'ප්‍රධාන මෙනුව' : 'Navigation Menu'}
          className={`absolute top-0 right-0 h-dvh w-[86%] max-w-[340px] bg-white shadow-2xl border-l border-blue-100 flex flex-col justify-between transition-transform duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="h-[72px] px-5 border-b border-blue-100 flex items-center justify-between gap-3 shrink-0 bg-[#f8fbff]">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={BRAND_LOGO_URL}
                alt="THARANGA MOTORS ESTD 1980 Logo"
                className="w-10 h-10 object-contain mix-blend-multiply shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-base font-black tracking-wide text-[#0b2545] truncate">
                  {siteSettings.brand.wordmarkPrimary}{' '}
                  <span className="text-[#0052cc]">{siteSettings.brand.wordmarkAccent}</span>
                </p>
                <p className="text-[10px] font-semibold text-[#47688c] truncate">
                  {language === 'si' ? 'ප්‍රධාන මෙනුව' : 'Showroom Menu'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="w-9 h-9 grid place-items-center rounded-full bg-white border border-blue-200 text-[#0b2545] hover:text-[#0052cc] hover:bg-blue-50 transition-all hover:rotate-90 duration-300 cursor-pointer shrink-0"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Animated Drawer Body */}
          <div
            key={drawerVisit}
            className="flex-1 overflow-y-auto px-4 py-5 space-y-5"
          >
            {/* Primary Links */}
            <div className="space-y-2">
              {mobileOpen && (
                <button
                  type="button"
                  onClick={handleHomeNav}
                  style={{ animationDelay: '70ms' }}
                  className={`drawer-anim-drop group w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                    activeCategory === null
                      ? 'bg-[#eff6ff] border-[#0052cc]/30 text-[#0052cc]'
                      : 'bg-white border-blue-100 text-[#0b2545] hover:border-[#0052cc]/40 hover:bg-[#f3f7fc]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#0052cc] text-white grid place-items-center shrink-0 shadow-xs">
                      <Home className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-bold truncate">
                      {language === 'si' ? 'මුල් පිටුව (Home)' : 'Home'}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#0052cc] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              )}

              {mobileOpen && (
                <button
                  type="button"
                  onClick={() => handleCatalogNav('All')}
                  style={{ animationDelay: '130ms' }}
                  className={`drawer-anim-slide group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                    activeCategory === 'All'
                      ? 'bg-[#eff6ff] border-[#0052cc]/30 text-[#0052cc]'
                      : 'bg-[#f8fbff] border-blue-100 text-[#0b2545] hover:border-[#0052cc]/40 hover:bg-[#eff6ff]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-white border border-blue-200 text-[#0052cc] grid place-items-center shrink-0">
                      <LayoutGrid className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold truncate">{t.allCategories}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#47688c] shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#0052cc]" />
                </button>
              )}
            </div>

            {/* Staggered Categories Section */}
            <div className="pt-2 border-t border-blue-100">
              <p
                style={{ animationDelay: '170ms' }}
                className={
                  mobileOpen
                    ? 'drawer-anim-drop px-2 text-[10px] font-bold tracking-[0.2em] text-[#0052cc] uppercase mb-3'
                    : 'px-2 text-[10px] font-bold tracking-[0.2em] text-[#0052cc] uppercase mb-3'
                }
              >
                {language === 'si' ? 'කාණ්ඩ (Categories)' : 'Categories'}
              </p>

              <div className="space-y-2.5">
                {mobileOpen &&
                  activeCategories.map((cat, idx) => {
                    const animClass = DRAWER_ITEM_ANIMS[idx % DRAWER_ITEM_ANIMS.length];
                    const isActive = activeCategory === cat.id;
                    const title = language === 'si' ? cat.titleSi : cat.titleEn;
                    const subtitle = language === 'si' ? cat.subtitleSi : cat.subtitleEn;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCatalogNav(cat.id)}
                        style={{ animationDelay: `${210 + idx * 75}ms` }}
                        className={`${animClass} group w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border text-left transition-all duration-200 hover:-translate-x-0.5 hover:shadow-md cursor-pointer active:scale-[0.98] ${
                          isActive
                            ? 'bg-[#eff6ff] border-[#0052cc] text-[#0052cc] shadow-xs'
                            : 'bg-white border-blue-100 hover:border-[#0052cc]/45 hover:bg-[#f8fbff] text-[#0b2545]'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="w-11 h-11 rounded-lg bg-[#eff6ff] border border-blue-100 overflow-hidden shrink-0 grid place-items-center">
                            {cat.image ? (
                              <img
                                src={cat.image}
                                alt={title}
                                className={`w-full h-full transition-transform duration-300 group-hover:scale-110 ${
                                  cat.imageStyle === 'cutout'
                                    ? 'object-contain p-1 mix-blend-multiply'
                                    : 'object-cover'
                                }`}
                              />
                            ) : (
                              <LayoutGrid className="w-4 h-4 text-[#0052cc]" />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold leading-snug truncate">
                              {title}
                            </span>
                            {subtitle && (
                              <span className="block text-[11px] text-[#47688c] truncate mt-0.5">
                                {subtitle}
                              </span>
                            )}
                          </span>
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
                            isActive ? 'text-[#0052cc]' : 'text-[#6b8ab0] group-hover:text-[#0052cc]'
                          }`}
                        />
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Drawer Footer Quick Call, Facebook & Install App */}
          {mobileOpen && (
            <div
              style={{ animationDelay: `${280 + activeCategories.length * 75}ms` }}
              className="drawer-anim-pop p-4 border-t border-blue-100 bg-[#f8fbff] shrink-0 space-y-2"
            >
              <PWAInstallButton language={language} variant="drawer" />
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={formatTelHref(siteSettings.contact.p1)}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-3 py-2.5 rounded-full text-xs font-bold shadow-sm transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{language === 'si' ? 'අමතන්න' : 'Call'}</span>
                </a>
                <a
                  href={DEFAULT_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#1877F2] hover:bg-[#1464cc] text-white px-3 py-2.5 rounded-full text-xs font-bold shadow-sm transition-colors"
                >
                  <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
};
