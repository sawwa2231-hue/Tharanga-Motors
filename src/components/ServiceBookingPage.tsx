import React from 'react';
import { ArrowLeft, Calculator, Clock, Loader2, PhoneCall, ShieldCheck, Wrench } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { formatTelHref } from '../data/showroomData';
import { ContactConfig, Language, ShowroomCategoryRecord, SiteSettings, Vehicle } from '../types/showroom';
import { ServiceBookingSection } from './ServiceBookingSection';

interface ServiceBookingPageProps {
  vehicles: Vehicle[];
  categories?: ShowroomCategoryRecord[];
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  language: Language;
  isLoading: boolean;
  onBackHome: () => void;
  onOpenLeasingPage: () => void;
}

export const ServiceBookingPage: React.FC<ServiceBookingPageProps> = ({
  vehicles,
  categories,
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  isLoading,
  onBackHome,
  onOpenLeasingPage,
}) => {
  return (
    <div className="min-h-[82vh] bg-[#f3f7fc]">
      {/* Top Bar */}
      <div className="max-w-[1280px] w-[92%] mx-auto pt-8 pb-6 border-b border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0b2545] hover:text-[#0052cc] bg-white hover:bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-full self-start transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0052cc]" />
          {language === 'si' ? 'මුල් පිටුවට ආපසු යන්න' : 'Back to Showroom Home'}
        </button>

        <button
          type="button"
          onClick={onOpenLeasingPage}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0052cc] hover:text-white bg-white hover:bg-[#0052cc] border border-blue-200 hover:border-[#0052cc] px-4 py-2.5 rounded-full self-start sm:self-auto transition-colors cursor-pointer"
        >
          <Calculator className="w-3.5 h-3.5" />
          {language === 'si' ? 'ලීසිං ගණකය වෙත යන්න' : 'Go to Leasing Calculator'}
        </button>
      </div>

      {isLoading ? (
        <div className="max-w-[1280px] w-[92%] mx-auto py-20 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-white border border-blue-200 grid place-items-center mb-4 shadow-xs">
            <Loader2 className="w-6 h-6 text-[#0052cc] animate-spin" />
          </div>
          <p className="text-xs font-bold tracking-[0.22em] text-[#0052cc] uppercase">
            {language === 'si' ? 'සර්විස් වෙන්කිරීම පූරණය වෙමින්...' : 'Loading Workshop Service Booking'}
          </p>
          <p className="text-sm text-[#47688c] mt-1.5">
            {language === 'si'
              ? 'සේවා වේලාවන්, පැකේජ සහ කාලසටහන් සූදානම් කරමින් පවතී...'
              : 'Preparing workshop service slots, packages, and technician bays...'}
          </p>

          <div className="w-full mt-10 bg-white border border-blue-100 rounded-2xl p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 animate-pulse">
            <div className="lg:col-span-5 space-y-4">
              <div className="h-4 w-36 bg-blue-100 rounded" />
              <div className="h-8 w-52 sm:w-64 max-w-full bg-blue-100 rounded" />
              <div className="h-20 bg-blue-50 rounded-xl" />
              <div className="h-20 bg-blue-50 rounded-xl" />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="h-10 bg-blue-50 rounded-lg" />
                <div className="h-10 bg-blue-50 rounded-lg" />
                <div className="h-10 bg-blue-50 rounded-lg" />
                <div className="h-10 bg-blue-50 rounded-lg" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
              </div>
              <div className="h-12 w-48 bg-blue-100 rounded-full" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Dedicated Workshop Page Header */}
          <div className="max-w-[1280px] w-[92%] mx-auto py-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              <Wrench className="w-4 h-4" />
              <span>{language === 'si' ? 'කන්තලේ බලයලත් සේවා මධ්‍යස්ථානය' : 'Authorized Kantale Workshop'}</span>
            </div>
            <h1 className="font-sans text-3xl sm:text-5xl font-bold text-[#0b2545] mt-2 [text-wrap:balance]">
              {language === 'si'
                ? 'වාහන සේවා සහ අලුත්වැඩියා වෙන්කිරීම'
                : 'Book Authorized Vehicle Service & Repair'}
            </h1>
            <p className="text-sm text-[#3b5b80] mt-2.5 max-w-2xl leading-relaxed">
              {language === 'si'
                ? 'TVS මෝටර් බයික්, ස්කූටර්, TAFE ට්‍රැක්ටර් සහ SUMO හාවෙස්ටර් සඳහා නියම අමතර කොටස් සමඟ ඔබ කැමති දිනයක් හා වේලාවක් වෙන් කරගන්න.'
                : 'Reserve your preferred service bay and time slot for TVS bikes, scooters, TAFE tractors, and Browns SUMO harvesters using 100% genuine OEM parts.'}
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-[#0b2545]">
              <div className="inline-flex items-center gap-2 bg-white border border-blue-200 rounded-full px-4 py-2">
                <Clock className="w-4 h-4 text-[#0052cc]" />
                <span>
                  {language === 'si' ? siteSettings.brand.weekdaysSi : siteSettings.brand.weekdaysEn}
                </span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white border border-blue-200 rounded-full px-4 py-2">
                <ShieldCheck className="w-4 h-4 text-[#0052cc]" />
                <span>
                  {language === 'si' ? 'නොමිලේ සේවා වාර හා වගකීම් පරීක්ෂාව' : 'Official Free Services & Warranty Support'}
                </span>
              </div>
              <a
                href={formatTelHref(contact.p1)}
                className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 border border-blue-200 rounded-full px-4 py-2 text-[#0052cc] font-bold tabular-nums transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{contact.p1}</span>
              </a>
            </div>
          </div>

          <ServiceBookingSection
            vehicles={vehicles}
            categories={categories}
            contact={contact}
            language={language}
          />
        </>
      )}
    </div>
  );
};
