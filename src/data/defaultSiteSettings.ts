import type { SiteSettings } from '../types/showroom';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brand: {
    wordmarkPrimary: 'THARANGA',
    wordmarkAccent: 'MOTORS',
    fullName: 'THARANGA MOTORS',
    badgeLetter: 'T',
    addressEn: 'No. 05, Trincomalee Road, Kantale, Sri Lanka',
    addressSi: 'අංක 05, ත්‍රිකුණාමලය පාර, කන්තලේ, ශ්‍රී ලංකාව',
    weekdaysEn: 'Open Daily: 8:00 AM – 5:30 PM',
    weekdaysSi: 'විවෘත වේලාවන්: පෙ.ව. 8:00 – ප.ව. 5:30',
    sundayEn: 'Poya Day: Shop Closed',
    sundaySi: 'පොහොය දිනවල වසා ඇත',
    footerTaglineEn:
      'Authorized dealer in Kantale for Brown & Co PLC, TVS Lanka (Pvt) Ltd, Singer Sri Lanka PLC & United Motors Lanka PLC — motorcycles, scooters, electric scooters, three-wheelers, tractors, harvesters, and agricultural equipment.',
    footerTaglineSi:
      'Brown & Co PLC, TVS Lanka (Pvt) Ltd, Singer Sri Lanka PLC සහ United Motors Lanka PLC හි කන්තලේ බලයලත් අලෙවි නියෝජිත — බයික්, ස්කූටර්, ත්‍රීවීල්, ට්‍රැක්ටර්, හාවෙස්ටර් සහ කෘෂි උපකරණ.',
    copyrightText: '© 2026 THARANGA MOTORS · KANTALE. ALL RIGHTS RESERVED.',
    footerCountryEn: 'Authorized Showroom · Sri Lanka',
    footerCountrySi: 'ශ්‍රී ලංකාව',
  },
  contact: {
    p1: '+94 77 424 2415',
    p2: '',
    wa: '94774242415',
    whatsappGreeting:
      'Hello THARANGA MOTORS, I would like assistance with an order or vehicle enquiry.',
    email: '',
  },
  announcement: {
    enabled: false,
    textEn:
      'Special Kantale Showroom Leasing & Maha Season Offer — Same-Day RMV Registration Available!',
    textSi:
      'කන්තලේ ශෝරූම් විශේෂ ලීසිං සහ මහ කන්න වාසි — එදිනම RMV ලියාපදිංචි පහසුකම්!',
    ctaLabelEn: 'Check Leasing Plan',
    ctaLabelSi: 'ලීසිං බලන්න',
    targetSection: 'leasing',
  },
  visibility: {
    showCategoryStrip: true,
    showServicesSection: true,
    showMapSection: true,
    showReviewsSection: true,
    showFloatingDock: true,
    showHeroLeasingBtn: true,
    showHeroServiceBtn: true,
    showSnowfall: true,
  },
  hero: {
    kickerEn: 'Drive Bold. Work Smarter.',
    kickerSi: 'ශක්තිමත් ගමනක්. විශ්වාසවන්ත සේවාවක්.',
    titleLeadEn: 'The Future of Mobility',
    titleLeadSi: 'නවීන ගමන් මග',
    titleBrandEn: 'Tharanga Motors.',
    titleBrandSi: 'තරංග මෝටර්ස්.',
    subtitleEn:
      'Authorized Kantale dealer for TVS Lanka, Brown & Co PLC, Singer Sri Lanka & United Motors — motorcycles, electric scooters, three-wheelers, TAFE & Massey Ferguson tractors, SUMO & Yanmar harvesters, and agricultural equipment.',
    subtitleSi:
      'TVS Lanka, Brown & Co PLC, Singer Sri Lanka සහ United Motors හි කන්තලේ බලයලත් නියෝජිත — බයික්, ස්කූටර්, ත්‍රීවීල්, TAFE & Massey Ferguson ට්‍රැක්ටර්, SUMO & Yanmar හාවෙස්ටර් සහ කෘෂි උපකරණ.',
    exploreBtnEn: 'Explore Vehicles',
    exploreBtnSi: 'වාහන බලන්න',
    leasingBtnEn: 'Leasing Calculator',
    leasingBtnSi: 'ලීසිං ගණකය',
    serviceBtnEn: 'Book Service',
    serviceBtnSi: 'සර්විස් වෙන්කිරීම',
    slideIntervalMs: 4500,
    slides: [
      {
        id: 'hero-1',
        src: '/src/assets/images/hero_tvs_showroom_1797511058105.jpg',
        alt: 'Tharanga Motors Kantale Showroom',
        label: 'Kantale Flagship Showroom',
        category: 'All',
      },
      {
        id: 'hero-2',
        src: '/src/assets/images/tvs_apache_rtr200_4v_1797665964437.jpg',
        alt: 'TVS Apache RTR 200 4V Motorcycle',
        label: 'TVS Apache RTR 200 4V',
        category: 'Bike',
      },
      {
        id: 'hero-3',
        src: '/src/assets/images/tvs_raider_sport_red_1797665964330.jpg',
        alt: 'TVS Raider 125 Sport Edition Motorcycle',
        label: 'TVS Raider 125 Sport',
        category: 'Bike',
      },
      {
        id: 'hero-4',
        src: '/src/assets/images/tvs_ntorq_xt_neon_1797665966179.jpg',
        alt: 'TVS Ntorq 125 XT Performance Scooter',
        label: 'TVS Ntorq 125 XT',
        category: 'Scooter',
      },
      {
        id: 'hero-5',
        src: '/assets/aistudio/1797512556086_bd7ec821.jpg',
        alt: 'TAFE 241 DI Agricultural Tractor in Paddy Field',
        label: 'TAFE 241 DI Tractor',
        category: 'Tractor',
      },
      {
        id: 'hero-6',
        src: '/assets/aistudio/1797512547512_c26f076d.jpg',
        alt: 'TAFE 45 DI OIB Tractor',
        label: 'TAFE 45 DI (OIB)',
        category: 'Tractor',
      },
      {
        id: 'hero-7',
        src: '/src/assets/images/sumo_harvester_studio_1797511958461.jpg',
        alt: 'Browns World SUMO Combine Harvester',
        label: 'Browns World SUMO Harvester',
        category: 'Harvester',
      },
    ],
  },
  categoriesSection: {
    kickerEn: 'Browse by Category',
    kickerSi: 'කාණ්ඩ අනුව තෝරන්න',
    headingEn: 'Vehicles & Machinery Built for Every Journey',
    headingSi: 'සෑම ගමනකටම ගැලපෙන වාහන සහ කෘෂි යන්ත්‍ර',
    subheadingEn:
      'Select any category below to view complete model details, pricing, and specifications.',
    subheadingSi:
      'ඕනෑම කාණ්ඩයක් මත ක්ලික් කර සම්පූර්ණ විස්තර, මිල ගණන් සහ තාක්ෂණික තොරතුරු බලන්න.',
  },
  servicesSection: {
    featureImage: '/src/assets/images/showroom_bay_genuine_1797511955823.jpg',
    kickerEn: 'Kantale Authorized Dealership',
    kickerSi: 'කන්තලේ බලයලත් අලෙවිසැල',
    headingEn: 'Built for Sri Lankan Roads & Paddy Fields.',
    headingSi: 'ශ්‍රී ලංකාවේ මාර්ග හා කෙත්බිම් සඳහාම නිමවූ විශ්වාසය.',
    bodyEn:
      'Serving riders, families, and farmers across Kantale and Trincomalee, THARANGA MOTORS is an authorized dealer for Brown & Co PLC, TVS Lanka (Pvt) Ltd, Singer Sri Lanka PLC, and United Motors Lanka PLC — offering TVS motorcycles, scooters & three-wheelers, TAFE & Massey Ferguson tractors, SUMO & Yanmar combine harvesters, agricultural equipment, and genuine spare parts.',
    bodySi:
      'කන්තලේ සහ ත්‍රිකුණාමලය අවට පාරිභෝගිකයන් වෙනුවෙන් Brown & Co PLC, TVS Lanka, Singer Sri Lanka සහ United Motors බලයලත් නියෝජිතයෙකු ලෙස TVS බයික්, ස්කූටර්, ත්‍රීවීල්, TAFE හා Massey Ferguson ට්‍රැක්ටර්, SUMO හා Yanmar හාවෙස්ටර්, කෘෂි උපකරණ සහ නියම අමතර කොටස් ලබා දෙයි.',
    ctaEn: 'Explore Leasing & Support',
    ctaSi: 'ලීසිං හා සේවා විස්තර',
    cards: [
      {
        index: '01.',
        titleEn: 'Direct WhatsApp Inquiry & Orders',
        titleSi: 'WhatsApp හරහා ක්ෂණික විමසීම්',
        descriptionEn:
          'Tap More Details on any motorcycle, tractor, or genuine part to connect directly on WhatsApp with full specifications and pricing.',
        descriptionSi:
          'ඕනෑම මෝටර් බයික්, ට්‍රැක්ටර් හෝ අමතර කොටසක් සඳහා "වැඩි විස්තර" ඔබා සම්පූර්ණ විස්තර සමඟ WhatsApp හරහා කෙලින්ම විමසන්න.',
      },
      {
        index: '02.',
        titleEn: 'Leasing & RMV Registration',
        titleSi: 'ලීසිං සහ RMV ලියාපදිංචිය',
        descriptionEn:
          'Fast documentation support with leading Sri Lankan finance companies, plus complete RMV number plate registration.',
        descriptionSi:
          'ශ්‍රී ලංකාවේ ප්‍රමුඛ මූල්‍ය ආයතන සමඟ ඉක්මන් ලීසිං ලේඛන කටයුතු සහ එක්දින RMV අංක තහඩු ලියාපදිංචිය.',
      },
      {
        index: '03.',
        titleEn: '100% Genuine OEM Parts',
        titleSi: '100% නියම OEM අමතර කොටස්',
        descriptionEn:
          'Direct stock of original TVS, TAFE, and SUMO filters, synthetic lubricants, brake pads, and riding safety gear.',
        descriptionSi:
          'TVS, TAFE සහ SUMO ඔරිජිනල් ෆිල්ටර්, එන්ජින් ඔයිල්, බ්‍රේක් පෑඩ් සහ ආරක්ෂිත හෙල්මට් තොග.',
      },
      {
        index: '04.',
        titleEn: 'Authorized Warranty & Service',
        titleSi: 'බලයලත් වගකීම හා සේවාව',
        descriptionEn:
          'Pre-delivery inspections, scheduled service reminders, and responsive local warranty care at our Kantale workshop.',
        descriptionSi:
          'කන්තලේ බලයලත් සේවා මධ්‍යස්ථානයේදී වගකීම් කාලය තුළ නියමිත සේවා හා අලුත්වැඩියා කටයුතු.',
      },
    ],
  },
  mapSection: {
    kickerEn: 'Visit Our Showroom',
    kickerSi: 'අපේ ශෝරූම් එකට පිවිසෙන්න',
    titleEn: 'Find Tharanga Motors in Kantale',
    titleSi: 'කන්තලේ තරංග මෝටර්ස් ස්ථානය',
    subtitleEn:
      'Located at No. 05, Trincomalee Road, Kantale with spacious vehicle display, agricultural machinery, spare parts counter, and authorized service bays.',
    subtitleSi: 'අංක 05, ත්‍රිකුණාමලය පාර, කන්තලේ පිහිටි අපගේ ප්‍රධාන ප්‍රදර්ශනාගාරය සහ සේවා මධ්‍යස්ථානය.',
    mapQuery: 'No 05 Trincomalee Road, Kantale, Sri Lanka',
  },
  reviewsSection: {
    kickerEn: 'Kantale & Trincomalee Riders',
    kickerSi: 'කන්තලේ සහ ත්‍රිකුණාමලය පාරිභෝගිකයෝ',
    titleEn: 'Genuine Customer Feedback',
    titleSi: 'පාරිභෝගික අදහස්',
    subtitleEn:
      'Real stories from riders and farmers who trust Tharanga Motors for vehicles, machinery, and after-sales care.',
    subtitleSi:
      'තරංග මෝටර්ස් වෙතින් වාහන සහ යන්ත්‍රෝපකරණ මිලදී ගත් අපගේ පාරිභෝගිකයන්ගේ සැබෑ අත්දැකීම්.',
    slideshowBadgeEn: 'Happy Showroom Customer',
    slideshowBadgeSi: 'සතුටුදායක පාරිභෝගික අවස්ථා',
    slideshowKickerEn: 'Kantale Showroom Delivery',
    slideshowKickerSi: 'කන්තලේ ශෝරූම් භාරදීම්',
    slideshowDescEn:
      'Delivering satisfaction with verified vehicle handovers, same-day RMV registration, and complete customer support in Kantale.',
    slideshowDescSi:
      'අපගේ කන්තලේ ප්‍රදර්ශනාගාරයෙන් TVS මෝටර් බයික්, ස්කූටර් හෝ TAFE ට්‍රැක්ටර් ලබාගත් සතුටුදායක පාරිභෝගිකයන්.',
    slideshowIntervalMs: 3000,
  },
  commerce: {
    freeDeliveryThreshold: 15000,
    courierFee: 450,
    leasingAnnualRatePercent: 14,
  },
};

function normalizeBrandNameDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return value
      .replace(/THARANGA\s+TVS\s+MOTORS/g, 'THARANGA MOTORS')
      .replace(/Tharanga\s+TVS\s+Motors/gi, 'Tharanga Motors')
      .replace(/Tharanga\s+TVS\b/gi, 'Tharanga Motors')
      .replace(/තරංග\s+TVS\s+මෝටර්ස්/g, 'තරංග මෝටර්ස්')
      .replace(/තරංග\s+ටීවීඑස්\s+මෝටර්ස්/g, 'තරංග මෝටර්ස්') as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeBrandNameDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeBrandNameDeep(v);
    }
    return out as T;
  }
  return value;
}

export function mergeSiteSettings(partial?: Partial<SiteSettings> | null): SiteSettings {
  if (!partial || typeof partial !== 'object') {
    return structuredClone(DEFAULT_SITE_SETTINGS);
  }
  const cleaned = normalizeBrandNameDeep(partial);
  const d = DEFAULT_SITE_SETTINGS;
  return {
    brand: { ...d.brand, ...(cleaned.brand || {}) },
    contact: { ...d.contact, ...(cleaned.contact || {}) },
    announcement: { ...d.announcement, ...(cleaned.announcement || {}) },
    visibility: { ...d.visibility, ...(cleaned.visibility || {}) },
    hero: {
      ...d.hero,
      ...(cleaned.hero || {}),
      slides:
        Array.isArray(cleaned.hero?.slides) && cleaned.hero.slides.length > 0
          ? cleaned.hero.slides
          : d.hero.slides,
    },
    categoriesSection: { ...d.categoriesSection, ...(cleaned.categoriesSection || {}) },
    servicesSection: {
      ...d.servicesSection,
      ...(cleaned.servicesSection || {}),
      cards:
        Array.isArray(cleaned.servicesSection?.cards) && cleaned.servicesSection.cards.length > 0
          ? cleaned.servicesSection.cards
          : d.servicesSection.cards,
    },
    mapSection: { ...d.mapSection, ...(cleaned.mapSection || {}) },
    reviewsSection: { ...d.reviewsSection, ...(cleaned.reviewsSection || {}) },
    commerce: { ...d.commerce, ...(cleaned.commerce || {}) },
  };
}
