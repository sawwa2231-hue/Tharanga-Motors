import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, FileCheck2, HelpCircle } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';

interface LeasingChecklistAndFaqProps {
  language: Language;
}

const CHECKLIST_INDIVIDUAL_EN = [
  'Copy of National Identity Card (NIC) or Valid Driving License',
  'Billing proof (Electricity / Water bill) or Grama Niladhari certificate',
  'Last 3 months bank statements or salary slips / business income proof',
  'Details of 1 or 2 eligible guarantors (NIC copy + income confirmation)',
  'Minimum 20% – 30% down payment (flexible finance partner plans)',
];

const CHECKLIST_INDIVIDUAL_SI = [
  'ජාතික හැඳුනුම්පතේ (NIC) හෝ රියදුරු බලපත්‍රයේ පිටපතක්',
  'පදිංචිය සනාථ කිරීමට විදුලි/ජල බිල්පතක් හෝ ග්‍රාම නිලධාරී සහතිකය',
  'පසුගිය මාස 3 බැංකු ප්‍රකාශන, වැටුප් පත්‍රිකා හෝ ව්‍යාපාර ආදායම් සාක්ෂි',
  'සුදුසුකම් ලත් ඇපකරුවන් 1 හෝ 2 දෙනෙකුගේ විස්තර (NIC පිටපත් සමඟ)',
  'අවම වශයෙන් 20% – 30% මූලික ගෙවීම (පහසු මූල්‍ය ආයතන සැලසුම්)',
];

const CHECKLIST_FARMER_EN = [
  'Applicant NIC copy & Agrarian Services / Farmer Registration book (if applicable)',
  'Cultivation land deed, permit, or Paddy Marketing Board / harvest receipts',
  'Bank passbook or 6 months account summary',
  '2 Guarantors (family member or fellow tractor/land owner with NIC)',
  'Showroom quotation & RMV agricultural registration form prepared by us',
];

const CHECKLIST_FARMER_SI = [
  'අයදුම්කරුගේ NIC පිටපත සහ ගොවිජන සේවා / ගොවි ලියාපදිංචි පොත (ඇත්නම්)',
  'කුඹුරු ඉඩම් ඔප්පු/බලපත්‍ර හෝ අස්වැන්න අලෙවි කළ රිසිට්පත්',
  'බැංකු පොත හෝ මාස 6ක ගිණුම් සාරාංශය',
  'ඇපකරුවන් දෙදෙනෙකු (පවුලේ සාමාජිකයෙකු හෝ ස්ථිර ආදායම් ඇති අයෙකු)',
  'අප විසින් සූදානම් කර දෙන නිල කෝටේෂන් පත්‍රය සහ RMV ලියකියවිලි',
];

const FAQ_ITEMS_EN = [
  {
    q: 'How long does RMV registration take after buying a TVS bike or scooter?',
    a: 'For cash purchases with complete NIC and address documents, we process RMV registration documentation the same day so you receive your number plate smoothly without unnecessary showroom delays.',
  },
  {
    q: 'Do you deliver genuine spare parts and service kits outside Kantale?',
    a: 'Yes. Add any TVS or TAFE genuine parts kit to your Shopping Bag and select Islandwide Delivery at checkout. Orders above LKR 15,000 qualify for free courier delivery.',
  },
  {
    q: 'Are free services and manufacturer warranty handled in Kantale?',
    a: 'Every brand-new TVS motorcycle, scooter, TAFE tractor, and Browns SUMO harvester comes with full official warranty support and scheduled free services right at our Kantale authorized bays.',
  },
  {
    q: 'Can I trade in or reserve a model before visiting the showroom?',
    a: 'Yes. You can place a reservation directly through the Shopping Bag or send a Leasing Enquiry, and our Kantale sales desk will hold your preferred color and chassis for inspection.',
  },
];

