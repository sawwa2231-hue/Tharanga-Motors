import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Gauge,
  Loader2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  extractTopSpeed,
  formatPrimarySpecValue,
  formatVehiclePrice,
  getVehicleSpecLabels,
} from '../data/showroomData';
import {
  createVehicleBookingInCloud,
  generateVehicleBookingRef,
  notifyBookingAlertApi,
} from '../services/firestoreService';
import {
  Language,
  Vehicle,
  VehicleBookingPaymentType,
} from '../types/showroom';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  whatsappNumber: string;
  language?: Language;
  initialMode?: 'details' | 'book';
  initialVariant?: string;
  onClose: () => void;
  onRequestQuote: (vehicleName: string) => void;
}

const BOOKING_TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 05:30 PM',
];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  whatsappNumber,
  language = 'en',
  initialMode = 'details',
  initialVariant,
  onClose,
  onRequestQuote,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [viewMode, setViewMode] = useState<'details' | 'book' | 'confirmed'>('details');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [town, setTown] = useState('Kantale');
  const [paymentType, setPaymentType] = useState<VehicleBookingPaymentType>('Cash');
  const [preferredDate, setPreferredDate] = useState(getTomorrowIso);
  const [timeSlot, setTimeSlot] = useState(BOOKING_TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState('');
  const [showSpecSheet, setShowSpecSheet] = useState(false);

  useEffect(() => {
    if (vehicle) {
      const nextVariant =
        initialVariant && vehicle.variants.includes(initialVariant)
          ? initialVariant
          : vehicle.variants[0] || 'Standard';
      setSelectedVariant(nextVariant);
      setViewMode(vehicle.isVehicle && initialMode === 'book' ? 'book' : 'details');
      setFormError('');
      setConfirmedRef('');
      setNotes('');
      setShowSpecSheet(false);
      setPreferredDate(getTomorrowIso());
      setPaymentType(vehicle.availability === 'Pre-Order' ? 'Pre-Order Reservation' : 'Cash');
    }
  }, [vehicle, initialMode, initialVariant]);

  useEffect(() => {
    if (!vehicle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSpecSheet) {
          setShowSpecSheet(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vehicle, onClose, showSpecSheet]);

  if (!vehicle) return null;

  const isSi = language === 'si';
  const activeVariant = selectedVariant || vehicle.variants[0] || 'Standard';
  const isCutout = vehicle.imageStyle === 'cutout';
  const topSpeed = extractTopSpeed(vehicle);
  const whatsAppHref = buildWhatsAppUrl(
    whatsappNumber,
    buildVehicleWhatsAppMessage(vehicle, activeVariant, language),
  );

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanTown = town.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setFormError(isSi ? 'කරුණාකර ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න.' : 'Please enter your full name.');
      return;
    }
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setFormError(
        isSi
          ? 'කරුණාකර නිවැරදි දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 077 123 4567).'
          : 'Please enter a valid phone number (e.g. 077 123 4567).',
      );
      return;
    }
    if (cleanTown.length < 2) {
      setFormError(isSi ? 'කරුණාකර ඔබගේ නගරය / ප්‍රදේශය ඇතුළත් කරන්න.' : 'Please enter your town or area.');
      return;
    }
    if (!preferredDate) {
      setFormError(isSi ? 'කරුණාකර දිනයක් තෝරන්න.' : 'Please choose a preferred date.');
      return;
    }

    const bookingRef = generateVehicleBookingRef();
    const payload = {
      bookingRef,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      vehicleSku: vehicle.sku,
      variant: activeVariant,
      priceNumeric: vehicle.priceNumeric,
      availability: vehicle.availability,
      customerName: cleanName,
      phone: cleanPhone,
      town: cleanTown,
      paymentType,
      preferredDate,
      timeSlot,
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      await createVehicleBookingInCloud(payload);
      // Fire email alert in background without blocking or failing the booking confirmation
      void notifyBookingAlertApi(payload);
      setConfirmedRef(bookingRef);
      setViewMode('confirmed');
    } catch {
      setFormError(
        isSi
          ? 'Booking එක save කිරීමේදී දෝෂයක් ඇතිවිය. කරුණාකර අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.'
          : 'Could not submit your booking right now. Please check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#061c42]/70 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-blue-200 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92dvh] overflow-y-auto text-[#0b2545]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Product Display & Specs */}
        <div className="bg-[#f3f7fc] p-4 sm:p-6 flex flex-col justify-between min-h-[220px] border-b md:border-b-0 md:border-r border-blue-100 min-w-0">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#47688c] tabular-nums">
            <span>SKU: {vehicle.sku}</span>
            <span className="text-[#0052cc]">{vehicle.availability}</span>
          </div>
          <div
            className={`my-4 rounded-xl overflow-hidden border border-blue-100 ${
              isCutout ? 'bg-white p-4' : 'bg-[#eff6ff]'
            }`}
          >
            <VehicleImage
              src={vehicle.image}
              alt={vehicle.name}
              category={vehicle.type}
              className="w-full h-56"
              imgClassName={`w-full h-56 ${
                isCutout ? 'object-contain mix-blend-multiply' : 'object-cover'
              }`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-blue-200 text-xs">
            {topSpeed && (
              <div className="col-span-2 bg-[#eff6ff] border border-[#0052cc]/25 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#0052cc]">
                  <Gauge className="w-3.5 h-3.5 shrink-0" />
                  {isSi ? 'උපරිම වේගය (Top Speed)' : 'Top Speed'}
                </span>
                <span className="text-xs font-extrabold text-[#0b2545] tabular-nums">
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
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                      {specLabels.engine}
                    </span>
                    <span className="font-semibold text-[#0b2545] tabular-nums">
                      {formatPrimarySpecValue(vehicle.type, vehicle.specs.engine)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                      {specLabels.transmission}
                    </span>
                    <span className="font-semibold text-[#0b2545] tabular-nums">
                      {vehicle.specs.transmission}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                      {specLabels.keyFeature}
                    </span>
                    <span className="font-semibold text-[#0b2545]">{vehicle.specs.keyFeature}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                      {specLabels.warranty}
                    </span>
                    <span className="font-semibold text-[#0b2545] tabular-nums">
                      {vehicle.specs.warranty}
                    </span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* Right: Details / Booking Form / Confirmation */}
        <div className="p-4 sm:p-6 flex flex-col justify-between bg-white min-w-0">
          {viewMode === 'details' && (
            <>
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#0052cc] uppercase">
                      <span>{CATEGORY_LABELS[vehicle.type]}</span>
                      <span aria-hidden="true" className="text-blue-300">
                        ·
                      </span>
                      <span className="text-[#47688c]">{vehicle.brand}</span>
                    </div>
                    <h2
                      id="vehicle-detail-title"
                      className="font-sans text-2xl font-bold text-[#0b2545] mt-1"
                    >
                      {vehicle.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close product view"
                    className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3 text-2xl font-display font-extrabold text-[#0052cc] tabular-nums">
                  {formatVehiclePrice(vehicle.priceNumeric, language)}
                </div>

                <p className="text-xs text-[#3b5b80] leading-relaxed mt-2">{vehicle.summary}</p>

                {/* Variant Selector */}
                <div className="mt-4 pt-4 border-t border-blue-100">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#47688c] mb-2">
                    {isSi ? 'වර්ණය / මාදිලිය තෝරන්න' : 'Select Option / Finish'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {vehicle.variants.map((variant) => {
                      const selected = activeVariant === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => setSelectedVariant(variant)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0052cc] border-[#0052cc] text-white'
                              : 'bg-white border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                          }`}
                        >
                          {variant}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {vehicle.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 border-t border-blue-100 pt-3">
                    {vehicle.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-[#3b5b80]">
                        <Check className="w-3.5 h-3.5 text-[#0052cc] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-blue-100 space-y-2.5">
                {vehicle.isVehicle && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
                      setViewMode('book');
                    }}
                    className="w-full min-h-11 py-2.5 px-4 bg-[#0052cc] hover:bg-[#003d99] text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors text-center shadow-sm cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {isSi ? 'වාහනය වෙන් කරන්න (Book Now)' : 'Book This Vehicle'}
                    </span>
                  </button>
                )}

                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-11 py-2.5 px-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors text-center shadow-sm"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {isSi ? 'වැඩි විස්තර (WhatsApp)' : 'More Details on WhatsApp'}
                  </span>
                </a>

                {vehicle.isVehicle && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestQuote(vehicle.name);
                    }}
                    className="w-full py-2.5 px-4 border border-blue-200 hover:border-[#0052cc] hover:bg-blue-50 text-[#0b2545] text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#0052cc]" />
                    {isSi ? 'ලීසිං සහ මිල ඇස්තමේන්තුව' : 'Estimate Leasing / Request Quote'}
                  </button>
                )}
              </div>
            </>
          )}

          {viewMode === 'book' && (
            <form onSubmit={handleBookingSubmit} className="flex flex-col justify-between h-full">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => setViewMode('details')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0052cc] hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      {isSi ? 'විස්තර වෙත ආපසු' : 'Back to Details'}
                    </button>
                    <h2
                      id="vehicle-detail-title"
                      className="font-sans text-lg font-bold text-[#0b2545] mt-1"
                    >
                      {isSi ? 'වාහනය වෙන් කිරීමේ පෝරමය' : 'Reserve This Vehicle'}
                    </h2>
                    <p className="text-[11px] text-[#47688c]">
                      {vehicle.name} &middot; {activeVariant} &middot;{' '}
                      <strong className="text-[#0052cc]">
                        {formatVehiclePrice(vehicle.priceNumeric, language)}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close booking form"
                    className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                      {isSi ? 'සම්පූර්ණ නම *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isSi ? 'ඔබගේ නම' : 'e.g. Kamal Perera'}
                      className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                        {isSi ? 'දුරකථන අංකය *' : 'Phone Number *'}
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={25}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="077 123 4567"
                        className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                        {isSi ? 'නගරය / ප්‍රදේශය *' : 'Town / Area *'}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={town}
                        onChange={(e) => setTown(e.target.value)}
                        placeholder="Kantale"
                        className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                      {isSi ? 'ගෙවීමේ ක්‍රමය *' : 'Purchase Option *'}
                    </label>
                    <select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value as VehicleBookingPaymentType)}
                      className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] font-semibold focus:outline-none focus:border-[#0052cc]"
                    >
                      <option value="Cash">{isSi ? 'මුදලට (Cash)' : 'Cash Purchase'}</option>
                      <option value="Leasing Plan">
                        {isSi ? 'ලීසිං ක්‍රමයට (Leasing Plan)' : 'Leasing Plan'}
                      </option>
                      <option value="Pre-Order Reservation">
                        {isSi ? 'පූර්ව ඇණවුම් වෙන්කිරීම (Pre-Order)' : 'Pre-Order Reservation'}
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                        {isSi ? 'පැමිණෙන දිනය *' : 'Preferred Date *'}
                      </label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                        {isSi ? 'වේලාව' : 'Time Slot'}
                      </label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full h-10 px-3 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                      >
                        {BOOKING_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                      {isSi ? 'වෙනත් විස්තර (විකල්ප)' : 'Notes (Optional)'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isSi
                          ? 'ලීසිං ගෙවීම් විස්තර, වර්ණ අවශ්‍යතා ආදිය...'
                          : 'Down payment preference, color request, etc.'
                      }
                      className="w-full px-3 py-2 bg-[#f3f7fc] border border-blue-200 rounded-xl text-[#0b2545] resize-none focus:outline-none focus:border-[#0052cc]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-blue-100 space-y-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-11 py-2.5 px-4 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isSi ? 'යවමින් පවතී...' : 'Submitting Booking...'}</span>
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="w-4 h-4" />
                      <span>{isSi ? 'වෙන්කිරීම තහවුරු කරන්න' : 'Confirm Booking'}</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-[#47688c]">
                  {isSi
                    ? 'WhatsApp වෙත මාරු නොවේ — ඔබේ Booking අංකය මෙහිම ලැබේ.'
                    : 'Submitted directly inside our website — your reference number appears instantly.'}
                </p>
              </div>
            </form>
          )}

          {viewMode === 'confirmed' && (
            <div className="flex flex-col justify-between h-full py-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close confirmation"
                  className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center space-y-3 my-auto py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto grid place-items-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                  {isSi ? 'සාර්ථකයි' : 'Booking Received'}
                </p>
                <h2
                  id="vehicle-detail-title"
                  className="font-sans text-2xl font-bold text-[#0b2545]"
                >
                  {isSi ? 'Booking Submitted!' : 'Booking Submitted!'}
                </h2>
                <div className="inline-block bg-[#eff6ff] border border-[#0052cc]/30 rounded-xl px-4 py-2">
                  <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                    {isSi ? 'යොමු අංකය (Reference No)' : 'Reference Number'}
                  </span>
                  <span className="font-display text-lg font-extrabold text-[#0052cc] tracking-wide tabular-nums">
                    {confirmedRef}
                  </span>
                </div>

                <div className="bg-[#f8fbff] border border-blue-100 rounded-xl p-3.5 text-left text-xs space-y-1.5 mt-3">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#47688c]">{isSi ? 'වාහනය' : 'Vehicle'}</span>
                    <span className="font-bold text-[#0b2545] text-right">
                      {vehicle.name} ({activeVariant})
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#47688c]">{isSi ? 'නම' : 'Customer'}</span>
                    <span className="font-semibold text-[#0b2545]">{customerName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#47688c]">{isSi ? 'දුරකථනය' : 'Phone'}</span>
                    <span className="font-semibold text-[#0b2545] tabular-nums">{phone}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#47688c]">{isSi ? 'දිනය / වේලාව' : 'Date / Slot'}</span>
                    <span className="font-semibold text-[#0b2545] tabular-nums">
                      {preferredDate} &middot; {timeSlot}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#3b5b80] leading-relaxed max-w-sm mx-auto pt-1">
                  {isSi
                    ? 'ඔබගේ වාහන වෙන්කිරීම අපගේ Showroom පද්ධතියට සාර්ථකව ලැබුණි. අපගේ කණ්ඩායම ඉක්මනින් ඔබ අමතනු ඇත.'
                    : 'Your vehicle reservation has been sent directly to our showroom team. We will call you shortly to confirm.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-11 py-2.5 px-4 bg-[#0052cc] hover:bg-[#003d99] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
              >
                {isSi ? 'හරි, වසන්න' : 'Done'}
              </button>
            </div>
          )}
        </div>

        {/* Full Technical Specifications Table (for Machinery & Equipment) */}
        {viewMode === 'details' && vehicle.fullSpecs && vehicle.fullSpecs.length > 0 && (
          <div className="md:col-span-2 border-t border-blue-200 bg-[#f8fbff] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0052cc]">
                  {isSi ? 'සම්පූර්ණ තාක්ෂණික විස්තර' : 'Technical Brochure Details'}
                </p>
                <h3 className="font-sans text-lg font-bold text-[#0b2545]">
                  {isSi ? `${vehicle.name} — Specifications` : `${vehicle.name} Specifications`}
                </h3>
              </div>

              {vehicle.specSheetImage && (
                <button
                  type="button"
                  onClick={() => setShowSpecSheet(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#0052cc]/40 hover:bg-blue-50 text-[#0052cc] text-xs font-bold transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSi ? 'Spec Sheet බලන්න' : 'View Spec Sheet'}</span>
                </button>
              )}
            </div>

            <div className="bg-white border border-blue-100 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#eff6ff] border-b border-blue-100 text-[10px] font-bold uppercase tracking-wider text-[#0052cc]">
                      <th className="py-2.5 px-4 w-[42%]">
                        {isSi ? 'විස්තරය (Parameter)' : 'Specification'}
                      </th>
                      <th className="py-2.5 px-4">
                        {isSi ? 'අගය (Value)' : 'Value'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50">
                    {vehicle.fullSpecs.map((row, idx) => (
                      <tr
                        key={`${row.label}-${idx}`}
                        className={idx % 2 === 1 ? 'bg-[#f8fbff]' : 'bg-white'}
                      >
                        <td className="py-2 px-4 font-semibold text-[#33557a] align-top">
                          {row.label}
                        </td>
                        <td className="py-2 px-4 font-bold text-[#0b2545] tabular-nums break-words">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Optional Spec Sheet Brochure Lightbox */}
      {showSpecSheet && vehicle.specSheetImage && (
        <div
          className="fixed inset-0 z-[60] bg-[#061c42]/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            e.stopPropagation();
            setShowSpecSheet(false);
          }}
        >
          <div
            className="relative bg-white rounded-2xl max-w-5xl w-full max-h-[92dvh] overflow-auto p-3 sm:p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-blue-100">
              <span className="font-sans text-sm sm:text-base font-bold text-[#0b2545]">
                {vehicle.name} — {isSi ? 'මුල් Spec Sheet එක' : 'Official Spec Sheet'}
              </span>
              <button
                type="button"
                onClick={() => setShowSpecSheet(false)}
                aria-label="Close spec sheet"
                className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={vehicle.specSheetImage}
              alt={`${vehicle.name} specification sheet`}
              className="w-full h-auto rounded-lg border border-blue-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
