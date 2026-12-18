import React, { useEffect, useState } from 'react';
import { Globe, Home, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { STARTER_CATEGORIES } from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { FilterCategory, Language, ShowroomCategoryRecord, SiteSettings } from '../types/showroom';

interface NavbarProps {
  cartCount: number;
  activeCategory: FilterCategory | null;
  categories?: ShowroomCategoryRecord[];
  siteSettings?: SiteSettings;
  language: Language;
  onToggleLanguage: (next: Language) => void;
  onNavigateHome: (sectionId?: string) => void;
  onSelectCategory: (category: FilterCategory) => void;
  onOpenCart: () => void;
  onFocusSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  activeCategory,
  categories = STARTER_CATEGORIES,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  onToggleLanguage,
  onNavigateHome,
  onSelectCategory,
  onOpenCart,
  onFocusSearch,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const t = TRANSLATIONS[language].nav;
  const activeCategories = categories.length > 0 ? categories : STARTER_CATEGORIES;
  const desktopCategories = activeCategories.slice(0, 5);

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

  const handleCatalogNav = (category: FilterCategory) => {
    setMobileOpen(false);
    onSelectCategory(category);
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
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-blue-100 h-[72px] shadow-xs">
      <div className="max-w-[1280px] w-[92%] mx-auto h-full flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Static Brand Wordmark */}
        <a
          href="#home"
          onClick={handleBrandClick}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0052cc] focus-visible:outline-offset-4"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 bg-[#0052cc] text-white grid place-items-center font-display text-xl font-black italic"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 78%, 18% 100%, 0 100%)' }}
          >
            {siteSettings.brand.badgeLetter}
          </span>
          <span className="font-display text-xl font-black tracking-wide text-[#0b2545]">
            {siteSettings.brand.wordmarkPrimary}{' '}
            <span className="text-[#0052cc]">{siteSettings.brand.wordmarkAccent}</span>
          </span>
        </a>

        {/* Zone 2: Top 5 concise single-line category links */}
        <nav
          aria-label="Store Categories"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-semibold tracking-wide"
        >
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

        {/* Zone 3: Language Switcher + Search + Cart Bag Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language Switcher"
            className="inline-flex items-center bg-[#f3f7fc] border border-blue-200 rounded-full p-0.5 text-[11px] font-bold"
          >
            <Globe className="w-3.5 h-3.5 text-[#0052cc] ml-2 mr-1 hidden sm:block" />
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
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
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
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
            className="hidden sm:grid w-9 h-9 place-items-center rounded-full text-[#33557a] hover:text-[#0052cc] hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] border border-[#0052cc] text-white px-4 py-2 text-xs font-bold tracking-wide rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums shadow-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {t.bag} ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 grid place-items-center text-[#0b2545] hover:text-[#0052cc] cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Blue Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0052cc] to-[#38bdf8] origin-left transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-blue-100 shadow-xl px-6 py-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateHome();
            }}
            className={`py-2 text-left text-sm font-bold inline-flex items-center gap-2 border-b border-blue-50 cursor-pointer ${
              activeCategory === null
                ? 'text-[#0052cc]'
                : 'text-[#0b2545] hover:text-[#0052cc]'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{language === 'si' ? 'මුල් පිටුව (Home)' : 'Home'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleCatalogNav('All')}
            className="py-2 text-left text-sm font-semibold text-[#0b2545] hover:text-[#0052cc] cursor-pointer"
          >
            {t.allCategories}
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCatalogNav(cat.id)}
              className="py-2 text-left text-sm font-semibold text-[#0b2545] hover:text-[#0052cc] cursor-pointer"
            >
              {language === 'si' ? cat.titleSi : cat.titleEn}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
