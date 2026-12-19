import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Wrench, Zap } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { TRANSLATIONS } from '../i18n/translations';
import { FilterCategory, Language, SiteSettings } from '../types/showroom';

interface HeroSectionProps {
  language: Language;
  siteSettings?: SiteSettings;
  onSelectCategory: (category: FilterCategory) => void;
  onOpenLeasing: () => void;
  onOpenServiceBooking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onSelectCategory,
  onOpenLeasing,
  onOpenServiceBooking,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const t = TRANSLATIONS[language].hero;
  const heroCfg = siteSettings.hero;
  const slides = heroCfg.slides.length > 0 ? heroCfg.slides : DEFAULT_SITE_SETTINGS.hero.slides;
  const safeSlideIndex = slideIndex % slides.length;
  const intervalMs = heroCfg.slideIntervalMs || 4500;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs]);

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handleExplore = (cat: FilterCategory) => {
    onSelectCategory(cat);
  };

  const activeSlide = slides[safeSlideIndex];

  return (
    <section id="home" className="relative bg-[#071f47] overflow-hidden">
      <div className="relative min-h-[500px] sm:min-h-[540px] lg:min-h-[600px] 2xl:min-h-[680px] flex items-center">
        {/* Slow Cinematic Vehicle Background Slideshow */}
        {slides.map((slide, idx) => {
          const isActive = idx === safeSlideIndex;
          return (
            <img
              key={slide.id || slide.src}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={!isActive}
              className={`hero-slide-layer absolute inset-0 w-full h-full object-cover object-center ${
                isActive
                  ? 'opacity-90 scale-100 translate-x-0 z-0'
                  : 'opacity-0 scale-[1.08] translate-x-3 z-0 pointer-events-none'
              }`}
            />
          );
        })}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061c42]/95 via-[#0a2c63]/80 to-[#0d47a1]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061c42]/85 via-transparent to-[#061c42]/30"
        />

        <div className="relative z-10 max-w-[1280px] w-[92%] mx-auto pt-12 pb-28 sm:pt-16 sm:pb-24 lg:py-24 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          {/* Left Hero Copy */}
          <div className="max-w-[580px] w-full animate-rise-in">
            <p className="text-[11px] font-bold tracking-[0.22em] text-blue-200 uppercase">
              {language === 'si' ? heroCfg.kickerSi : heroCfg.kickerEn}
            </p>
            <h1 className="font-sans text-white font-semibold leading-[1.08] tracking-tight text-[clamp(1.95rem,5vw,3.95rem)] mt-3.5 mb-4 sm:mt-4 sm:mb-5 [text-wrap:balance]">
              {language === 'si' ? heroCfg.titleLeadSi : heroCfg.titleLeadEn}{' '}
              <span className="block">
                {language === 'en' ? 'is ' : ''}
                <span className="text-[#93c5fd] italic font-bold">
                  {language === 'si' ? heroCfg.titleBrandSi : heroCfg.titleBrandEn}
                </span>
              </span>
            </h1>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed max-w-[500px]">
              {language === 'si' ? heroCfg.subtitleSi : heroCfg.subtitleEn}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mt-7 sm:mt-8">
              <button
                type="button"
                onClick={() => handleExplore('All')}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-blue-50 text-[#0052cc] px-5 sm:px-6 py-3 sm:py-3.5 text-xs font-bold tracking-wide rounded-full max-w-full sm:whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 shadow-[0_8px_28px_rgba(0,42,115,0.35)] cursor-pointer"
              >
                {language === 'si' ? heroCfg.exploreBtnSi : heroCfg.exploreBtnEn}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              {siteSettings.visibility.showHeroLeasingBtn && (
                <button
                  type="button"
                  onClick={onOpenLeasing}
                  className="inline-flex items-center justify-center gap-2 border border-white/40 hover:border-white bg-white/10 hover:bg-white/20 text-white px-4 sm:px-5 py-3 sm:py-3.5 text-xs font-semibold tracking-wide rounded-full max-w-full sm:whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
                  {language === 'si' ? heroCfg.leasingBtnSi : heroCfg.leasingBtnEn}
                </button>
              )}
              {siteSettings.visibility.showHeroServiceBtn && (
                <button
                  type="button"
                  onClick={onOpenServiceBooking}
                  className="inline-flex items-center justify-center gap-2 border border-white/40 hover:border-white bg-white/10 hover:bg-white/20 text-white px-4 sm:px-5 py-3 sm:py-3.5 text-xs font-semibold tracking-wide rounded-full max-w-full sm:whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
                  {language === 'si' ? heroCfg.serviceBtnSi : heroCfg.serviceBtnEn}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Slide Switcher, Glass Arrows & Progress Bar */}
        <div className="absolute bottom-3.5 sm:bottom-4 left-0 right-0 z-10 max-w-[1280px] w-[92%] mx-auto flex flex-col min-[480px]:flex-row min-[480px]:items-center justify-between gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => handleExplore(activeSlide.category)}
            className="text-[11px] sm:text-xs font-semibold text-blue-100 hover:text-white inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-3 sm:px-3.5 py-1.5 rounded-full transition-colors cursor-pointer max-w-full self-start min-[480px]:self-auto min-w-0"
          >
            <span className="truncate">
              {t.featured}: {activeSlide.label}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-label="Hero showcase slides">
              {slides.map((slide, idx) => {
                const isActive = idx === safeSlideIndex;
                return (
                  <button
                    key={slide.id || slide.label}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Show ${slide.label}`}
                    className={`h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-10 bg-white/30' : 'w-2.5 bg-white/35 hover:bg-white/65'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`prog-${safeSlideIndex}`}
                        className="block w-full h-full bg-white rounded-full animate-hero-progress"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous hero slide"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white grid place-items-center transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next hero slide"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white grid place-items-center transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
