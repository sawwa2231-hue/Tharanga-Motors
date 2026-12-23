import React, { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import {
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  extractTopSpeed,
  formatLkr,
  formatPrimarySpecValue,
  formatVehiclePrice,
  getVehicleSpecLabels,
} from '../data/showroomData';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, Vehicle } from '../types/showroom';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface CompareModalProps {
  isOpen: boolean;
  items: Vehicle[];
  language: Language;
  whatsappNumber: string;
  onClose: () => void;
  onRemove: (id: string) => void;
  onRequestQuote: (vehicleName: string) => void;
}

function estimateMonthly36m(priceNumeric: number): number {
  const principal = priceNumeric * 0.7;
  const interest = principal * 0.14 * 3;
  return Math.round((principal + interest) / 36);
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  items,
  language,
  whatsappNumber,
  onClose,
  onRemove,
  onRequestQuote,
}) => {
  const t = TRANSLATIONS[language].compare;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || items.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#061c42]/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.modalTitle}
      onClick={onClose}
    >
      <div
        className="bg-white border border-blue-200 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 text-[#0b2545] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-blue-100 pb-4 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052cc]">
              THARANGA MOTORS
            </p>
            <h2 className="font-sans text-2xl font-bold text-[#0b2545] mt-1">{t.modalTitle}</h2>
            <p className="text-xs text-[#47688c] mt-1">{t.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th className="w-36 p-3 align-top text-[#47688c] font-bold uppercase tracking-wider">
                  {language === 'si' ? 'මාදිලිය' : 'Model'}
                </th>
                {items.map((item) => {
                  const isCutout = item.imageStyle === 'cutout';
                  return (
                    <th key={item.id} className="p-3 align-top border-l border-blue-100">
                      <div className="flex justify-end mb-2">
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          className="text-[11px] font-bold text-[#47688c] hover:text-[#0052cc] cursor-pointer"
                        >
                          {language === 'si' ? 'ඉවත් කරන්න' : 'Remove'}
                        </button>
                      </div>
                      <div
                        className={`aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center mb-3 border border-blue-100 ${
                          isCutout ? 'bg-white p-2' : 'bg-[#eff6ff]'
                        }`}
                      >
                        <VehicleImage
                          src={item.image}
                          alt={item.name}
                          category={item.type}
                          className="w-full h-full"
                          imgClassName={`w-full h-full ${
                            isCutout ? 'object-contain mix-blend-multiply' : 'object-cover'
                          }`}
                        />
                      </div>
                      <p className="text-[10px] font-bold text-[#0052cc] uppercase">{item.brand}</p>
                      <h3 className="font-sans text-sm font-bold text-[#0b2545] mt-0.5">
                        {item.name}
                      </h3>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              <tr className="bg-[#f3f7fc]">
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'මිල (LKR)' : 'Cash Price'}
                </td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className="p-3 border-l border-blue-100 font-display text-lg font-extrabold text-[#0052cc] tabular-nums"
                  >
                    {formatVehiclePrice(item.priceNumeric, language)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'ආසන්න මාසික වාරිකය (36m)' : 'Est. Monthly (36m, 30% down)'}
                </td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className="p-3 border-l border-blue-100 font-bold text-[#0b2545] tabular-nums"
                  >
                    {item.priceNumeric > 0
                      ? `${formatLkr(estimateMonthly36m(item.priceNumeric))} / mo`
                      : '—'}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#f8fbff]">
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'තොග තත්ත්වය' : 'Availability'}
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border-l border-blue-100 font-semibold text-[#1d4ed8]">
                    {item.availability}
                  </td>
                ))}
              </tr>
              {items.some((item) => Boolean(extractTopSpeed(item))) && (
                <tr className="bg-[#eff6ff]">
                  <td className="p-3 font-bold text-[#0052cc]">
                    {language === 'si' ? 'උපරිම වේගය (Top Speed)' : 'Top Speed'}
                  </td>
                  {items.map((item) => (
                    <td
                      key={item.id}
                      className="p-3 border-l border-blue-100 font-extrabold text-[#0b2545] tabular-nums"
                    >
                      {extractTopSpeed(item) || '—'}
                    </td>
                  ))}
                </tr>
              )}
              {(() => {
                const allEquipment = items.length > 0 && items.every((i) => i.type === 'Equipment');
                const anyEquipment = items.some((i) => i.type === 'Equipment');
                const allPassiveEquipment =
                  allEquipment &&
                  items.every((i) => !/petrol|diesel|kw|engine|stroke/i.test(i.specs.engine));
                const anySelfPoweredEquipment =
                  allEquipment &&
                  items.some((i) => /petrol|diesel|kw|engine|stroke/i.test(i.specs.engine));
                const eqLabels = getVehicleSpecLabels(
                  'Equipment',
                  language,
                  items.every((i) => /hitch/i.test(i.specs.transmission)) ? 'Hitch' : '',
                  allPassiveEquipment ? '' : items[0]?.specs.engine || '',
                );
                const row1Label = allPassiveEquipment
                  ? eqLabels.engine
                  : anySelfPoweredEquipment
                    ? language === 'si'
                      ? 'එන්ජිම / අවශ්‍ය ට්‍රැක්ටරය'
                      : 'Engine / Tractor Req.'
                    : anyEquipment
                      ? language === 'si'
                        ? 'එන්ජිම / අවශ්‍ය ට්‍රැක්ටරය'
                        : 'Engine / Tractor Req.'
                      : language === 'si'
                        ? 'එන්ජිම / බලය'
                        : 'Engine / Power';
                const row2Label = allPassiveEquipment
                  ? eqLabels.transmission
                  : anySelfPoweredEquipment || anyEquipment
                    ? language === 'si'
                      ? 'සවිකිරීම / ඩ්‍රයිව්'
                      : 'Mounting / Drive'
                    : language === 'si'
                      ? 'ගියර් / පද්ධතිය'
                      : 'Transmission';
                return (
                  <>
                    <tr>
                      <td className="p-3 font-bold text-[#33557a]">{row1Label}</td>
                      {items.map((item) => (
                        <td key={item.id} className="p-3 border-l border-blue-100 text-[#0b2545]">
                          {formatPrimarySpecValue(item.type, item.specs.engine)}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-[#f8fbff]">
                      <td className="p-3 font-bold text-[#33557a]">{row2Label}</td>
                      {items.map((item) => (
                        <td key={item.id} className="p-3 border-l border-blue-100 text-[#0b2545]">
                          {item.specs.transmission}
                        </td>
                      ))}
                    </tr>
                  </>
                );
              })()}
              <tr>
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'විශේෂාංගය' : 'Key Highlight'}
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border-l border-blue-100 text-[#0b2545]">
                    {item.specs.keyFeature}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#f8fbff]">
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'වගකීම' : 'Warranty'}
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border-l border-blue-100 text-[#0b2545]">
                    {item.specs.warranty}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-bold text-[#33557a]">
                  {language === 'si' ? 'ක්‍රියාමාර්ග' : 'Actions'}
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border-l border-blue-100">
                    <div className="flex flex-col gap-2">
                      <a
                        href={buildWhatsAppUrl(
                          whatsappNumber,
                          buildVehicleWhatsAppMessage(
                            item,
                            item.variants[0] || 'Standard',
                            language,
                          ),
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[11px] font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                        {language === 'si' ? 'වැඩි විස්තර' : 'More Details'}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          onRequestQuote(item.name);
                          onClose();
                        }}
                        className="w-full py-2 px-3 border border-blue-200 hover:border-[#0052cc] text-[#0b2545] text-[11px] font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#0052cc]" />
                        {language === 'si' ? 'ලීසිං / මිල' : 'Leasing Quote'}
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
