import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, Loader2, PhoneCall } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { buildWhatsAppUrl, formatTelHref } from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { createEnquiryInCloud } from '../services/firestoreService';
import { ContactConfig, Language, SiteSettings, Vehicle } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface LeasingAndEnquiryProps {
  vehicles: Vehicle[];
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  language: Language;
  preselectedVehicleName?: string;
}

const TENURE_OPTIONS = [12, 24, 36, 48, 60];

export const LeasingAndEnquiry: React.FC<LeasingAndEnquiryProps> = ({
  vehicles,
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  preselectedVehicleName,
}) => {
  const t = TRANSLATIONS[language].leasing;

  const [vehiclePriceLkr, setVehiclePriceLkr] = useState<number>(795000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(30);
  const [tenureMonths, setTenureMonths] = useState<number>(36);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedModel, setSelectedModel] = useState(
    preselectedVehicleName || vehicles[0]?.name || 'TVS Apache RTR 160 4V (USD)',
  );
  const [enquiryType, setEnquiryType] = useState<
    'Cash Quotation' | 'Leasing Plan' | 'Showroom Visit / Test Ride' | 'Genuine Parts & Service'
  >('Leasing Plan');
  const [area, setArea] = useState('Kantale');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<{
    refCode: string;
    summaryText: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedVehicleName) {
      setSelectedModel(preselectedVehicleName);
      const matched = vehicles.find((v) => v.name === preselectedVehicleName);
      if (matched && matched.priceNumeric > 100000) {
        setVehiclePriceLkr(matched.priceNumeric);
      }
    }
  }, [preselectedVehicleName, vehicles]);

  const downPaymentAmount = Math.round((vehiclePriceLkr * downPaymentPercent) / 100);
  const financedAmount = Math.max(0, vehiclePriceLkr - downPaymentAmount);
  const annualIndicativeRate = (siteSettings.commerce.leasingAnnualRatePercent || 14) / 100;
  const totalInterest = financedAmount * annualIndicativeRate * (tenureMonths / 12);
  const estimatedMonthly =
    tenureMonths > 0 ? Math.round((financedAmount + totalInterest) / tenureMonths) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setFormError(
        language === 'si' ? 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.' : 'Please enter your full name.',
      );
      return;
    }
    if (digitsOnly.length < 9) {
      setFormError(
        language === 'si'
          ? 'කරුණාකර නිවැරදි ශ්‍රී ලංකා ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.'
          : 'Please enter a valid Sri Lankan mobile number.',
      );
      return;
    }

    setFormError('');
    setSubmitting(true);
    const refCode = `TTM-${String(Date.now()).slice(-4)}`;

    try {
      await createEnquiryInCloud({
        refCode,
        customerName: cleanName,
        phone: cleanPhone,
        area: area.trim() || 'Kantale',
        selectedModel,
        enquiryType,
        notes: notes.trim(),
      });

      const summaryText = `Hello THARANGA TVS MOTORS (Ref: ${refCode}),\nName: ${cleanName}\nPhone: ${cleanPhone}\nArea: ${area}\nVehicle: ${selectedModel}\nEnquiry: ${enquiryType}${
        notes.trim() ? `\nNotes: ${notes.trim()}` : ''
      }`;

      setSubmittedRef({ refCode, summaryText });
    } catch {
      setFormError(
        language === 'si'
          ? 'විමසීම සුරැකීමේ දෝෂයක් ඇතිවිය. කරුණාකර නැවත උත්සාහ කරන්න.'
          : 'Could not save enquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="leasing" className="py-14 lg:py-18 bg-white border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Indicative Leasing & Finance Estimator */}
        <ScrollReveal direction="up" className="lg:col-span-5">
          <div className="bg-[#f3f7fc] border border-blue-100 rounded-2xl p-4 sm:p-7">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              <Calculator className="w-4 h-4" />
              <span>{t.calcKicker}</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545] mt-2 mb-2">
              {t.calcTitle}
            </h2>
            <p className="text-xs text-[#47688c] leading-relaxed mb-6">{t.calcDesc}</p>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#33557a] mb-1.5">
                  <label htmlFor="est-price">{t.priceLabel}</label>
                  <span className="tabular-nums text-[#0b2545] font-bold">
                    LKR {vehiclePriceLkr.toLocaleString('en-LK')}
                  </span>
                </div>
                <input
                  id="est-price"
                  type="range"
                  min={500000}
                  max={6500000}
                  step={25000}
                  value={vehiclePriceLkr}
                  onChange={(e) => setVehiclePriceLkr(Number(e.target.value))}
                  className="w-full accent-[#0052cc] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#47688c] tabular-nums mt-1">
                  <span>LKR 500,000</span>
                  <span>LKR 6,500,000</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#33557a] mb-1.5">
                  <label htmlFor="est-down">
                    {t.downLabel} ({downPaymentPercent}%)
                  </label>
                  <span className="tabular-nums text-[#0b2545] font-bold">
                    LKR {downPaymentAmount.toLocaleString('en-LK')}
                  </span>
                </div>
                <input
                  id="est-down"
                  type="range"
                  min={20}
                  max={60}
                  step={5}
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="w-full accent-[#0052cc] cursor-pointer"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#33557a] mb-2">
                  {t.tenureLabel}
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {TENURE_OPTIONS.map((months) => (
                    <button
                      key={months}
                      type="button"
                      onClick={() => setTenureMonths(months)}
                      className={`py-2 text-xs font-bold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                        tenureMonths === months
                          ? 'bg-[#0052cc] border-[#0052cc] text-white'
                          : 'bg-white border-blue-200 text-[#0b2545] hover:border-[#0052cc]'
                      }`}
                    >
                      {months}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-blue-200 rounded-xl p-4 mt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-4">
                  <span className="text-xs font-bold text-[#47688c] uppercase tracking-wider">
                    {t.monthlyLabel}
                  </span>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#0052cc] tabular-nums">
                    LKR {estimatedMonthly.toLocaleString('en-LK')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#33557a] mt-2 pt-2 border-t border-blue-100 tabular-nums">
                  <span>{t.principalLabel}</span>
                  <span>LKR {financedAmount.toLocaleString('en-LK')}</span>
                </div>
                <p className="text-[11px] text-[#47688c] mt-2 leading-snug">{t.disclaimer}</p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Request Official Showroom Quote / Visit */}
        <ScrollReveal direction="up" delayMs={100} className="lg:col-span-7">
          <div className="border border-blue-200 rounded-2xl p-6 sm:p-8 bg-white shadow-xs">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              {t.deskKicker}
            </p>
            <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545] mt-2 mb-2">
              {t.deskTitle}
            </h2>
            <p className="text-sm text-[#47688c] mb-6">{t.deskDesc}</p>

            {submittedRef ? (
              <div className="bg-[#f3f7fc] border border-blue-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#0052cc] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-sans text-lg font-bold text-[#0b2545]">
                      {language === 'si'
                        ? `විමසීම සුරැකිණි · යොමු අංකය ${submittedRef.refCode}`
                        : `Enquiry Saved · Ref ${submittedRef.refCode}`}
                    </h3>
                    <p className="text-xs text-[#3b5b80] leading-relaxed mt-1">
                      {language === 'si'
                        ? `ඔබේ විමසීම කන්තලේ කාර්ය මණ්ඩල පද්ධතියට සුරැකිණි. පහතින් WhatsApp හරහාද ක්ෂණිකව යොමු කළ හැකිය.`
                        : `Saved to our showroom queue. Click below to also send directly to our WhatsApp desk (${siteSettings.brand.weekdaysEn}).`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-5">
                  <a
                    href={buildWhatsAppUrl(contact.wa, submittedRef.summaryText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_8px_20px_rgba(37,211,102,0.3)] transition-all hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    {language === 'si' ? 'WhatsApp වෙත යොමු කරන්න' : 'Send via WhatsApp Now'}
                  </a>
                  <a
                    href={formatTelHref(contact.p1)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 border border-blue-200 text-[#0052cc] px-5 py-3 text-xs font-bold uppercase tracking-wider rounded-full tabular-nums transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    {contact.p1}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setCustomerName('');
                      setCustomerPhone('');
                      setNotes('');
                    }}
                    className="text-xs font-bold text-[#33557a] hover:text-[#0b2545] px-2 py-2 cursor-pointer"
                  >
                    {language === 'si' ? 'නව විමසීමක්' : 'New Enquiry'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'සම්පූර්ණ නම' : 'Full Name'}
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ruwan Perera"
                      className="w-full h-11 px-3.5 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] placeholder:text-[#6b8ab0] focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'දුරකථන අංකය' : 'Mobile Number'}
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. +94 7X XXX XXXX"
                      className="w-full h-11 px-3.5 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] placeholder:text-[#6b8ab0] tabular-nums focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-model"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'වාහන / භාණ්ඩ මාදිලිය' : 'Product / Vehicle Model'}
                    </label>
                    <select
                      id="quote-model"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full h-11 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} ({v.brand})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-type"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'විමසීම් වර්ගය' : 'Enquiry Type'}
                    </label>
                    <select
                      id="quote-type"
                      value={enquiryType}
                      onChange={(e) =>
                        setEnquiryType(
                          e.target.value as
                            | 'Cash Quotation'
                            | 'Leasing Plan'
                            | 'Showroom Visit / Test Ride'
                            | 'Genuine Parts & Service',
                        )
                      }
                      className="w-full h-11 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                    >
                      <option value="Leasing Plan">Leasing Plan &amp; Down Payment</option>
                      <option value="Cash Quotation">Cash Price Quotation</option>
                      <option value="Showroom Visit / Test Ride">Showroom Visit / Test Ride</option>
                      <option value="Genuine Parts & Service">Genuine Parts &amp; Service</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-area"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'නගරය / ප්‍රදේශය' : 'Town / Area'}
                    </label>
                    <input
                      id="quote-area"
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="Kantale / Trincomalee / Seruwila"
                      className="w-full h-11 px-3.5 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] placeholder:text-[#6b8ab0] focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-notes"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'වර්ණය හෝ වෙනත් සටහන්' : 'Color or Attachment Notes (Optional)'}
                    </label>
                    <input
                      id="quote-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred color or tractor implements"
                      className="w-full h-11 px-3.5 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] placeholder:text-[#6b8ab0] focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.submitBtn}
                  </button>
                  <span className="text-xs text-[#47688c] tabular-nums">
                    {language === 'si' ? siteSettings.brand.addressSi : siteSettings.brand.addressEn} · {contact.p1}
                  </span>
                </div>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