const FAQ_ITEMS_SI = [
  {
    q: 'TVS බයික් හෝ ස්කූටරයක් ගත් පසු RMV ලියාපදිංචියට කොපමණ කාලයක් යනවාද?',
    a: 'නිවැරදි NIC සහ පදිංචි ලේඛන සමඟ මිලදී ගන්නා විට, එදිනම RMV ලියාපදිංචි කටයුතු අප විසින් සූදානම් කර දෙනු ලැබේ.',
  },
  {
    q: 'කන්තලේන් පිටත ප්‍රදේශවලට නියම අමතර කොටස් ගෙන්වා ගත හැකිද?',
    a: 'ඔව්. ඔබට අවශ්‍ය අමතර කොටස් බෑගයට එක් කර "Islandwide Delivery" තේරීමෙන් දිවයින පුරා Cash on Delivery සේවාව මගින් ගෙන්වා ගත හැකිය. රු. 15,000 ට වැඩි ඇණවුම් සඳහා ප්‍රවාහනය නොමිලේ.',
  },
  {
    q: 'නොමිලේ සේවා (Free Services) සහ වගකීම් කන්තලේදීම ලබාගත හැකිද?',
    a: 'සෑම නව TVS බයික්, ස්කූටර්, TAFE ට්‍රැක්ටර් සහ SUMO හාවෙස්ටර් යන්ත්‍රයක් සඳහාම නිල වගකීම සහ නොමිලේ සේවා වාර අපගේ කන්තලේ බලයලත් සේවා මධ්‍යස්ථානයෙන්ම ලබාගත හැකිය.',
  },
  {
    q: 'ශෝරූම් එකට එන්න කලින් කැමති වර්ණයක් වෙන් කරගන්න පුළුවන්ද?',
    a: 'ඔව්. වෙබ් අඩවියේ බෑගය හරහා හෝ ලීසිං විමසීමක් යොමු කර ඔබ කැමති වර්ණය කන්තලේ ශෝරූම් එකේ වෙන් කර තබාගත හැකිය.',
  },
];

export const LeasingChecklistAndFaq: React.FC<LeasingChecklistAndFaqProps> = ({
  language,
}) => {
  const [checklistTab, setChecklistTab] = useState<'individual' | 'farmer'>('individual');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const t = TRANSLATIONS[language].leasing;
  const activeChecklist =
    checklistTab === 'individual'
      ? language === 'si'
        ? CHECKLIST_INDIVIDUAL_SI
        : CHECKLIST_INDIVIDUAL_EN
      : language === 'si'
        ? CHECKLIST_FARMER_SI
        : CHECKLIST_FARMER_EN;
  const faqs = language === 'si' ? FAQ_ITEMS_SI : FAQ_ITEMS_EN;

  return (
    <section className="py-12 lg:py-16 bg-[#f3f7fc] border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Leasing Documents Checklist */}
        <ScrollReveal direction="up" className="lg:col-span-6">
          <div className="bg-white border border-blue-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              <FileCheck2 className="w-4 h-4" />
              <span>{t.checklistKicker}</span>
            </div>
            <h2 className="font-sans text-2xl font-bold text-[#0b2545] mt-2">
              {t.checklistTitle}
            </h2>

            <div className="flex gap-2 mt-5 mb-5">
              <button
                type="button"
                onClick={() => setChecklistTab('individual')}
                className={`px-4 py-2 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
                  checklistTab === 'individual'
                    ? 'bg-[#0052cc] border-[#0052cc] text-white'
                    : 'bg-[#f8fbff] border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                }`}
              >
                {language === 'si' ? 'බයික් / ස්කූටර් ලීසිං' : 'Bike & Scooter Leasing'}
              </button>
              <button
                type="button"
                onClick={() => setChecklistTab('farmer')}
                className={`px-4 py-2 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
                  checklistTab === 'farmer'
                    ? 'bg-[#0052cc] border-[#0052cc] text-white'
                    : 'bg-[#f8fbff] border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                }`}
              >
                {language === 'si' ? 'ට්‍රැක්ටර් / කෘෂි ලීසිං' : 'Tractor & Agri Leasing'}
              </button>
            </div>

            <ul className="space-y-3">
              {activeChecklist.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 bg-[#f8fbff] border border-blue-100 rounded-xl p-3.5 text-xs sm:text-sm text-[#0b2545]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0052cc] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        {/* Right: Expandable FAQ Accordion */}
        <ScrollReveal direction="up" delayMs={80} className="lg:col-span-6">
          <div className="bg-white border border-blue-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
              <HelpCircle className="w-4 h-4" />
              <span>{language === 'si' ? 'පාරිභෝගික උපදෙස්' : 'Showroom Help'}</span>
            </div>
            <h2 className="font-sans text-2xl font-bold text-[#0b2545] mt-2 mb-5">
              {t.faqTitle}
            </h2>

            <div className="space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className={`border rounded-xl transition-colors ${
                      isOpen ? 'border-[#0052cc] bg-[#f8fbff]' : 'border-blue-100 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-bold text-[#0b2545] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0052cc] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-[#3b5b80] leading-relaxed border-t border-blue-100 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
