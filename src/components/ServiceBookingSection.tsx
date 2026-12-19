import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Loader2, Wrench } from 'lucide-react';
import { STARTER_CATEGORIES, buildWhatsAppUrl } from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { createServiceBookingInCloud } from '../services/firestoreService';
import { ContactConfig, Language, ShowroomCategoryRecord, Vehicle } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ServiceBookingSectionProps {
  vehicles: Vehicle[];
  categories?: ShowroomCategoryRecord[];
  contact: ContactConfig;
  language: Language;
}

const SERVICE_TYPES_EN = [
  'First Free Service (500–750 km)',
  'Periodic 3,000 km Service & Oil Change',
  'Engine Tune-Up & Brake Service',
  'TAFE 250-Hour Hydraulic & Filter Service',
  'SUMO Harvester Seasonal Checkup',
  'Warranty Inspection / Repair',
];

const SERVICE_TYPES_SI = [
  'පළමු නොමිලේ සේවාව (500–750 km)',
  'නියමිත 3,000 km සර්විස් සහ ඔයිල් මාරුව',
  'එන්ජින් ටියුන්-අප් සහ බ්‍රේක් පරීක්ෂාව',
  'TAFE පැය 250 හයිඩ්‍රොලික් සහ ෆිල්ටර් සේවාව',
  'SUMO හාවෙස්ටර් කන්න සූදානම් පරීක්ෂාව',
  'වගකීම් පරීක්ෂාව / අලුත්වැඩියාව',
];

const TIME_SLOTS = ['08:00 AM', '10:30 AM', '01:30 PM', '03:30 PM'];

function getTomorrowIsoDate(): string {
  const tomorrow = new Date(Date.now() + 86_400_000);
  return tomorrow.toISOString().slice(0, 10);
}

