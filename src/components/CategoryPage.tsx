import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Gauge,
  GitCompareArrows,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  STARTER_CATEGORIES,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  extractTopSpeed,
  formatPrimarySpecValue,
  formatVehiclePrice,
  getVehicleSpecLabels,
} from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import {
  FilterCategory,
  Language,
  ShowroomCategoryRecord,
  SortOption,
  Vehicle,
} from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface CategoryPageProps {
  category: FilterCategory;
  vehicles: Vehicle[];
  categories?: ShowroomCategoryRecord[];
  isLoading: boolean;
  language: Language;
  whatsappNumber: string;
  compareIds: string[];
  initialSearchQuery?: string;
  onBackHome: () => void;
  onSwitchCategory: (cat: FilterCategory) => void;
  onOpenQuickView: (vehicle: Vehicle) => void;
  onBookVehicle: (vehicle: Vehicle, variant: string) => void;
  onToggleCompare: (vehicle: Vehicle) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  category,
  vehicles,
  categories = [],
  isLoading,
  language,
  whatsappNumber,
  compareIds,
  initialSearchQuery = '',
  onBackHome,
  onSwitchCategory,
  onOpenQuickView,
  onBookVehicle,
  onToggleCompare,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<SortOption>('price-asc');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const tNav = TRANSLATIONS[language].nav;
  const tCompare = TRANSLATIONS[language].compare;
  const activeCategories = categories;

  const SWITCH_TABS: { value: FilterCategory; label: string }[] = [
    ...activeCategories.map((cat) => ({
      value: cat.id,
      label: language === 'si' ? cat.titleSi : cat.titleEn,
    })),
    { value: 'All', label: tNav.allCategories },
  ];

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery, category]);

  const matchedIndex = activeCategories.findIndex((c) => c.id === category);
  const matchedCat = matchedIndex >= 0 ? activeCategories[matchedIndex] : undefined;

  const indexCode =
    category === 'All'
      ? 'ALL'
      : matchedIndex >= 0
        ? String(matchedIndex + 1).padStart(2, '0')
        : 'CAT';

  const title =
    category === 'All'
      ? language === 'si'
        ? 'සියලුම වාහන සහ අමතර කොටස්'
        : 'All Vehicles & Genuine Parts'
      : matchedCat
        ? language === 'si'
          ? matchedCat.titleSi
          : matchedCat.titleEn
        : CATEGORY_LABELS[category] || category;

  const subtitle =
    category === 'All'
      ? language === 'si'
        ? 'TVS, TAFE, SUMO සහ ඔරිජිනල් අමතර කොටස් සියල්ල එකම තැනකින්.'
        : 'Complete showroom lineup across TVS, TAFE, SUMO, and OEM accessories.'
      : matchedCat
        ? language === 'si'
          ? matchedCat.descriptionSi || matchedCat.subtitleSi
          : matchedCat.descriptionEn || matchedCat.subtitleEn
        : language === 'si'
          ? 'තෝරාගත් කාණ්ඩයේ වාහන සහ විස්තර.'
          : 'Explore verified models and showroom pricing in this category.';

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = vehicles
    .filter((v) => {
      const matchesCat = category === 'All' || v.type === category;
      const matchesQuery =
        !normalizedQuery ||
        v.name.toLowerCase().includes(normalizedQuery) ||
        v.summary.toLowerCase().includes(normalizedQuery) ||
        v.brand.toLowerCase().includes(normalizedQuery) ||
        v.specs.engine.toLowerCase().includes(normalizedQuery) ||
        v.sku.toLowerCase().includes(normalizedQuery);
      return matchesCat && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') {
        const aUnpriced = a.priceNumeric <= 0 ? 1 : 0;
        const bUnpriced = b.priceNumeric <= 0 ? 1 : 0;
        if (aUnpriced !== bUnpriced) return aUnpriced - bUnpriced;
        return a.priceNumeric - b.priceNumeric;
      }
      if (sortBy === 'price-desc') {
        const aUnpriced = a.priceNumeric <= 0 ? 1 : 0;
        const bUnpriced = b.priceNumeric <= 0 ? 1 : 0;
        if (aUnpriced !== bUnpriced) return aUnpriced - bUnpriced;
        return b.priceNumeric - a.priceNumeric;
      }
      return 0;
    });

  const handleVariantSelect = (vehicleId: string, variant: string) => {
    setSelectedVariants((prev) => ({ ...prev, [vehicleId]: variant }));
  };

  return (
    <section className="min-h-[82vh] bg-[#f3f7fc] py-10 lg:py-14">
      <div className="max-w-[1200px] w-[92%] mx-auto">
        {/* Top Breadcrumb & Category Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-blue-200">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0b2545] hover:text-[#0052cc] bg-white hover:bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-full self-start transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#0052cc]" />
            {language === 'si' ? 'මුල් පිටුවට ආපසු යන්න' : 'Back to Showroom Home'}
          </button>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 lg:flex-wrap lg:overflow-visible lg:pb-0 lg:mx-0 lg:px-0 items-center gap-2 max-w-full">
            {SWITCH_TABS.map((tab) => {
              const active = category === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onSwitchCategory(tab.value)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-full border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0052cc] border-[#0052cc] text-white shadow-sm'
                      : 'bg-white border-blue-200 text-[#33557a] hover:border-[#0052cc] hover:text-[#0052cc]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading Transition State */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-white border border-blue-200 grid place-items-center mb-4 shadow-xs">
              <Loader2 className="w-6 h-6 text-[#0052cc] animate-spin" />
            </div>
            <p className="text-xs font-bold tracking-[0.22em] text-[#0052cc] uppercase">
              {language === 'si' ? `${title} පූරණය වෙමින්...` : `Loading ${title}`}
            </p>
            <p className="text-sm text-[#47688c] mt-1.5">
              {language === 'si'
                ? 'විස්තර, වර්ණ සහ මිල ගණන් සූදානම් කරමින් පවතී...'
                : 'Preparing specifications, variants, and showroom pricing...'}
            </p>

            {/* Clean Blue-White Skeleton Shimmer */}
            <div className="w-full mt-10 space-y-6">
              {[0, 1].map((skeletonIdx) => (
                <div
                  key={skeletonIdx}
                  className="bg-white border border-blue-100 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse"
                >
                  <div className="lg:col-span-5 aspect-[4/3] bg-blue-50 rounded-xl" />
                  <div className="lg:col-span-7 space-y-4 py-2">
                    <div className="h-3 w-28 bg-blue-100 rounded" />
                    <div className="h-7 w-64 bg-blue-100 rounded" />
                    <div className="h-4 w-full bg-blue-50 rounded" />
                    <div className="grid grid-cols-2 gap-3 pt-4">
                      <div className="h-14 bg-blue-50 rounded-lg" />
                      <div className="h-14 bg-blue-50 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Category Page Hero Header */}
            <div className="py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-blue-200">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#0052cc] uppercase tabular-nums">
                  <span>{indexCode}</span>
                  <span aria-hidden="true" className="text-blue-300">
                    ·
                  </span>
                  <span className="text-[#47688c]">
                    {category === 'All'
                      ? 'Complete Inventory'
                      : matchedCat?.titleEn || CATEGORY_LABELS[category] || category}
                  </span>
                </div>
                <h1 className="font-sans text-3xl sm:text-5xl font-bold text-[#0b2545] mt-2 [text-wrap:balance]">
                  {title}
                </h1>
                <p className="text-sm text-[#3b5b80] mt-2 max-w-2xl leading-relaxed">{subtitle}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <div className="relative w-full sm:w-[240px]">
                  <Search className="w-4 h-4 text-[#47688c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'si' ? 'මාදිලිය සොයන්න...' : `Search in ${title}...`}
                    aria-label="Filter items in category"
                    className="w-full h-11 pl-10 pr-9 bg-white border border-blue-200 rounded-full text-sm text-[#0b2545] placeholder:text-[#6b8ab0] focus:outline-none focus:border-[#0052cc]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#47688c] hover:text-[#0b2545] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort items"
                  className="h-11 px-4 bg-white border border-blue-200 rounded-full text-xs font-bold text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                >
                  <option value="featured">
                    {language === 'si' ? 'විශේෂිත පිළිවෙල' : 'Sort: Featured'}
                  </option>
                  <option value="price-asc">
                    {language === 'si' ? 'මිල: අඩු සිට වැඩි' : 'Price: Low to High'}
                  </option>
                  <option value="price-desc">
                    {language === 'si' ? 'මිල: වැඩි සිට අඩු' : 'Price: High to Low'}
                  </option>
                </select>
              </div>
            </div>

            {/* Vertical Showcase List Flowing Down the Page */}
            {filteredItems.length > 0 ? (
              <div className="py-10 space-y-8">
                {filteredItems.map((vehicle, idx) => {
                  const isCutout = vehicle.imageStyle === 'cutout';
                  const activeVariant =
                    selectedVariants[vehicle.id] || vehicle.variants[0] || 'Standard';
                  const isComparing = compareIds.includes(vehicle.id);
                  const topSpeed = extractTopSpeed(vehicle);
                  const whatsAppHref = buildWhatsAppUrl(
                    whatsappNumber,
                    buildVehicleWhatsAppMessage(vehicle, activeVariant, language),
                  );

                  return (
                    <ScrollReveal key={vehicle.id} delayMs={idx * 70} direction="up">
                      <article className="bg-white border border-blue-100 hover:border-[#0052cc]/50 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-300 shadow-sm">
                        {/* Left Image Showcase */}
                        <div className="lg:col-span-5 p-4 lg:p-5 flex items-center justify-center bg-[#f8fbff] border-b lg:border-b-0 lg:border-r border-blue-100">
                          <div
                            className={`w-full aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center ${
                              isCutout ? 'bg-white p-4' : 'bg-[#eff6ff]'
                            }`}
                          >
                            <VehicleImage
                              src={vehicle.image}
                              alt={vehicle.name}
                              category={vehicle.type}
                              className="w-full h-full"
                              imgClassName={`w-full h-full transition-transform duration-500 hover:scale-105 ${
                                isCutout
                                  ? 'object-contain mix-blend-multiply'
                                  : 'object-cover'
                              }`}
                            />
                          </div>
                        </div>

                        {/* Right Full Details & Purchase Module */}
                        <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                              <div className="flex items-center gap-2">
                                <span className="text-[#0052cc]">{vehicle.brand}</span>
                                <span aria-hidden="true" className="text-blue-200">
                                  ·
                                </span>
                                <span className="text-[#47688c] tabular-nums">
                                  SKU: {vehicle.sku}
                                </span>
                              </div>
                              <span className="text-[#1d4ed8]">{vehicle.availability}</span>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mt-2.5">
                              <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545]">
                                {vehicle.name}
                              </h2>
                              <span
                                className={`font-display font-extrabold text-[#0052cc] tabular-nums shrink-0 ${
                                  vehicle.priceNumeric > 0
                                    ? 'text-2xl sm:text-3xl'
                                    : 'text-lg sm:text-xl'
                                }`}
                              >
                                {formatVehiclePrice(vehicle.priceNumeric, language)}
                              </span>
                            </div>

                            <p className="text-sm text-[#3b5b80] leading-relaxed mt-3">
                              {vehicle.summary}
                            </p>

                            {/* Technical Spec Grid */}
                            <div
                              className={`grid grid-cols-2 ${
                                topSpeed ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-4'
                              } gap-2.5 sm:gap-3 mt-5`}
                            >
                              {topSpeed && (
                                <div className="bg-[#eff6ff] border border-[#0052cc]/25 rounded-lg p-2.5 sm:p-3 min-w-0">
                                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0052cc]">
                                    <Gauge className="w-3 h-3 shrink-0" />
                                    {language === 'si' ? 'උපරිම වේගය' : 'Top Speed'}
                                  </span>
                                  <span className="block text-xs font-extrabold text-[#0b2545] mt-1 tabular-nums break-words">
                                    {topSpeed}
                                  </span>
                                </div>
                              )}
                              {(() => {
                                const specLabels = getVehicleSpecLabels(
                                  vehicle.type,
                                  language,
                                  vehicle.specs.transmission,
                                  vehicle.specs.engine,
                                );
                                return (
                                  <>
                                    <div className="bg-[#f3f7fc] border border-blue-100 rounded-lg p-2.5 sm:p-3 min-w-0">
                                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#47688c]">
                                        {specLabels.engine}
                                      </span>
                                      <span className="block text-xs font-bold text-[#0b2545] mt-1 tabular-nums break-words">
                                        {formatPrimarySpecValue(vehicle.type, vehicle.specs.engine)}
                                      </span>
                                    </div>
                                    <div className="bg-[#f3f7fc] border border-blue-100 rounded-lg p-2.5 sm:p-3 min-w-0">
                                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#47688c]">
                                        {specLabels.transmission}
                                      </span>
                                      <span className="block text-xs font-bold text-[#0b2545] mt-1 tabular-nums break-words">
                                        {vehicle.specs.transmission}
                                      </span>
                                    </div>
                                    <div className="bg-[#f3f7fc] border border-blue-100 rounded-lg p-2.5 sm:p-3 min-w-0">
                                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#47688c]">
                                        {specLabels.keyFeature}
                                      </span>
                                      <span className="block text-xs font-bold text-[#0b2545] mt-1 break-words">
                                        {vehicle.specs.keyFeature}
                                      </span>
                                    </div>
                                    <div className="bg-[#f3f7fc] border border-blue-100 rounded-lg p-2.5 sm:p-3 min-w-0">
                                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#47688c]">
                                        {specLabels.warranty}
                                      </span>
                                      <span className="block text-xs font-bold text-[#0b2545] mt-1 tabular-nums break-words">
                                        {vehicle.specs.warranty}
                                      </span>
                                    </div>
                                  </>
                                );
                              })()}
                            </div>

                            {/* Highlights & Variant Selector */}
                            <div className="mt-5 flex flex-col gap-4 pt-4 border-t border-blue-100">
                              <div>
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#47688c] mb-2">
                                  {language === 'si' ? 'වර්ණය / මාදිලිය තෝරන්න' : 'Select Color / Option'}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {vehicle.variants.map((variant) => {
                                    const selected = activeVariant === variant;
                                    return (
                                      <button
                                        key={variant}
                                        type="button"
                                        onClick={() => handleVariantSelect(vehicle.id, variant)}
                                        className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
                                          selected
                                            ? 'bg-[#0052cc] text-white border-[#0052cc]'
                                            : 'bg-white text-[#33557a] border-blue-200 hover:border-[#0052cc]'
                                        }`}
                                      >
                                        {variant}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {vehicle.highlights.length > 0 && (
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#3b5b80]">
                                  {vehicle.highlights.map((hl) => (
                                    <li key={hl} className="flex items-start gap-1.5 min-w-0">
                                      <Check className="w-3.5 h-3.5 text-[#0052cc] shrink-0 mt-0.5" />
                                      <span className="break-words">{hl}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="mt-6 pt-5 border-t border-blue-100 flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <a
                              href={whatsAppHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-sm transition-colors"
                            >
                              <WhatsAppIcon className="w-4 h-4 shrink-0" />
                              {language === 'si' ? 'වැඩි විස්තර' : 'More Details'}
                            </a>

                            {vehicle.isVehicle && (
                              <button
                                type="button"
                                onClick={() => onBookVehicle(vehicle, activeVariant)}
                                className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 text-xs font-bold uppercase tracking-wider rounded-full bg-[#0052cc] hover:bg-[#003d99] text-white inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                              >
                                <CalendarCheck className="w-4 h-4 shrink-0" />
                                {vehicle.type === 'Equipment'
                                  ? language === 'si'
                                    ? 'උපකරණය වෙන් කරන්න'
                                    : 'Book Equipment'
                                  : language === 'si'
                                    ? 'වාහනය වෙන් කරන්න'
                                    : 'Book Vehicle'}
                              </button>
                            )}

                            {vehicle.isVehicle && (
                              <button
                                type="button"
                                onClick={() => onToggleCompare(vehicle)}
                                className={`px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-full border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                  isComparing
                                    ? 'bg-[#0b2545] border-[#0b2545] text-white'
                                    : 'bg-white border-blue-200 hover:border-[#0052cc] text-[#33557a]'
                                }`}
                              >
                                <GitCompareArrows className="w-3.5 h-3.5" />
                                {isComparing
                                  ? language === 'si'
                                    ? 'තෝරාගත්'
                                    : 'Comparing'
                                  : tCompare.buttonLabel}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenQuickView(vehicle)}
                              className={`px-4 py-3 text-xs font-bold rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                vehicle.fullSpecs && vehicle.fullSpecs.length > 0
                                  ? 'bg-[#eff6ff] border border-[#0052cc]/35 hover:bg-[#0052cc] hover:text-white text-[#0052cc]'
                                  : 'font-semibold text-[#33557a] hover:text-[#0052cc]'
                              }`}
                            >
                              {vehicle.fullSpecs && vehicle.fullSpecs.length > 0
                                ? language === 'si'
                                  ? 'සම්පූර්ණ විස්තර / Specs'
                                  : 'Full Specs & Sheet'
                                : language === 'si'
                                  ? 'සම්පූර්ණ විස්තර'
                                  : 'Full Overview'}
                            </button>
                          </div>
                        </div>
                      </article>
                    </ScrollReveal>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white border border-blue-100 rounded-2xl py-16 px-6 text-center my-10">
                <p className="font-sans text-xl font-bold text-[#0b2545]">
                  {language === 'si' ? 'ගැලපෙන වාහන හමු නොවීය' : `No matching items in ${title}`}
                </p>
                <p className="text-sm text-[#47688c] mt-1 mb-5">
                  {language === 'si'
                    ? 'සෙවුම ඉවත් කර නැවත බලන්න.'
                    : 'Clear your search filter or switch to another showroom category.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="bg-[#0052cc] hover:bg-[#003d99] text-white px-5 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                >
                  {language === 'si' ? 'සෙවුම ඉවත් කරන්න' : 'Reset Search'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
