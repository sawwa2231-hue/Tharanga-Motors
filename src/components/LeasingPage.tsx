import React from 'react';
import { ArrowLeft, Calculator, Loader2, ShieldCheck, Wrench } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { ContactConfig, Language, SiteSettings, Vehicle } from '../types/showroom';
import { LeasingAndEnquiry } from './LeasingAndEnquiry';
import { LeasingChecklistAndFaq } from './LeasingChecklistAndFaq';

interface LeasingPageProps {
  vehicles: Vehicle[];
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  language: Language;
  isLoading: boolean;
  preselectedVehicleName?: string;
  onBackHome: () => void;
  onOpenServicePage: () => void;
}

export const LeasingPage: React.FC<LeasingPageProps> = ({
  vehicles,
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  isLoading,
  preselectedVehicleName,
  onBackHome,
  onOpenServicePage,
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
          onClick={onOpenServicePage}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0052cc] hover:text-white bg-white hover:bg-[#0052cc] border border-blue-200 hover:border-[#0052cc] px-4 py-2.5 rounded-full self-start sm:self-auto transition-colors cursor-pointer"
        >
          <Wrench className="w-3.5 h-3.5" />
          {language === 'si' ? 'සර්විස් වෙන්කිරීම වෙත යන්න' : 'Go to Book Service'}
        </button>
      </div>

      {isLoading ? (
        <div className="max-w-[1280px] w-[92%] mx-auto py-20 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-white border border-blue-200 grid place-items-center mb-4 shadow-xs">
            <Loader2 className="w-6 h-6 text-[#0052cc] animate-spin" />
          </div>
          <p className="text-xs font-bold tracking-[0.22em] text-[#0052cc] uppercase">
            {language === 'si' ? 'ලීසිං ගණකය පූරණය වෙමින්...' : 'Loading Leasing & Finance'}
          </p>
          <p className="text-sm text-[#47688c] mt-1.5">
            {language === 'si'
              ? 'මාසික වාරික ගණකය, ලේඛන පරීක්ෂාව සහ මිල ගණන් සූදානම් කරමින් පවතී...'
              : 'Preparing monthly installment estimator, required documents, and quotation desk...'}
          </p>

          <div className="w-full mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-6 space-y-4">
              <div className="h-4 w-32 bg-blue-100 rounded" />
              <div className="h-8 w-56 bg-blue-100 rounded" />
              <div className="h-12 bg-blue-50 rounded-xl" />
              <div className="h-12 bg-blue-50 rounded-xl" />
              <div className="h-24 bg-blue-50 rounded-xl" />
            </div>
            <div className="lg:col-span-7 bg-white border border-blue-100 rounded-2xl p-6 space-y-4">
              <div className="h-4 w-40 bg-blue-100 rounded" />
              <div className="h-8 w-64 bg-blue-100 rounded" />
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
                <div className="h-11 bg-blue-50 rounded-lg" />
              </div>
              <div className="h-12 w-44 bg-blue-100 rounded-full mt-4" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Dedicated Page Title Header */}
          <div className="max-w-[1280px] w-[92%] mx-auto py-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              <Calculator className="w-4 h-4" />
              <span>{language === 'si' ? 'ලීසිං සහ මූල්‍ය පහසුකම්' : 'Leasing & Finance Hub'}</span>
            </div>
            <h1 className="font-sans text-3xl sm:text-5xl font-bold text-[#0b2545] mt-2 [text-wrap:balance]">
              {language === 'si'
                ? 'ලීසිං වාරික ගණකය සහ නිල මිල ගණන්'
                : 'Leasing Calculator & Official Quotations'}
            </h1>
            <p className="text-sm text-[#3b5b80] mt-2.5 max-w-2xl leading-relaxed">
              {language === 'si'
                ? 'ඔබේ මාසික වාරිකය ගණනය කර, අවශ්‍ය ලියකියවිලි පරීක්ෂා කර කන්තලේ ශෝරූම් වෙත කෙලින්ම විමසීමක් යොමු කරන්න.'
                : 'Estimate monthly installments, review required documents for fast approval, and request an official showroom quotation in Kantale.'}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 bg-white border border-blue-200 rounded-full px-4 py-1.5 text-xs font-semibold text-[#0b2545]">
              <ShieldCheck className="w-4 h-4 text-[#0052cc]" />
              <span>
                {language === 'si'
                  ? 'එක්දින ලීසිං සහ RMV ලියාපදිංචි සහාය'
                  : 'Same-day RMV paperwork & partner finance desk'}
              </span>
            </div>
          </div>

          <LeasingAndEnquiry
            vehicles={vehicles}
            contact={contact}
            siteSettings={siteSettings}
            language={language}
            preselectedVehicleName={preselectedVehicleName}
          />

          <LeasingChecklistAndFaq language={language} />
        </>
      )}
    </div>
  );
};
