import React, { useEffect, useState } from 'react';
import { Check, FileText, Gauge, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  extractTopSpeed,
  formatLkr,
} from '../data/showroomData';
import { Language, Vehicle } from '../types/showroom';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  whatsappNumber: string;
  language?: Language;
  onClose: () => void;
  onRequestQuote: (vehicleName: string) => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  whatsappNumber,
  language = 'en',
  onClose,
  onRequestQuote,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  useEffect(() => {
    if (vehicle) {
      setSelectedVariant(vehicle.variants[0] || 'Standard');
    }
  }, [vehicle]);

  useEffect(() => {
    if (!vehicle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const activeVariant = selectedVariant || vehicle.variants[0] || 'Standard';
  const isCutout = vehicle.imageStyle === 'cutout';
  const topSpeed = extractTopSpeed(vehicle);
  const whatsAppHref = buildWhatsAppUrl(
    whatsappNumber,
    buildVehicleWhatsAppMessage(vehicle, activeVariant, language),
  );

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
                  {language === 'si' ? 'උපරිම වේගය (Top Speed)' : 'Top Speed'}
                </span>
                <span className="text-xs font-extrabold text-[#0b2545] tabular-nums">
                  {topSpeed}
                </span>
              </div>
            )}
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                Engine / Spec
              </span>
              <span className="font-semibold text-[#0b2545] tabular-nums">
                {vehicle.specs.engine}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                Drive / Interval
              </span>
              <span className="font-semibold text-[#0b2545] tabular-nums">
                {vehicle.specs.transmission}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                Key Feature
              </span>
              <span className="font-semibold text-[#0b2545]">{vehicle.specs.keyFeature}</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#47688c]">
                Warranty
              </span>
              <span className="font-semibold text-[#0b2545] tabular-nums">
                {vehicle.specs.warranty}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Purchase Module */}
        <div className="p-4 sm:p-6 flex flex-col justify-between bg-white min-w-0">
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
              {formatLkr(vehicle.priceNumeric)}
            </div>

            <p className="text-xs text-[#3b5b80] leading-relaxed mt-2">{vehicle.summary}</p>

            {/* Variant Selector */}
            <div className="mt-4 pt-4 border-t border-blue-100">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#47688c] mb-2">
                Select Option / Finish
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
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-11 py-2.5 px-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors text-center shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>
                {language === 'si' ? 'වැඩි විස්තර (WhatsApp)' : 'More Details on WhatsApp'}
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
                {language === 'si' ? 'ලීසිං සහ මිල ඇස්තමේන්තුව' : 'Estimate Leasing / Request Quote'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
