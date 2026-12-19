import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { STARTER_CATEGORIES } from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { FilterCategory, Language, ShowroomCategoryRecord, SiteSettings, Vehicle } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';
import { VehicleImage } from './VehicleImage';

interface CategoryStripProps {
  vehicles: Vehicle[];
  categories?: ShowroomCategoryRecord[];
  siteSettings?: SiteSettings;
  language: Language;
  onSelectCategory: (category: FilterCategory, searchHint?: string) => void;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  vehicles,
  categories = STARTER_CATEGORIES,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  onSelectCategory,
}) => {
  const t = TRANSLATIONS[language].categories;
  const activeCategories = categories.length > 0 ? categories : STARTER_CATEGORIES;
  const sec = siteSettings.categoriesSection;

  return (
    <section className="py-14 lg:py-16 bg-white border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Column */}
        <ScrollReveal direction="right" className="lg:col-span-4">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#0052cc] uppercase">
            {language === 'si' ? sec.kickerSi : sec.kickerEn}
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl font-bold text-[#0b2545] leading-tight mt-2.5 mb-3 [text-wrap:balance]">
            {language === 'si' ? sec.headingSi : sec.headingEn}
          </h2>
          <p className="text-sm text-[#3b5b80] leading-relaxed mb-6">
            {language === 'si' ? sec.subheadingSi : sec.subheadingEn}
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="inline-flex items-center gap-2 border border-[#0052cc] bg-white hover:bg-[#0052cc] text-[#0052cc] hover:text-white px-5 py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer"
          >
            {t.browseAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </ScrollReveal>

        {/* Right Department Showcase Cards */}
        <div className="lg:col-span-8 grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
          {activeCategories.map((dept, idx) => {
            const count = vehicles.filter((v) => v.type === dept.id).length;
            const isCutout = dept.imageStyle === 'cutout';
            const title = language === 'si' ? dept.titleSi : dept.titleEn;
            const subtitle = language === 'si' ? dept.subtitleSi : dept.subtitleEn;

            return (
              <ScrollReveal key={dept.id} delayMs={idx * 65} direction="up" className="h-full">
                <button
                  type="button"
                  onClick={() => onSelectCategory(dept.id)}
                  className="group w-full h-full text-left bg-white/95 backdrop-blur-sm hover:bg-[#f3f7fc] border border-blue-100 border-t-2 border-t-blue-100 hover:border-[#0052cc] hover:border-t-[#0052cc] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1 shadow-[0_4px_18px_rgba(11,37,69,0.04)] hover:shadow-[0_14px_30px_rgba(0,82,204,0.12)] flex flex-col cursor-pointer"
                >
                  <div
                    className={`w-full aspect-[4/3] overflow-hidden m-0 ${
                      isCutout ? 'bg-white p-2.5' : 'bg-[#eff6ff]'
                    }`}
                  >
                    <VehicleImage
                      src={dept.image}
                      alt={title}
                      category={dept.id}
                      className="w-full h-full"
                      imgClassName={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                        isCutout ? 'object-contain mix-blend-multiply' : 'object-cover'
                      }`}
                    />
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-sans text-sm font-bold text-[#0b2545]">{title}</h3>
                      <p className="text-[11px] text-[#47688c] mt-0.5 line-clamp-1">{subtitle}</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] mt-3 pt-2 border-t border-blue-100 tabular-nums">
                      <span className="text-[#47688c]">
                        {count} {t.modelsSuffix}
                      </span>
                      <span className="text-[#0052cc] font-bold inline-flex items-center gap-1">
                        {language === 'si' ? 'බලන්න' : 'Explore'}
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
