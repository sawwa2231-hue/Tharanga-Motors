import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { Language, SiteSettings } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';

interface FeatureAndServicesProps {
  language: Language;
  siteSettings?: SiteSettings;
  onOpenLeasing: () => void;
}

export const FeatureAndServices: React.FC<FeatureAndServicesProps> = ({
  language,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onOpenLeasing,
}) => {
  const sec = siteSettings.servicesSection;
  const serviceCards =
    sec.cards && sec.cards.length > 0 ? sec.cards : DEFAULT_SITE_SETTINGS.servicesSection.cards;

  return (
    <section id="services" className="bg-[#f3f7fc] border-t border-blue-100 py-14 lg:py-16">
      <div className="max-w-[1280px] w-[92%] mx-auto space-y-10">
        {/* Dealership Feature Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-[0_10px_32px_rgba(11,37,69,0.06)]">
          <ScrollReveal direction="right" className="relative min-h-[260px] lg:min-h-[360px] overflow-hidden">
            <img
              src={sec.featureImage || DEFAULT_SITE_SETTINGS.servicesSection.featureImage}
              alt={`${siteSettings.brand.fullName} showroom and service floor`}
              className="w-full h-full object-cover object-center"
            />
          </ScrollReveal>

          <ScrollReveal direction="left" className="px-6 py-10 sm:px-10 lg:px-12 flex flex-col justify-center">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#0052cc] uppercase">
              {language === 'si' ? sec.kickerSi : sec.kickerEn}
            </p>
            <h2 className="font-sans text-3xl sm:text-4xl font-bold text-[#0b2545] leading-tight mt-2.5 mb-3 [text-wrap:balance]">
              {language === 'si' ? sec.headingSi : sec.headingEn}
            </h2>
            <p className="text-sm text-[#3b5b80] leading-relaxed max-w-md">
              {language === 'si' ? sec.bodySi : sec.bodyEn}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onOpenLeasing}
                className="inline-flex items-center justify-center gap-2 bg-[#0052cc] hover:bg-[#003d99] text-white px-5 py-3 text-xs font-bold tracking-wide rounded-full max-w-full sm:whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {language === 'si' ? sec.ctaSi : sec.ctaEn}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>
        </div>

        {/* 4-Column Showroom Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {serviceCards.map((service, idx) => (
            <ScrollReveal key={service.index} delayMs={idx * 75} direction="up" className="h-full">
              <div className="h-full bg-white/95 backdrop-blur-sm border border-blue-100 border-t-2 border-t-blue-100 hover:border-[#0052cc]/40 hover:border-t-[#0052cc] rounded-xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-[0_4px_18px_rgba(11,37,69,0.04)] hover:shadow-[0_14px_30px_rgba(0,82,204,0.1)]">
                <div>
                  <span className="font-display text-2xl font-extrabold text-[#0052cc] tabular-nums">
                    {service.index}
                  </span>
                  <h3 className="font-sans text-sm font-bold text-[#0b2545] mt-2 mb-2">
                    {language === 'si' ? service.titleSi : service.titleEn}
                  </h3>
                  <p className="text-xs text-[#47688c] leading-relaxed">
                    {language === 'si' ? service.descriptionSi : service.descriptionEn}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