export const ServiceBookingSection: React.FC<ServiceBookingSectionProps> = ({
  vehicles,
  categories = STARTER_CATEGORIES,
  contact,
  language,
}) => {
  const t = TRANSLATIONS[language].booking;
  const serviceOptions = language === 'si' ? SERVICE_TYPES_SI : SERVICE_TYPES_EN;

  const vehicleCategoryOptions = useMemo(() => {
    const source = categories.length > 0 ? categories : STARTER_CATEGORIES;
    const onlyVehicles = source.filter((c) => c.isVehicleCategory);
    return onlyVehicles.length > 0 ? onlyVehicles : STARTER_CATEGORIES.filter((c) => c.isVehicleCategory);
  }, [categories]);

  const [vehicleCategory, setVehicleCategory] = useState<string>(
    vehicleCategoryOptions[0]?.id || 'Bike',
  );
  const [vehicleModel, setVehicleModel] = useState('TVS Apache RTR 160 4V (USD)');
  const [plateOrChassis, setPlateOrChassis] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_TYPES_EN[1]);
  const [preferredDate, setPreferredDate] = useState(getTomorrowIsoDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{
    bookingRef: string;
    waMessage: string;
  } | null>(null);

  const modelSuggestions = useMemo(
    () => vehicles.filter((v) => v.type === vehicleCategory).map((v) => v.name),
    [vehicles, vehicleCategory],
  );

  const handleCategoryChange = (cat: string) => {
    setVehicleCategory(cat);
    const firstMatch = vehicles.find((v) => v.type === cat);
    if (firstMatch) {
      setVehicleModel(firstMatch.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanModel = vehicleModel.trim();

    if (cleanName.length < 2) {
      setError(
        language === 'si' ? 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.' : 'Please enter your full name.',
      );
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setError(
        language === 'si'
          ? 'කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.'
          : 'Please enter a valid mobile number.',
      );
      return;
    }
    if (cleanModel.length < 2) {
      setError(
        language === 'si' ? 'කරුණාකර වාහන මාදිලිය ඇතුළත් කරන්න.' : 'Please enter your vehicle model.',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    const bookingRef = `SRV-${String(Date.now()).slice(-4)}`;

    try {
      await createServiceBookingInCloud({
        bookingRef,
        customerName: cleanName,
        phone: cleanPhone,
        vehicleCategory,
        vehicleModel: cleanModel,
        plateOrChassis: plateOrChassis.trim(),
        serviceType,
        preferredDate,
        timeSlot,
        notes: notes.trim(),
      });

      const waMessage = `Service Booking #${bookingRef} - THARANGA TVS MOTORS\nName: ${cleanName}\nPhone: ${cleanPhone}\nCategory: ${vehicleCategory}\nModel: ${cleanModel}${
        plateOrChassis.trim() ? `\nPlate/Chassis: ${plateOrChassis.trim()}` : ''
      }\nService: ${serviceType}\nDate: ${preferredDate} at ${timeSlot}${
        notes.trim() ? `\nNotes: ${notes.trim()}` : ''
      }`;

      setConfirmed({ bookingRef, waMessage });
    } catch {
      setError(
        language === 'si'
          ? 'දත්ත සුරැකීමේ දෝෂයක් ඇතිවිය. කරුණාකර නැවත උත්සාහ කරන්න.'
          : 'Could not save booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="service-booking" className="py-14 lg:py-16 bg-white border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto">
        <ScrollReveal direction="up">
          <div className="bg-[#f3f7fc] border border-blue-200 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Workshop Overview */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
                <Wrench className="w-4 h-4" />
                <span>{t.kicker}</span>
              </div>
              <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545] mt-2.5 leading-tight">
                {t.title}
              </h2>
              <p className="text-sm text-[#3b5b80] leading-relaxed mt-3">{t.subtitle}</p>

              <div className="mt-6 space-y-3 text-xs text-[#33557a]">
                <div className="bg-white border border-blue-100 rounded-xl p-4">
                  <span className="font-bold text-[#0b2545] block">
                    {language === 'si'
                      ? 'TVS මෝටර් බයික් සහ ස්කූටර් සර්විස්'
                      : 'TVS Two-Wheeler Express Bays'}
                  </span>
                  <span className="text-[#47688c] mt-1 block">
                    {language === 'si'
                      ? 'නියම 10W-40 සින්තටික් ඔයිල්, ඔරිජිනල් ෆිල්ටර් සහ EFI පරීක්ෂාව.'
                      : 'Genuine 10W-40 synthetic oil, OEM filters, chain tension, and EFI diagnostics.'}
                  </span>
                </div>
                <div className="bg-white border border-blue-100 rounded-xl p-4">
                  <span className="font-bold text-[#0b2545] block">
                    {language === 'si'
                      ? 'TAFE ට්‍රැක්ටර් සහ SUMO හාවෙස්ටර්'
                      : 'TAFE, Massey, SUMO & Yanmar Agri Care'}
                  </span>
                  <span className="text-[#47688c] mt-1 block">
                    {language === 'si'
                      ? 'පැය 250 ෆිල්ටර් සේවා, හයිඩ්‍රොලික් පරීක්ෂාව සහ ක්ෂේත්‍ර සහාය.'
                      : '250-hour Simpson diesel filter service, OIB brake care, and seasonal harvest prep.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Booking Form */}
            <div className="lg:col-span-7 bg-white border border-blue-200 rounded-2xl p-6 sm:p-7 shadow-xs">
              {confirmed ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 bg-[#eff6ff] border border-blue-200 rounded-xl p-4">
                    <CheckCircle2 className="w-6 h-6 text-[#0052cc] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#0052cc]">
                        {t.successTitle} · {confirmed.bookingRef}
                      </p>
                      <p className="text-xs text-[#33557a] mt-1 leading-relaxed">
                        {language === 'si'
                          ? 'ඔබේ සේවා වේලාව අපගේ පද්ධතියට සුරැකිණි. WhatsApp මගින්ද ක්ෂණිකව තහවුරු කරගත හැකිය.'
                          : 'Your appointment is saved to our Kantale workshop schedule. Tap below to send confirmation on WhatsApp.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppUrl(contact.wa, confirmed.waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_8px_20px_rgba(37,211,102,0.3)] transition-all hover:-translate-y-0.5"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      {language === 'si' ? 'WhatsApp තහවුරු කිරීම' : 'Send via WhatsApp'}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmed(null);
                        setNotes('');
                        setPlateOrChassis('');
                      }}
                      className="text-xs font-bold text-[#33557a] hover:text-[#0b2545] px-3 py-2 cursor-pointer"
                    >
                      {language === 'si' ? 'තවත් වේලාවක් වෙන් කරන්න' : 'Book Another Slot'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Category Selector Pills */}
                  <div>
                    <span className="block text-xs font-semibold text-[#0b2545] mb-2">
                      {language === 'si' ? 'වාහන වර්ගය' : 'Vehicle Type'}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {vehicleCategoryOptions.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryChange(cat.id)}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                            vehicleCategory === cat.id
                              ? 'bg-[#0052cc] border-[#0052cc] text-white'
                              : 'bg-[#f8fbff] border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                          }`}
                        >
                          {language === 'si' ? cat.titleSi : cat.titleEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="srv-model"
                        className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                      >
                        {language === 'si' ? 'වාහන මාදිලිය' : 'Vehicle Model'}
                      </label>
                      <input
                        id="srv-model"
                        list="srv-model-list"
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                      <datalist id="srv-model-list">
                        {modelSuggestions.map((m) => (
                          <option key={m} value={m} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label
                        htmlFor="srv-plate"
                        className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                      >
                        {language === 'si'
                          ? 'ලියාපදිංචි අංකය (ඇත්නම්)'
                          : 'Number Plate / Chassis (Optional)'}
                      </label>
                      <input
                        id="srv-plate"
                        type="text"
                        value={plateOrChassis}
                        onChange={(e) => setPlateOrChassis(e.target.value)}
                        placeholder="e.g. EP BJA-4512"
                        className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="srv-type"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'අවශ්‍ය සේවාව' : 'Service Package'}
                    </label>
                    <select
                      id="srv-type"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                    >
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="srv-date"
                        className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                      >
                        {language === 'si' ? 'කැමති දිනය' : 'Preferred Date'}
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#47688c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="srv-date"
                          type="date"
                          min={new Date().toISOString().slice(0, 10)}
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full h-10 pl-9 pr-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] tabular-nums focus:outline-none focus:border-[#0052cc]"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                        {language === 'si' ? 'කැමති වේලාව' : 'Time Slot'}
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`h-10 text-xs font-bold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                              timeSlot === slot
                                ? 'bg-[#0052cc] border-[#0052cc] text-white'
                                : 'bg-[#f8fbff] border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="srv-name"
                        className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                      >
                        {language === 'si' ? 'ඔබේ නම' : 'Your Full Name'}
                      </label>
                      <input
                        id="srv-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={language === 'si' ? 'නම ඇතුළත් කරන්න' : 'e.g. Kamal Bandara'}
                        className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="srv-phone"
                        className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                      >
                        {language === 'si' ? 'දුරකථන අංකය' : 'Mobile Number'}
                      </label>
                      <input
                        id="srv-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 7X XXX XXXX"
                        className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] tabular-nums focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="srv-notes"
                      className="block text-xs font-semibold text-[#0b2545] mb-1.5"
                    >
                      {language === 'si' ? 'විශේෂ සටහන් (අත්‍යවශ්‍ය නොවේ)' : 'Service Notes (Optional)'}
                    </label>
                    <input
                      id="srv-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        language === 'si'
                          ? 'උදා: බ්‍රේක් පරීක්ෂාව හෝ ඔයිල් මාරුව'
                          : 'e.g. Brake check or mileage reading'
                      }
                      className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.submitBtn}
                  </button>
                </form>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
