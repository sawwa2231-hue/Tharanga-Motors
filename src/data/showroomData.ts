import {
  CategoryHighlight,
  ContactConfig,
  Language,
  ShowroomCategoryRecord,
  ShowroomService,
  Vehicle,
} from '../types/showroom';

export const STARTER_CATEGORIES: ShowroomCategoryRecord[] = [
  {
    id: 'Bike',
    titleEn: 'Motorbikes',
    titleSi: 'මෝටර් බයික්',
    subtitleEn: 'Sport 110, Raider 125, Ronin 225 & Apache',
    subtitleSi: 'Sport 110, Raider 125, Ronin 225 සහ Apache',
    descriptionEn:
      'Official TVS Lanka motorcycle lineup from Sport 110 ES+ and Raider 125 EFI to Ronin 225, Apache RTR 160/200/310, and Apache RR 310 Plus.',
    descriptionSi:
      'TVS Sport 110 ES+ සහ Raider 125 EFI සිට Ronin 225, Apache RTR 160/200/310 හා Apache RR 310 Plus දක්වා නිල TVS මෝටර් බයිසිකල්.',
    image: '/src/assets/images/real/rtr200_4v_granite_gray.jpg',
    imageStyle: 'cutout',
    isVehicleCategory: true,
    sortOrder: 1,
  },
  {
    id: 'Scooter',
    titleEn: 'Scooters',
    titleSi: 'ස්කූටර්',
    subtitleEn: 'Jupiter 110 FI & Ntorq 125 (Carb / FI / XP)',
    subtitleSi: 'Jupiter 110 FI සහ Ntorq 125 (Carb / FI / XP)',
    descriptionEn:
      'Official TVS Lanka scooter lineup including Jupiter 110 FI Disc (Dawn Blue Mat & Mat Copper) and Ntorq 125 Disc Carb, FI, and XP.',
    descriptionSi:
      'TVS Jupiter 110 FI Disc සහ Ntorq 125 Disc Carb, FI හා XP ඇතුළු නිල TVS ස්කූටර් මාදිලි.',
    image: '/src/assets/images/real/ntorq_xp_red.jpg',
    imageStyle: 'cutout',
    isVehicleCategory: true,
    sortOrder: 2,
  },
  {
    id: 'ElectricScooter',
    titleEn: 'Electric Scooters',
    titleSi: 'ඉලෙක්ට්‍රික් ස්කූටර්',
    subtitleEn: 'TVS Orbiter V2 & TVS iQube S Electric',
    subtitleSi: 'TVS Orbiter V2 සහ TVS iQube S ඉලෙක්ට්‍රික්',
    descriptionEn:
      'Official TVS Lanka electric scooter range featuring TVS Orbiter V2-2.5 (COSTIT, MARCOP, STRBLU) and TVS iQube S Electric Scooter (Starlight Blue & Mercury Grey).',
    descriptionSi:
      'TVS Orbiter V2-2.5 (COSTIT, MARCOP, STRBLU) සහ TVS iQube S ඉලෙක්ට්‍රික් ස්කූටර් (Starlight Blue හා Mercury Grey).',
    image: '/src/assets/images/real/orbiter_strblu.jpg',
    imageStyle: 'cutout',
    isVehicleCategory: true,
    sortOrder: 3,
  },
  {
    id: 'ThreeWheel',
    titleEn: 'Three-Wheelers',
    titleSi: 'ත්‍රීවීල්',
    subtitleEn: 'TVS King Deluxe, Duramax Plus & EV Max',
    subtitleSi: 'TVS King Deluxe, Duramax Plus සහ EV Max',
    descriptionEn:
      'Complete TVS King passenger three-wheeler lineup from reliable 200cc petrol and heavy-duty Duramax models to the 179 km range King EV Max — ordered lowest to highest price.',
    descriptionSi:
      'TVS King Deluxe, heavy-duty Duramax Plus සහ කි.මී. 179ක් යා හැකි King EV Max ඉලෙක්ට්‍රික් ත්‍රීවීල් අඩුම මිලේ සිට පිළිවෙලට.',
    image: '/src/assets/images/tvs_king_deluxe_white_1797666027454.jpg',
    imageStyle: 'cutout',
    isVehicleCategory: true,
    sortOrder: 4,
  },
  {
    id: 'Tractor',
    titleEn: 'Tractors',
    titleSi: 'ට්‍රැක්ටර්',
    subtitleEn: 'TAFE, SIFANG & Vikyno Tractors',
    subtitleSi: 'TAFE, SIFANG සහ Vikyno ට්‍රැක්ටර්',
    descriptionEn:
      'Dependable TAFE 4-wheel tractors and Browns SIFANG / Vikyno 2-wheel tractors engineered for paddy preparation and heavy haulage.',
    descriptionSi:
      'කුඹුරු වැඩ සහ ප්‍රවාහනය සඳහා TAFE රෝද 4 ට්‍රැක්ටර් සහ Browns SIFANG / Vikyno අත් ට්‍රැක්ටර්.',
    image: '/src/assets/images/machinery/tafe_9515_di.jpg',
    imageStyle: 'scene',
    isVehicleCategory: true,
    sortOrder: 5,
  },
  {
    id: 'Harvester',
    titleEn: 'Combine Harvesters',
    titleSi: 'හාවෙස්ටර්',
    subtitleEn: 'Browns World SUMO & YANMAR Harvesters',
    subtitleSi: 'Browns World SUMO සහ YANMAR හාවෙස්ටර්',
    descriptionEn:
      'Browns World SUMO & YANMAR rubber-tracked paddy combine harvesters for small and large-scale harvesting across Kantale.',
    descriptionSi:
      'කුඩා හා මහා පරිමාණ කුඹුරු සඳහා SUMO සහ YANMAR කම්බයින් හාවෙස්ටර්.',
    image: '/src/assets/images/machinery/yanmar_yh850guw.jpg',
    imageStyle: 'cutout',
    isVehicleCategory: true,
    sortOrder: 6,
  },
  {
    id: 'Equipment',
    titleEn: 'Agricultural Equipment',
    titleSi: 'කෘෂි උපකරණ',
    subtitleEn: 'Disc Ploughs, Rotavators & Power Weeders',
    subtitleSi: 'ඩිස්ක් නගුල්, රොටවේටර් සහ පවර් වීඩර්',
    descriptionEn:
      'Heavy-duty tractor-mounted disc ploughs, Fieldking & Shaktiman rotavators, and Paddy Power Weeders for Sri Lankan paddy farming.',
    descriptionSi:
      'ඩිස්ක් නගුල්, Fieldking / Shaktiman රොටවේටර් සහ පැඩි පවර් වීඩර් ඇතුළු කෘෂි උපකරණ.',
    image: '/src/assets/images/machinery/fieldking_rotavator.jpg',
    imageStyle: 'scene',
    isVehicleCategory: true,
    sortOrder: 7,
  },
  {
    id: 'Parts',
    titleEn: 'Parts & Gear',
    titleSi: 'අමතර කොටස්',
    subtitleEn: 'Chains, OEM Oils, Filters, Blades & Helmets',
    subtitleSi: 'චේන්, ඔරිජිනල් ඔයිල්, ෆිල්ටර්, බ්ලේඩ් හා හෙල්මට්',
    descriptionEn:
      '100% genuine OEM drive chains, synthetic oil kits, TAFE/SUMO maintenance packs, clutch bundles, and certified riding helmets.',
    descriptionSi:
      '100% නියම TVS/TAFE/SUMO අමතර කොටස්, ඔයිල් කට්ටල සහ ආරක්ෂිත හෙල්මට් අඩුම මිලේ සිට පිළිවෙලට.',
    image: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg',
    imageStyle: 'scene',
    isVehicleCategory: false,
    sortOrder: 8,
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  Bike: 'TVS Motorcycles',
  Scooter: 'TVS Scooters',
  ElectricScooter: 'TVS Electric Scooters',
  ThreeWheel: 'TVS Three-Wheelers',
  Tractor: 'TAFE Tractors',
  Harvester: 'SUMO & YANMAR Harvesters',
  Equipment: 'Agricultural Equipment',
  Parts: 'Genuine Parts & Gear',
};

export const DEFAULT_CONTACT: ContactConfig = {
  p1: '+94 77 424 2415',
  p2: '',
  wa: '94774242415',
};

export const DEFAULT_FACEBOOK_URL = 'https://www.facebook.com/share/1JJ8WXyX1M/';

export const BRAND_LOGO_URL = '/assets/aistudio/IMG-20261218-WA0032_35d635fa.jpg';

export const SHOWROOM_HOURS = {
  weekdays: 'Open Daily: 8:00 AM – 5:30 PM',
  sunday: 'Poya Day: Shop Closed',
  address: 'No. 05, Trincomalee Road, Kantale, Sri Lanka',
};

export function formatLkr(amount: number): string {
  return `LKR ${Math.round(amount).toLocaleString('en-LK')}`;
}

export function formatVehiclePrice(amount: number, language: Language = 'en'): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return language === 'si' ? 'මිල විමසන්න' : 'Price on Request';
  }
  return formatLkr(amount);
}

export const STARTER_VEHICLES: Vehicle[] = [
  // ==========================================
  // 1. MOTORBIKES (Official 18 TVS Lanka Models: LKR 599k -> 2.3M)
  // ==========================================
  {
    id: 'tvs-sport-110-es',
    sku: 'TVS-SPORT110-BN',
    name: 'TVS SPORT 110 ES+ Black Neon',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 599,000',
    priceNumeric: 599000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Black Neon'],
    image: '/src/assets/images/real/sport_black_neon.jpg',
    imageStyle: 'cutout',
    summary:
      'Transmission: 4 Speed Constant Mesh · Max Speed: 90 km/h · EFI System: ETFi Eco.',
    highlights: [
      'Transmission: 4 Speed Constant Mesh',
      'Max Speed: 90 km/h',
      'EFI System: ETFi Eco',
    ],
    specs: {
      engine: 'EFI System: ETFi Eco',
      transmission: '4 Speed Constant Mesh',
      keyFeature: 'Max Speed: 90 km/h · ETFi Eco',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Transmission', value: '4 Speed Constant Mesh' },
      { label: 'Max Speed', value: '90 km/h' },
      { label: 'EFI System', value: 'ETFi Eco' },
    ],
  },
  {
    id: 'tvs-sport-110-es-grey-red',
    sku: 'TVS-SPORT110-GR',
    name: 'TVS SPORT 110 ES+ Grey Red',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 599,000',
    priceNumeric: 599000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Grey Red'],
    image: '/src/assets/images/real/sport_grey_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Transmission: 4 Speed Constant Mesh · Max Speed: 90 km/h · EFI System: ETFi Eco.',
    highlights: [
      'Transmission: 4 Speed Constant Mesh',
      'Max Speed: 90 km/h',
      'EFI System: ETFi Eco',
    ],
    specs: {
      engine: 'EFI System: ETFi Eco',
      transmission: '4 Speed Constant Mesh',
      keyFeature: 'Max Speed: 90 km/h · ETFi Eco',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Transmission', value: '4 Speed Constant Mesh' },
      { label: 'Max Speed', value: '90 km/h' },
      { label: 'EFI System', value: 'ETFi Eco' },
    ],
  },
  {
    id: 'tvs-raider-125',
    sku: 'TVS-RDR125-WB',
    name: 'TVS Raider - EFI 125 CC - Wicked Black',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 749,000',
    priceNumeric: 749000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Wicked Black'],
    image: '/src/assets/images/real/raider_wicked_black.jpg',
    imageStyle: 'cutout',
    summary:
      'ENGINE Torque: 11.75Nm @6000 rpm (iGO Assist) · 0-60 km/h: 5.8 sec (iGO Assist) · Suspension: Telescopic, Monoshock.',
    highlights: [
      'ENGINE Torque: 11.75Nm @6000 rpm (iGO Assist)',
      '0-60 km/h: 5.8 sec : 0-60 km/h (iGO Assist)',
      'Suspension: Telescopic, Monoshock',
    ],
    specs: {
      engine: '125 CC EFI · 11.75Nm @6000 rpm',
      transmission: 'iGO Assist',
      keyFeature: '0-60 km/h: 5.8 sec · Telescopic, Monoshock',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'ENGINE Torque', value: '11.75Nm @6000 rpm (iGO Assist)' },
      { label: '0-60 km/h', value: '5.8 sec : 0-60 km/h (iGO Assist)' },
      { label: 'Suspension', value: 'Telescopic, Monoshock' },
    ],
  },
  {
    id: 'tvs-raider-125-forza-blue',
    sku: 'TVS-RDR125-FB',
    name: 'TVS Raider - EFI 125 CC - Forza Blue',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 749,000',
    priceNumeric: 749000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Forza Blue'],
    image: '/src/assets/images/real/raider_forza_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'ENGINE Torque: 11.75Nm @6000 rpm (iGO Assist) · 0-60 km/h: 5.8 sec (iGO Assist) · Suspension: Telescopic, Monoshock.',
    highlights: [
      'ENGINE Torque: 11.75Nm @6000 rpm (iGO Assist)',
      '0-60 km/h: 5.8 sec : 0-60 km/h (iGO Assist)',
      'Suspension: Telescopic, Monoshock',
    ],
    specs: {
      engine: '125 CC EFI · 11.75Nm @6000 rpm',
      transmission: 'iGO Assist',
      keyFeature: '0-60 km/h: 5.8 sec · Telescopic, Monoshock',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'ENGINE Torque', value: '11.75Nm @6000 rpm (iGO Assist)' },
      { label: '0-60 km/h', value: '5.8 sec : 0-60 km/h (iGO Assist)' },
      { label: 'Suspension', value: 'Telescopic, Monoshock' },
    ],
  },
  {
    id: 'tvs-apache-rtr-160-4v',
    sku: 'TVS-RTR160-MB',
    name: 'TVS APACHE RTR 160 4V DISC - PROJECTOR HEADLIGHT - MARINE BLUE',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 969,000',
    priceNumeric: 969000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Marine Blue'],
    image: '/src/assets/images/real/rtr160_4v_marine_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 159.7 cc, single-cylinder, 4-stroke, oil-cooled, SOHC with fuel injection. · Power Output: Generates up to 17.55 PS. · Brakes & ABS: Dual-channel ABS with petal disc brakes (270mm front, 240mm rear).',
    highlights: [
      'Engine: 159.7 cc, single-cylinder, 4-stroke, oil-cooled, SOHC with fuel injection.',
      'Power Output: Generates up to 17.55 PS.',
      'Brakes & ABS: Dual-channel ABS with petal disc brakes (270mm front, 240mm rear).',
    ],
    specs: {
      engine: '159.7 cc, 4-stroke, oil-cooled SOHC FI',
      transmission: 'Brakes: Dual-channel ABS Petal Discs',
      keyFeature: '17.55 PS · 270mm Front / 240mm Rear Disc',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '159.7 cc, single-cylinder, 4-stroke, oil-cooled, SOHC with fuel injection.' },
      { label: 'Power Output', value: 'Generates up to 17.55 PS.' },
      { label: 'Brakes & ABS', value: 'Dual-channel ABS with petal disc brakes (270mm front, 240mm rear).' },
    ],
  },
  {
    id: 'tvs-apache-rtr-160-4v-matte-black',
    sku: 'TVS-RTR160-BLK',
    name: 'TVS APACHE RTR 160 4V DISC - PROJECTOR HEADLIGHT - MATTE BLACK',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 969,000',
    priceNumeric: 969000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Matte Black'],
    image: '/src/assets/images/real/rtr160_4v_matte_black.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 159.7 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine delivering 17.55 PS of power at 9,250 rpm and 14.73 Nm of torque at 7,500 rpm in Sport mode. · Power Output: 17.55 PS @ 9250 rpm (Sport) / 15.64 PS @ 8650 rpm (Urban/Rain). · Torque: 14.73 Nm @ 7500 rpm (Sport) / 14.14 Nm @ 7250 rpm (Urban/Rain).',
    highlights: [
      'Engine: 159.7 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine (17.55 PS @ 9,250 rpm)',
      'Power Output: 17.55 PS @ 9250 rpm (Sport) / 15.64 PS @ 8650 rpm (Urban/Rain)',
      'Torque: 14.73 Nm @ 7500 rpm (Sport) / 14.14 Nm @ 7250 rpm (Urban/Rain)',
    ],
    specs: {
      engine: '159.7 cc, 4-stroke, oil-cooled, SOHC FI',
      transmission: 'Sport / Urban / Rain Modes',
      keyFeature: '17.55 PS @ 9250 rpm · 14.73 Nm @ 7500 rpm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine',
        value:
          '159.7 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine delivering 17.55 PS of power at 9,250 rpm and 14.73 Nm of torque at 7,500 rpm in Sport mode.',
      },
      {
        label: 'Power Output',
        value: '17.55 PS @ 9250 rpm (Sport mode) / 15.64 PS @ 8650 rpm (Urban/Rain modes).',
      },
      {
        label: 'Torque',
        value: '14.73 Nm @ 7500 rpm (Sport mode) / 14.14 Nm @ 7250 rpm (Urban/Rain modes).',
      },
    ],
  },
  {
    id: 'tvs-apache-rtr-160-4v-racing-red',
    sku: 'TVS-RTR160-RED',
    name: 'TVS APACHE RTR 160 4V DISC - PROJECTOR HEADLIGHT - RACING RED',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 969,000',
    priceNumeric: 969000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Racing Red'],
    image: '/src/assets/images/real/rtr160_4v_racing_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 159.7 cc, 4-stroke, oil-cooled, single-cylinder, 4-valve engine delivering up to 17.55 PS (Sport mode) and 14.73 Nm. · Technology & Connectivity: 5-inch connected TFT display, TVS SmartXonnect Bluetooth, voice assist. · Safety & Handling: Dual-channel ABS, race-tuned USD front suspension, assist-and-slipper clutch, traction control.',
    highlights: [
      'Engine: 159.7 cc, 4-stroke, oil-cooled, 4-valve (17.55 PS / 14.73 Nm)',
      'Technology & Connectivity: 5-inch connected TFT display & TVS SmartXonnect Bluetooth',
      'Safety & Handling: Dual-channel ABS, USD forks, slipper clutch & traction control',
    ],
    specs: {
      engine: '159.7 cc, 4-stroke, oil-cooled, 4-valve',
      transmission: 'Assist-and-Slipper Clutch',
      keyFeature: '17.55 PS · 5" TFT · Dual ABS & Traction Control',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine',
        value:
          '159.7 cc, 4-stroke, oil-cooled, single-cylinder, 4-valve engine delivering up to 17.55 PS of power (in Sport mode) and 14.73 Nm of torque.',
      },
      {
        label: 'Technology & Connectivity',
        value:
          'Available with a 5-inch connected TFT display, TVS SmartXonnect Bluetooth system (for race analytics, telemetry, and navigation), and voice assist on top-end variants.',
      },
      {
        label: 'Safety & Handling',
        value:
          'Equipped with dual-channel ABS, race-tuned upside-down (USD) front suspension (on applicable trims), an assist-and-slipper clutch, and an advanced traction control system.',
      },
    ],
  },
  {
    id: 'tvs-apache-rtr-200-4v',
    sku: 'TVS-RTR200-GG',
    name: 'TVS APACHE RTR 200 4V DISC - PROJECTOR HEADLIGHT - GRANITE GRAY',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 1,115,000',
    priceNumeric: 1115000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Granite Gray'],
    image: '/src/assets/images/real/rtr200_4v_granite_gray.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 197.75 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine delivering 20.82 PS power. · Lighting: All-new Class-D projector LED headlamp and slatted LED DRLs. · Technology: 5-inch TFT cluster with TVS SmartXonnect Bluetooth connectivity, voice assist, and race telemetry.',
    highlights: [
      'Engine: 197.75 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine delivering 20.82 PS power.',
      'Lighting: All-new Class-D projector LED headlamp and slatted LED DRLs.',
      'Technology: 5-inch TFT cluster with TVS SmartXonnect Bluetooth, voice assist & race telemetry.',
    ],
    specs: {
      engine: '197.75 cc, 4-stroke, oil-cooled SOHC FI · 20.82 PS',
      transmission: 'Class-D LED Projector & DRLs',
      keyFeature: '5-inch TFT Cluster · SmartXonnect & Telemetry',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine',
        value: '197.75 cc, 4-stroke, oil-cooled, SOHC, fuel-injected engine delivering 20.82 PS power.',
      },
      {
        label: 'Lighting',
        value: 'All-new Class-D projector LED headlamp and slatted LED DRLs.',
      },
      {
        label: 'Technology',
        value:
          '5-inch TFT cluster with TVS SmartXonnect Bluetooth connectivity, voice assist, and race telemetry.',
      },
    ],
  },
  {
    id: 'tvs-apache-rtr-200-4v-matte-black',
    sku: 'TVS-RTR200-BLK',
    name: 'TVS APACHE RTR 200 4V DISC - PROJECTOR HEADLIGHT - MATTE BLACK',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 1,115,000',
    priceNumeric: 1115000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Matte Black'],
    image: '/src/assets/images/real/rtr200_4v_matte_black.jpg',
    imageStyle: 'cutout',
    summary:
      'Projector Headlamp: Class-D LED projector unit with LED DRLs. · Matte Black Colorway: Stealthy matte finish paired with updated graphics. · Technology & Performance: 5-inch TFT cluster with SmartXonnect Bluetooth & Voice Assist, Traction Control System (TCS), and assist & slipper clutch.',
    highlights: [
      'Projector Headlamp: Class-D LED projector unit with LED DRLs',
      'Matte Black Colorway: Stealthy, premium matte finish with updated graphics',
      'Technology & Performance: 5-inch TFT, SmartXonnect, TCS & assist & slipper clutch',
    ],
    specs: {
      engine: 'Class-D LED Projector & DRLs',
      transmission: 'Assist & Slipper Clutch',
      keyFeature: '5" TFT SmartXonnect · TCS · Matte Finish',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Projector Headlamp',
        value:
          'An all-new Class-D LED projector unit combined with LED daytime running lights (DRLs) for sharper visibility and a modern aesthetic.',
      },
      {
        label: 'Matte Black Colorway',
        value: 'A stealthy, premium matte finish paired with updated graphics.',
      },
      {
        label: 'Technology & Performance',
        value:
          'Equipped with a 5-inch TFT instrument cluster with SmartXonnect Bluetooth and Voice Assist, a Traction Control System (TCS), and an assist & slipper clutch.',
      },
    ],
  },
  {
    id: 'tvs-ronin-225',
    sku: 'TVS-RONIN-MB',
    name: 'TVS RONIN TOP 225CC DISC - MIDNIGHT BLUE',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 1,499,000',
    priceNumeric: 1499000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Midnight Blue'],
    image: '/src/assets/images/real/ronin_midnight_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 225.9 cc, single-cylinder, 4-stroke, oil-cooled · Power & Torque: 20.12 bhp @ 7750 rpm and 19.93 Nm @ 3750 rpm · Brakes: Front and rear disc brakes with dual-channel ABS (Top variant).',
    highlights: [
      'Engine: 225.9 cc, single-cylinder, 4-stroke, oil-cooled',
      'Power & Torque: 20.12 bhp @ 7750 rpm and 19.93 Nm @ 3750 rpm',
      'Brakes: Front and rear disc brakes with dual-channel ABS (Top variant)',
    ],
    specs: {
      engine: '225.9 cc, 4-stroke, oil-cooled',
      transmission: 'Front & Rear Disc · Dual ABS',
      keyFeature: '20.12 bhp @ 7750 rpm · 19.93 Nm @ 3750 rpm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '225.9 cc, single-cylinder, 4-stroke, oil-cooled' },
      { label: 'Power & Torque', value: '20.12 bhp @ 7750 rpm and 19.93 Nm @ 3750 rpm' },
      { label: 'Brakes', value: 'Front and rear disc brakes with dual-channel ABS (Top variant)' },
    ],
  },
  {
    id: 'tvs-ronin-225-nimbus-gray',
    sku: 'TVS-RONIN-NG',
    name: 'TVS RONIN TOP 225CC DISC - NIMBUS GRAY',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 1,499,000',
    priceNumeric: 1499000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Nimbus Gray'],
    image: '/src/assets/images/real/ronin_nimbus_gray.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 225.9cc, 4-stroke, single-cylinder, 4-valve, SOHC · Power: 20.4 PS (15.01 kW) at 7750 rpm · Torque: 19.93 Nm at 3750 rpm.',
    highlights: [
      'Engine: 225.9cc, 4-stroke, single-cylinder, 4-valve, SOHC',
      'Power: 20.4 PS (15.01 kW) at 7750 rpm',
      'Torque: 19.93 Nm at 3750 rpm',
    ],
    specs: {
      engine: '225.9cc, 4-stroke, 4-valve SOHC',
      transmission: 'Disc Brake (Top Variant)',
      keyFeature: '20.4 PS (15.01 kW) · 19.93 Nm @ 3750 rpm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '225.9cc, 4-stroke, single-cylinder, 4-valve, SOHC' },
      { label: 'Power', value: '20.4 PS (15.01 kW) at 7750 rpm' },
      { label: 'Torque', value: '19.93 Nm at 3750 rpm' },
    ],
  },
  {
    id: 'tvs-apache-rtr-310',
    sku: 'TVS-RTR310-BR',
    name: 'TVS APACHE RTR 310 PLUS - DISC - BLACK RED',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,250,000',
    priceNumeric: 2250000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Black Red'],
    image: '/src/assets/images/real/rtr310_black_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc, single-cylinder, liquid-cooled engine generating 38 PS of power and 29 Nm of torque. · Brakes: Dual-channel ABS with petal-type disc brakes on both front and rear. · Electronics: 5-inch TFT race computer, ride-by-wire with 5 distinct ride modes, and available Race-Tuned Dynamic Stability Control.',
    highlights: [
      'Engine: 312.2 cc, single-cylinder, liquid-cooled (38 PS / 29 Nm)',
      'Brakes: Dual-channel ABS with petal-type disc brakes on both front and rear.',
      'Electronics: 5-inch TFT race computer, ride-by-wire (5 modes) & Dynamic Stability Control',
    ],
    specs: {
      engine: '312.2 cc, liquid-cooled · 38 PS / 29 Nm',
      transmission: 'Ride-by-Wire · 5 Ride Modes',
      keyFeature: '5" TFT Race Computer · Dual ABS & DSC',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine',
        value: '312.2 cc, single-cylinder, liquid-cooled engine generating 38 PS of power and 29 Nm of torque.',
      },
      {
        label: 'Brakes',
        value: 'Dual-channel ABS with petal-type disc brakes on both front and rear.',
      },
      {
        label: 'Electronics',
        value:
          '5-inch TFT race computer, ride-by-wire with 5 distinct ride modes, and available Race-Tuned Dynamic Stability Control (IMU-based cornering ABS and traction control).',
      },
    ],
  },
  {
    id: 'tvs-apache-rtr-310-black-yellow',
    sku: 'TVS-RTR310-BY',
    name: 'TVS APACHE RTR 310 PLUS - DISC - BLACK YELLOW',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,250,000',
    priceNumeric: 2250000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Black Yellow'],
    image: '/src/assets/images/real/rtr310_black_yellow.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc reverse-incline, single-cylinder engine producing 35.6 PS of power and 28.7 Nm of torque. · Brakes & Tyres: Dual-channel ABS with disc brakes and DOT 4 brake fluid; 110/70-R17 tubeless front tyre. · Transmission: 6-speed gearbox with available race-tuned slipper clutch and optional bi-directional quickshifter.',
    highlights: [
      'Engine: 312.2 cc reverse-incline, single-cylinder (35.6 PS / 28.7 Nm)',
      'Brakes & Tyres: Dual-channel ABS, disc brakes, 110/70-R17 tubeless front tyre',
      'Transmission: 6-speed gearbox with slipper clutch & optional quickshifter',
    ],
    specs: {
      engine: '312.2 cc reverse-incline · 35.6 PS / 28.7 Nm',
      transmission: '6-speed gearbox (slipper clutch / quickshifter)',
      keyFeature: 'Dual-Channel ABS · 110/70-R17 Tubeless',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine',
        value: '312.2 cc reverse-incline, single-cylinder engine producing 35.6 PS of power and 28.7 Nm of torque.',
      },
      {
        label: 'Brakes & Tyres',
        value: 'Dual-channel ABS with disc brakes and DOT 4 brake fluid; 110/70-R17 tubeless front tyre.',
      },
      {
        label: 'Transmission',
        value: '6-speed gearbox with available race-tuned slipper clutch and optional bi-directional quickshifter.',
      },
    ],
  },
  {
    id: 'tvs-apache-rtr-310-racing-red',
    sku: 'TVS-RTR310-RED',
    name: 'TVS APACHE RTR 310 PLUS - DISC - RACING RED',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,250,000',
    priceNumeric: 2250000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Racing Red'],
    image: '/src/assets/images/real/rtr310_racing_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc, reverse-inclined DOHC, single-cylinder, liquid-cooled. · Max Power & Torque: 38 PS and up to 29 Nm · Brakes: Disc brakes front and rear with dual-channel ABS.',
    highlights: [
      'Engine: 312.2 cc, reverse-inclined DOHC, single-cylinder, liquid-cooled.',
      'Max Power & Torque: 38 PS and up to 29 Nm',
      'Brakes: Disc brakes front and rear with dual-channel ABS',
    ],
    specs: {
      engine: '312.2 cc reverse-inclined DOHC liquid-cooled',
      transmission: 'Disc Front & Rear · Dual-Channel ABS',
      keyFeature: '38 PS & up to 29 Nm Torque',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '312.2 cc, reverse-inclined DOHC, single-cylinder, liquid-cooled.' },
      { label: 'Max Power & Torque', value: '38 PS and up to 29 Nm' },
      { label: 'Brakes', value: 'Disc brakes front and rear with dual-channel ABS' },
    ],
  },
  {
    id: 'tvs-apache-rtr-310-sepang-blue',
    sku: 'TVS-RTR310-SB',
    name: 'TVS APACHE RTR 310 PLUS - DISC - SEPANG BLUE',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,250,000',
    priceNumeric: 2250000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Sepang Blue'],
    image: '/src/assets/images/real/rtr310_sepang_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc, single-cylinder, liquid-cooled, reverse-inclined DOHC engine · Power & Torque: 35.6 PS of maximum power and 28.7 Nm of peak torque · Transmission: 6-speed gearbox with a bi-directional quickshifter.',
    highlights: [
      'Engine: 312.2 cc, single-cylinder, liquid-cooled, reverse-inclined DOHC engine',
      'Power & Torque: 35.6 PS of maximum power and 28.7 Nm of peak torque',
      'Transmission: 6-speed gearbox with a bi-directional quickshifter',
    ],
    specs: {
      engine: '312.2 cc liquid-cooled reverse-inclined DOHC',
      transmission: '6-speed gearbox + bi-directional quickshifter',
      keyFeature: '35.6 PS Max Power · 28.7 Nm Peak Torque',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '312.2 cc, single-cylinder, liquid-cooled, reverse-inclined DOHC engine' },
      { label: 'Power & Torque', value: '35.6 PS of maximum power and 28.7 Nm of peak torque' },
      { label: 'Transmission', value: '6-speed gearbox with a bi-directional quickshifter' },
    ],
  },
  {
    id: 'tvs-apache-rr-310',
    sku: 'TVS-RR310-BG',
    name: 'TVS APACHE RR 310 PLUS - DISC - BOMBER GREY',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,300,000',
    priceNumeric: 2300000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Bomber Grey'],
    image: '/src/assets/images/real/rr310_bomber_grey.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine & Performance: 312.2 cc, single-cylinder, 4-stroke, 4-valve, liquid-cooled engine producing 38 PS at 9,800 rpm and 29 Nm of torque at 7,900 rpm. · Transmission: 6-speed gearbox equipped with an RT-slipper clutch (and available bi-directional quickshifter). · Brakes & Tyres: Front 300mm and rear 240mm petal-type disc brakes with dual-channel ABS, Michelin Road 5 radial tubeless tyres.',
    highlights: [
      'Engine & Performance: 312.2 cc, 4-valve, liquid-cooled (38 PS @ 9,800 rpm / 29 Nm @ 7,900 rpm)',
      'Transmission: 6-speed gearbox with RT-slipper clutch & available quickshifter',
      'Brakes & Tyres: 300mm/240mm petal disc brakes, dual-channel ABS, Michelin Road 5 tyres',
    ],
    specs: {
      engine: '312.2 cc, 4-valve, liquid-cooled · 38 PS / 29 Nm',
      transmission: '6-speed gearbox with RT-slipper clutch',
      keyFeature: '300mm/240mm Petal Discs · Dual ABS · Road 5',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      {
        label: 'Engine & Performance',
        value:
          '312.2 cc, single-cylinder, 4-stroke, 4-valve, liquid-cooled engine producing 38 PS at 9,800 rpm and 29 Nm of torque at 7,900 rpm.',
      },
      {
        label: 'Transmission',
        value:
          '6-speed gearbox equipped with an RT-slipper clutch (and available bi-directional quickshifter depending on the exact variant/options)',
      },
      {
        label: 'Brakes & Tyres',
        value:
          'Front 300mm and rear 240mm petal-type disc brakes with dual-channel ABS, fitted with Michelin Road 5 H-rated radial tubeless tyres.',
      },
    ],
  },
  {
    id: 'tvs-apache-rr-310-race-replica',
    sku: 'TVS-RR310-RR',
    name: 'TVS APACHE RR 310 PLUS - DISC - RACE REPLICA',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,300,000',
    priceNumeric: 2300000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Race Replica'],
    image: '/src/assets/images/real/rr310_race_replica.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc, single-cylinder, 4-stroke, liquid-cooled, reverse-inclined DOHC engine · Power & Torque: 38 PS @ 9,800 rpm and 29 Nm @ 7,900 rpm · Brakes: Front 300 mm petal-type disc and rear 240 mm petal-type disc with dual-channel ABS.',
    highlights: [
      'Engine: 312.2 cc, single-cylinder, 4-stroke, liquid-cooled, reverse-inclined DOHC engine',
      'Power & Torque: 38 PS @ 9,800 rpm and 29 Nm @ 7,900 rpm',
      'Brakes: Front 300 mm petal-type disc and rear 240 mm petal-type disc with dual-channel ABS',
    ],
    specs: {
      engine: '312.2 cc liquid-cooled reverse-inclined DOHC',
      transmission: '300mm Front / 240mm Rear Petal Disc · Dual ABS',
      keyFeature: '38 PS @ 9,800 rpm · 29 Nm @ 7,900 rpm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '312.2 cc, single-cylinder, 4-stroke, liquid-cooled, reverse-inclined DOHC engine' },
      { label: 'Power & Torque', value: '38 PS @ 9,800 rpm and 29 Nm @ 7,900 rpm' },
      { label: 'Brakes', value: 'Front 300 mm petal-type disc and rear 240 mm petal-type disc with dual-channel ABS' },
    ],
  },
  {
    id: 'tvs-apache-rr-310-racing-red',
    sku: 'TVS-RR310-RED',
    name: 'TVS APACHE RR 310 PLUS - DISC - RACING RED',
    type: 'Bike',
    brand: 'TVS',
    price: 'LKR 2,300,000',
    priceNumeric: 2300000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Racing Red'],
    image: '/src/assets/images/real/rr310_racing_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 312.2 cc, single-cylinder, 4-stroke, 4-valve, liquid-cooled engine · Power & Torque: Delivers maximum power of 38 PS and 29 Nm of torque. · Top Speed: Approximately 164 km/h.',
    highlights: [
      'Top Speed: Approximately 164 km/h',
      'Engine: 312.2 cc, single-cylinder, 4-stroke, 4-valve, liquid-cooled engine',
      'Power & Torque: Delivers maximum power of 38 PS and 29 Nm of torque.',
    ],
    specs: {
      engine: '312.2 cc, 4-stroke, 4-valve, liquid-cooled',
      transmission: 'Disc Variant',
      keyFeature: 'Top Speed: ~164 km/h · 38 PS / 29 Nm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '312.2 cc, single-cylinder, 4-stroke, 4-valve, liquid-cooled engine' },
      { label: 'Power & Torque', value: 'Delivers maximum power of 38 PS and 29 Nm of torque.' },
      { label: 'Top Speed', value: 'Approximately 164 km/h.' },
    ],
  },

  // ==========================================
  // 2. SCOOTERS (Official 7 TVS Lanka Models: LKR 699k -> 849k)
  // ==========================================
  {
    id: 'tvs-ntorq-125-carb',
    sku: 'TVS-NTQ125-CRB-RR',
    name: 'TVS NTORQ 125CC DISC CARB - RACING RED',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 699,000',
    priceNumeric: 699000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Racing Red'],
    image: '/src/assets/images/real/ntorq_carb_racing_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 124.8 cc, 4-stroke, single-cylinder, 3-valve engine (air-cooled) · Brakes: Front 220 mm petal disc brake with Synchronous Braking Technology (SBT) and rear drum brake · Fuel Supply: Carburetor variant (alongside Fuel Injected / FI and Race Edition variants).',
    highlights: [
      'Engine: 124.8 cc, 4-stroke, single-cylinder, 3-valve engine (air-cooled)',
      'Brakes: Front 220 mm petal disc brake with SBT and rear drum brake',
      'Fuel Supply: Carburetor variant (alongside FI & Race Edition variants)',
    ],
    specs: {
      engine: '124.8 cc, 4-stroke, 3-valve (air-cooled)',
      transmission: 'Carburetor · SBT Braking',
      keyFeature: '220 mm Front Petal Disc · SBT & Rear Drum',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '124.8 cc, 4-stroke, single-cylinder, 3-valve engine (air-cooled)' },
      {
        label: 'Brakes',
        value: 'Front 220 mm petal disc brake with Synchronous Braking Technology (SBT) and rear drum brake',
      },
      {
        label: 'Fuel Supply',
        value: 'Carburetor variant (alongside Fuel Injected / FI and Race Edition variants)',
      },
    ],
  },
  {
    id: 'tvs-jupiter-110-igo',
    sku: 'TVS-JUP110-FI-DBM',
    name: 'TVS JUPITER 110 FI DISC SCOOTER - DAWN BLUE MAT',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 724,000',
    priceNumeric: 724000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Dawn Blue Mat'],
    image: '/src/assets/images/real/jupiter_dawn_blue_mat.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 113 cc, single-cylinder, air-cooled · Power & Torque: 8.0 hp and 9.2 Nm (with iGO Assist tech boost) · Brakes: Front disc brake, rear drum brake.',
    highlights: [
      'Engine: 113 cc, single-cylinder, air-cooled',
      'Power & Torque: 8.0 hp and 9.2 Nm (with iGO Assist tech boost)',
      'Brakes: Front disc brake, rear drum brake',
    ],
    specs: {
      engine: '113 cc, single-cylinder, air-cooled (FI)',
      transmission: 'iGO Assist Tech Boost',
      keyFeature: '8.0 hp / 9.2 Nm · Front Disc, Rear Drum',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '113 cc, single-cylinder, air-cooled' },
      { label: 'Power & Torque', value: '8.0 hp and 9.2 Nm (with iGO Assist tech boost)' },
      { label: 'Brakes', value: 'Front disc brake, rear drum brake' },
    ],
  },
  {
    id: 'tvs-jupiter-110-fi-mat-copper',
    sku: 'TVS-JUP110-FI-MC',
    name: 'TVS JUPITER 110 FI DISC SCOOTER - MAT COPPER',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 724,000',
    priceNumeric: 724000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Mat Copper'],
    image: '/src/assets/images/real/jupiter_mat_copper.jpg',
    imageStyle: 'cutout',
    summary:
      'Power: 7.91 bhp (8 hp) · Torque: 9.8 Nm with integrated assist · Fuel System: Fuel injection (Fi).',
    highlights: [
      'Power: 7.91 bhp (8 hp)',
      'Torque: 9.8 Nm with integrated assist',
      'Fuel System: Fuel injection (Fi)',
    ],
    specs: {
      engine: 'Fuel injection (Fi) · 7.91 bhp (8 hp)',
      transmission: 'Integrated Assist',
      keyFeature: '9.8 Nm Torque · Fuel injection (Fi)',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Power', value: '7.91 bhp (8 hp)' },
      { label: 'Torque', value: '9.8 Nm with integrated assist' },
      { label: 'Fuel System', value: 'Fuel injection (Fi)' },
    ],
  },
  {
    id: 'tvs-ntorq-125',
    sku: 'TVS-NTQ125-FI-HB',
    name: 'TVS NTORQ 125CC DISC FI - HARLEQUIN BLUE',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 759,000',
    priceNumeric: 759000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Harlequin Blue'],
    image: '/src/assets/images/real/ntorq_fi_harlequin_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'Max Power: 9.38 PS (7 kW) @ 7,000 rpm · Max Torque: 10.6 Nm @ 5,500 rpm · Transmission: Automatic centrifugal clutch with CVT.',
    highlights: [
      'Max Power: 9.38 PS (7 kW) @ 7,000 rpm',
      'Max Torque: 10.6 Nm @ 5,500 rpm',
      'Transmission: Automatic centrifugal clutch with CVT',
    ],
    specs: {
      engine: '9.38 PS (7 kW) @ 7,000 rpm · FI',
      transmission: 'Automatic centrifugal clutch with CVT',
      keyFeature: 'Max Torque: 10.6 Nm @ 5,500 rpm · Disc FI',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Max Power', value: '9.38 PS (7 kW) @ 7,000 rpm' },
      { label: 'Max Torque', value: '10.6 Nm @ 5,500 rpm' },
      { label: 'Transmission', value: 'Automatic centrifugal clutch with CVT' },
    ],
  },
  {
    id: 'tvs-ntorq-125-fi-nardo-gray',
    sku: 'TVS-NTQ125-FI-NG',
    name: 'TVS NTORQ 125CC DISC FI - NARDO GRAY',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 759,000',
    priceNumeric: 759000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Nardo Gray'],
    image: '/src/assets/images/real/ntorq_fi_nardo_gray.jpg',
    imageStyle: 'cutout',
    summary:
      'Displacement: 124.8 cc, single-cylinder, 3-valve, air-cooled engine. · Power Output: 9.25 hp to 9.4 hp. · Torque: 10.5 Nm to 10.6 Nm.',
    highlights: [
      'Displacement: 124.8 cc, single-cylinder, 3-valve, air-cooled engine.',
      'Power Output: 9.25 hp to 9.4 hp.',
      'Torque: 10.5 Nm to 10.6 Nm.',
    ],
    specs: {
      engine: '124.8 cc, 3-valve, air-cooled (FI)',
      transmission: 'Disc FI Variant',
      keyFeature: '9.25–9.4 hp · 10.5–10.6 Nm Torque',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Displacement', value: '124.8 cc, single-cylinder, 3-valve, air-cooled engine.' },
      { label: 'Power Output', value: '9.25 hp to 9.4 hp.' },
      { label: 'Torque', value: '10.5 Nm to 10.6 Nm.' },
    ],
  },
  {
    id: 'tvs-ntorq-race-xp',
    sku: 'TVS-NTQ125-XP-BLK',
    name: 'TVS NTORQ 125CC XP DISC - BLK',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 849,000',
    priceNumeric: 849000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Black'],
    image: '/src/assets/images/real/ntorq_xp_black.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 124.8 cc, single-cylinder, 3-valve, air-cooled · Power: 7.5 kW (10.2 hp) @ 7000 rpm · Torque: 10.8 Nm @ 5500 rpm.',
    highlights: [
      'Engine: 124.8 cc, single-cylinder, 3-valve, air-cooled',
      'Power: 7.5 kW (10.2 hp) @ 7000 rpm',
      'Torque: 10.8 Nm @ 5500 rpm',
    ],
    specs: {
      engine: '124.8 cc, 3-valve, air-cooled',
      transmission: 'XP Disc Variant',
      keyFeature: '7.5 kW (10.2 hp) @ 7000 rpm · 10.8 Nm',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '124.8 cc, single-cylinder, 3-valve, air-cooled' },
      { label: 'Power', value: '7.5 kW (10.2 hp) @ 7000 rpm' },
      { label: 'Torque', value: '10.8 Nm @ 5500 rpm' },
    ],
  },
  {
    id: 'tvs-ntorq-race-xp-red',
    sku: 'TVS-NTQ125-XP-RED',
    name: 'TVS NTORQ 125CC XP DISC - RED',
    type: 'Scooter',
    brand: 'TVS',
    price: 'LKR 849,000',
    priceNumeric: 849000,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Red'],
    image: '/src/assets/images/real/ntorq_xp_red.jpg',
    imageStyle: 'cutout',
    summary:
      'Engine: 124.8 cc, single-cylinder, 4-stroke, air-cooled, fuel-injected (CVTi-REVV) · Brakes: Front petal disc brake with Synchronous Braking Technology (SBT) and rear drum brake · Power Output: Over 10 hp, optimized for quick acceleration and a higher top speed (approx. 98 km/h).',
    highlights: [
      'Engine: 124.8 cc, single-cylinder, 4-stroke, air-cooled, FI (CVTi-REVV)',
      'Brakes: Front petal disc brake with SBT and rear drum brake',
      'Top Speed: 98 km/h (approx.) · Power Output: Over 10 hp',
    ],
    specs: {
      engine: '124.8 cc, 4-stroke, air-cooled, FI (CVTi-REVV)',
      transmission: 'CVTi-REVV · SBT Braking',
      keyFeature: 'Over 10 hp · Approx. 98 km/h Top Speed',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Engine', value: '124.8 cc, single-cylinder, 4-stroke, air-cooled, fuel-injected (CVTi-REVV)' },
      {
        label: 'Brakes',
        value: 'Front petal disc brake with Synchronous Braking Technology (SBT) and rear drum brake',
      },
      {
        label: 'Power Output',
        value: 'Over 10 hp, optimized for quick acceleration and a higher top speed (approx. 98 km/h)',
      },
    ],
  },

  // ==========================================
  // 3. TVS ELECTRIC SCOOTERS (Official 5 TVS Lanka Models: LKR 599k -> 799k)
  // ==========================================
  {
    id: 'tvs-orbiter-ev',
    sku: 'TVS-ORB-V2-COSTIT',
    name: 'TVS ORBITER V2-2.5-COSTIT-CBU',
    type: 'ElectricScooter',
    brand: 'TVS',
    price: 'LKR 599,000',
    priceNumeric: 599000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['COSTIT (CBU)'],
    image: '/src/assets/images/real/orbiter_costit.jpg',
    imageStyle: 'cutout',
    summary:
      'Motor Power: 2.5 kW peak power hub-mounted BLDC motor · Top Speed: 68 km/h (City Mode); limited to 45 km/h (Eco Mode) · Real-World Range: 90 km to 130 km depending on riding and traffic modes.',
    highlights: [
      'Motor Power: 2.5 kW peak power hub-mounted BLDC motor',
      'Top Speed: 68 km/h (City Mode); limited to 45 km/h (Eco Mode)',
      'Real-World Range: 90 km to 130 km depending on riding and traffic modes.',
    ],
    specs: {
      engine: '2.5 kW peak hub-mounted BLDC motor',
      transmission: 'City Mode (68 km/h) / Eco Mode (45 km/h)',
      keyFeature: 'Top Speed: 68 km/h · Range: 90–130 km',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Motor Power', value: '2.5 kW peak power hub-mounted BLDC motor' },
      { label: 'Top Speed', value: '68 km/h (City Mode); limited to 45 km/h (Eco Mode)' },
      { label: 'Real-World Range', value: '90 km to 130 km depending on riding and traffic modes.' },
    ],
  },
  {
    id: 'tvs-orbiter-v2-marcop',
    sku: 'TVS-ORB-V2-MARCOP',
    name: 'TVS ORBITER V2-2.5-MARCOP-CBU',
    type: 'ElectricScooter',
    brand: 'TVS',
    price: 'LKR 599,000',
    priceNumeric: 599000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['MARCOP (CBU)'],
    image: '/src/assets/images/real/orbiter_marcop.jpg',
    imageStyle: 'cutout',
    summary:
      'Battery Capacity: 3.1 kWh Lithium-ion pack · Power: 2.5 kW peak power (BLDC hub motor) · Top Speed: 68 km/h.',
    highlights: [
      'Battery Capacity: 3.1 kWh Lithium-ion pack',
      'Power: 2.5 kW peak power (BLDC hub motor)',
      'Top Speed: 68 km/h',
    ],
    specs: {
      engine: '2.5 kW peak (BLDC hub) · 3.1 kWh Li-ion',
      transmission: 'Electric Hub Drive',
      keyFeature: 'Top Speed: 68 km/h · 3.1 kWh Battery',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Battery Capacity', value: '3.1 kWh Lithium-ion pack' },
      { label: 'Power', value: '2.5 kW peak power (BLDC hub motor)' },
      { label: 'Top Speed', value: '68 km/h' },
    ],
  },
  {
    id: 'tvs-orbiter-v2-strblu',
    sku: 'TVS-ORB-V2-STRBLU',
    name: 'TVS ORBITER V2-2.5-STRBLU-CBU',
    type: 'ElectricScooter',
    brand: 'TVS',
    price: 'LKR 599,000',
    priceNumeric: 599000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['STRBLU (CBU)'],
    image: '/src/assets/images/real/orbiter_strblu.jpg',
    imageStyle: 'cutout',
    summary:
      'Motor: 2.5 kW BLDC hub motor · Battery: 3.1 kWh fixed lithium-ion pack · Range: Claimed 158 km (approx. 90–110 km real-world).',
    highlights: [
      'Motor: 2.5 kW BLDC hub motor',
      'Battery: 3.1 kWh fixed lithium-ion pack',
      'Range: Claimed 158 km (approx. 90–110 km real-world)',
    ],
    specs: {
      engine: '2.5 kW BLDC hub · 3.1 kWh fixed Li-ion',
      transmission: 'Claimed 158 km (~90–110 km real-world)',
      keyFeature: '3.1 kWh Pack · Claimed 158 km Range',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Motor', value: '2.5 kW BLDC hub motor' },
      { label: 'Battery', value: '3.1 kWh fixed lithium-ion pack' },
      { label: 'Range', value: 'Claimed 158 km (approx. 90–110 km real-world)' },
    ],
  },
  {
    id: 'tvs-iqube-s-electric',
    sku: 'TVS-IQUBE-S-SB',
    name: 'TVS IQUBE S ELECTRIC SCOOTER - STARLIGHT BLUE',
    type: 'ElectricScooter',
    brand: 'TVS',
    price: 'LKR 799,000',
    priceNumeric: 799000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Starlight Blue'],
    image: '/src/assets/images/real/iqube_s_starlight_blue.jpg',
    imageStyle: 'cutout',
    summary:
      'Battery & Range: 3.4 kWh lithium-ion battery · Performance: Top speed of 78 km/h · Charging: 0–80% charging time is about 4.5 hours.',
    highlights: [
      'Battery & Range: 3.4 kWh lithium-ion battery',
      'Top Speed: 78 km/h (Performance)',
      'Charging: 0–80% charging time is about 4.5 hours',
    ],
    specs: {
      engine: '3.4 kWh lithium-ion battery',
      transmission: '0–80% Charging: ~4.5 hours',
      keyFeature: 'Top Speed: 78 km/h · 3.4 kWh Battery',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Battery & Range', value: '3.4 kWh lithium-ion battery' },
      { label: 'Performance', value: 'Top speed of 78 km/h' },
      { label: 'Charging', value: '0–80% charging time is about 4.5 hours' },
    ],
  },
  {
    id: 'tvs-iqube-s-mercury-grey',
    sku: 'TVS-IQUBE-S-MG',
    name: 'TVS IQUBE S ELECTRIC SCOOTER - MERCURY GREY',
    type: 'ElectricScooter',
    brand: 'TVS',
    price: 'LKR 799,000',
    priceNumeric: 799000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Mercury Grey'],
    image: '/src/assets/images/real/iqube_s_mercury_grey.jpg',
    imageStyle: 'cutout',
    summary:
      'Battery & Range: 3.4 kWh lithium-ion battery · Performance: Top speed of 78 km/h · Charging: 0–80% charging time is about 4.5 hours.',
    highlights: [
      'Battery & Range: 3.4 kWh lithium-ion battery',
      'Top Speed: 78 km/h (Performance)',
      'Charging: 0–80% charging time is about 4.5 hours',
    ],
    specs: {
      engine: '3.4 kWh lithium-ion battery',
      transmission: '0–80% Charging: ~4.5 hours',
      keyFeature: 'Top Speed: 78 km/h · 3.4 kWh Battery',
      warranty: 'TVS Lanka Official Spec',
    },
    fullSpecs: [
      { label: 'Battery & Range', value: '3.4 kWh lithium-ion battery' },
      { label: 'Performance', value: 'Top speed of 78 km/h' },
      { label: 'Charging', value: '0–80% charging time is about 4.5 hours' },
    ],
  },

  // ==========================================
  // 4. TVS THREE-WHEELERS (Low to High: LKR 1.595M -> 2.35M)
  // ==========================================
  {
    id: 'tvs-king-deluxe-200',
    sku: 'TVS-KING-DLX',
    name: 'TVS King Deluxe (200cc)',
    type: 'ThreeWheel',
    brand: 'TVS',
    price: 'LKR 1,595,000',
    priceNumeric: 1595000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Crimson Red', 'Royal Blue', 'Emerald Green', 'Golden Yellow'],
    image: '/src/assets/images/tvs_king_deluxe_white_1797666027454.jpg',
    imageStyle: 'cutout',
    summary:
      'Reliable everyday TVS King Deluxe passenger three-wheeler featuring a refined 199.26cc 4-stroke engine, ~60 km/h top speed, spacious driver cabin, dual-tone dashboard, and wide Sri Lankan parts availability.',
    highlights: [
      'Top Speed: ~60 km/h',
      '199.26 cc 4-Stroke · 15 Nm @ 3,000 rpm',
      '4 Forward + 1 Reverse Manual Gearbox',
      '8.5L Fuel Tank & Spacious Passenger Cabin',
    ],
    specs: {
      engine: '199.26 cc 4-Stroke · 15 Nm',
      transmission: '4-Speed Manual + Reverse',
      keyFeature: 'Top Speed ~60 km/h · Dual-Tone Dash',
      warranty: '2 Years / Authorized TVS Service',
    },
  },
  {
    id: 'tvs-king-duramax-plus',
    sku: 'TVS-KING-DMX',
    name: 'TVS King Duramax Plus (Heavy-Duty)',
    type: 'ThreeWheel',
    brand: 'TVS',
    price: 'LKR 1,725,000',
    priceNumeric: 1725000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Royal Blue', 'Signal Red', 'Classic Green'],
    image: '/src/assets/images/tvs_king_duramax_white_1797666027879.jpg',
    imageStyle: 'cutout',
    summary:
      'Heavy-duty commercial TVS King Duramax Plus built with high low-end torque (17.3–18.5 Nm), ~65 km/h top speed, reinforced chassis panels, and heavy-duty suspension for busy towns, hills, and full passenger loads.',
    highlights: [
      'Top Speed: ~65 km/h',
      'High-Torque 225.8 cc Liquid-Cooled · 17.3–18.5 Nm',
      'Heavy-Duty Clutch, Bumper & Suspension',
      'Reinforced Body Shell & Long Service Intervals',
    ],
    specs: {
      engine: '225.8 cc Liquid-Cooled · 17.3+ Nm',
      transmission: '4-Speed Heavy-Duty + Reverse',
      keyFeature: 'Top Speed ~65 km/h · Extra Torque',
      warranty: '2 Years / Authorized TVS Service',
    },
  },
  {
    id: 'tvs-king-ev-max',
    sku: 'TVS-KING-EVMAX',
    name: 'TVS King EV Max (Electric)',
    type: 'ThreeWheel',
    brand: 'TVS',
    price: 'LKR 2,350,000',
    priceNumeric: 2350000,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Pearl White / Teal', 'Glacier White / Blue'],
    image: '/src/assets/images/tvs_king_ev_max_white_1797666031191.jpg',
    imageStyle: 'cutout',
    summary:
      'Zero-emission electric passenger three-wheeler delivering up to 179 km certified range, 11 kW peak PMSM motor, 60 km/h top speed, fast portable home charging, Hill Hold Assist, and SmartXonnect Bluetooth tracking.',
    highlights: [
      'Top Speed: 60 km/h',
      '9.2 kWh Li-Ion Pack · 179 km Certified Range',
      '11 kW Peak Motor · 40 Nm Instant Torque',
      'SmartXonnect Navigation, Geo-Fence & Hill Hold',
    ],
    specs: {
      engine: '11 kW Peak PMSM · 9.2 kWh Li-Ion',
      transmission: 'Direct Drive + Reverse & Hill Hold',
      keyFeature: 'Top Speed 60 km/h · 179 km Range',
      warranty: '3 Years / Battery Warranty',
    },
  },

  // ==========================================
  // 5. TAFE TRACTORS (3 Verified Models)
  // ==========================================
  {
    id: 'tafe-45-di-drum',
    sku: 'TAFE-45DI-DRUM',
    name: 'TAFE 45 DI DRUM',
    type: 'Tractor',
    brand: 'TAFE',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Drum Brake 2WD', '2WD + Sun Canopy'],
    image: '/src/assets/images/machinery/tafe_45_di_drum.jpg',
    imageStyle: 'cutout',
    summary:
      'Proven 47.7 HP Simpson S325 diesel tractor with 8F+2R sliding mesh gearbox, MKIII hydraulic pump, drum brakes, dual clutch, and differential lock.',
    highlights: [
      '47.7 HP (35.1 kW) @ 2250 RPM · 2500 cc',
      '8 Forward + 2 Reverse Sliding Mesh · Dual Clutch',
      '1450 kgf Lift · MKIII Hyd Pump · Live 540 PTO',
      '47 L Fuel Tank · 1760 kg Weight · Drum Brake',
    ],
    specs: {
      engine: 'Simpsons S325 · 47.7 HP (2500 cc)',
      transmission: '8F + 2R Sliding Mesh · Centre Shift',
      keyFeature: '1450 kgf Lift · Live 540 PTO · Diff Lock',
      warranty: 'Manufacturer Warranty',
    },
    fullSpecs: [
      { label: 'Engine Make / Type', value: 'Simpsons S325, 4-Stroke, Water-Cooled Diesel' },
      { label: 'Rated Power', value: '47.7 HP (35.1 kW) @ 2250 RPM' },
      { label: 'Cylinders / Capacity', value: '3 / 2500 cc' },
      { label: 'Fuel Injection', value: 'Inline BOSCH' },
      { label: 'Air Cleaner', value: 'Wet, with Pre-Cleaner' },
      { label: 'Fuel Tank Capacity', value: '47 L' },
      { label: 'Clutch', value: 'Dual type 12" x 10" (305 x 254 mm)' },
      { label: 'Gearbox', value: '8 Forward + 2 Reverse, Sliding Mesh (Centre Shift)' },
      { label: 'Rear Axle', value: 'Direct Drive' },
      { label: 'Brake', value: 'Drum Brake' },
      { label: 'PTO', value: '39.12 – 41.5 HP, LIVE, 540 rpm' },
      { label: 'Steering', value: 'Manual' },
      { label: 'Hydraulic Pump Capacity', value: '18 lpm @ 2250 RPM' },
      { label: 'Lifting Capacity', value: '1450 kgf (MKIII Hydraulic Pump)' },
      { label: 'Front Tyres', value: '6 x 16' },
      { label: 'Rear Tyres', value: '12.4 x 28' },
      { label: 'Weight', value: '1760 kg' },
      { label: 'Ground Clearance', value: '340 mm' },
      { label: 'Turning Radius (w/o / w brake)', value: '3.2 m / 3.6 m' },
      { label: 'Speed (km/h)', value: 'L1: 2.5 · H4: 27.0' },
      { label: 'Standard Features', value: 'Check chain, Chain stabilizer, Auto hitch, Tool kit, Transport lock valve, Diff lock' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261220-WA0005_4a1962de.jpg',
  },
  {
    id: 'tafe-8515-magna-4wd',
    sku: 'TAFE-8515DI',
    name: 'TAFE 8515 DI',
    type: 'Tractor',
    brand: 'TAFE',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['2WD', '4WD', 'With Cabin / ROPS'],
    image: '/src/assets/images/machinery/tafe_8515_di.jpg',
    imageStyle: 'cutout',
    summary:
      'Heavy-duty 80 HP, 4000 cc 4-cylinder TAFE 8515 DI tractor with 8+2 synchromesh gearbox, planetary drive, wet disc brakes, hydrostatic steering, and 2050 kgf lift.',
    highlights: [
      'S440 80 HP · 4000 cc · 4-Cylinder Diesel',
      '2WD / 4WD · 8+2 Synchromesh · Planetary Drive',
      '2050 kgf Lift · Multiple Wet Disc Brakes',
      '85 L Fuel Tank · 445 mm Clearance · 3080 kg',
    ],
    specs: {
      engine: 'S440 · 80 HP · 4000 cc (4-Cyl)',
      transmission: '8+2 Synchromesh · Centre Shift',
      keyFeature: '2050 kgf Lift · Hydrostatic Steering',
      warranty: 'Manufacturer Warranty',
    },
    fullSpecs: [
      { label: 'Model', value: 'TAFE 8515' },
      { label: 'Engine (HP)', value: 'S440, 80 HP, 4000 cc' },
      { label: 'No. of Cylinders', value: '4' },
      { label: 'Air Cleaner', value: 'Dry' },
      { label: 'Clutch', value: 'Dual, 12" x 10"' },
      { label: 'Drive', value: '2WD / 4WD' },
      { label: 'Transmission', value: '8+2 Synchromesh, Centre Shift' },
      { label: 'Final Reduction', value: 'Planetary Drive' },
      { label: 'PTO', value: 'Single Speed, 540 rpm / 66–69 HP' },
      { label: 'Hydraulic', value: 'Oil Immersed Mark III' },
      { label: 'Lifting Capacity (kgf)', value: '2050' },
      { label: 'Brakes', value: 'Multiple Wet Disc Brakes' },
      { label: 'Steering', value: 'Hydrostatic' },
      { label: 'Front Tyres', value: '12.4 x 24' },
      { label: 'Rear Tyres', value: '18.4 x 30' },
      { label: 'Front Weight', value: '8 x 25 kg' },
      { label: 'Rear Weight', value: '2 x 45 kg' },
      { label: 'Wheelbase', value: '2313 mm' },
      { label: 'Ground Clearance', value: '445 mm' },
      { label: 'Weight', value: '3080 kg' },
      { label: 'Fuel Tank', value: '85 L' },
      { label: 'Spool Valve', value: 'Double Spool Valve' },
      { label: 'Variant', value: 'with Cabin, ROPS' },
      { label: 'Standard Accessories', value: 'Mobile Charger' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261220-WA0006_571869d1.jpg',
  },
  {
    id: 'tafe-9515-di',
    sku: 'TAFE-9515DI',
    name: 'TAFE 9515 DI',
    type: 'Tractor',
    brand: 'TAFE',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['4WD with ROPS', '4WD with Cabin'],
    image: '/src/assets/images/machinery/tafe_9515_di.jpg',
    imageStyle: 'scene',
    summary:
      'Flagship 90 HP Simpson ST440E1 EUII 4WD tractor featuring 12+4 partial constant mesh transmission, planetary drive, wet disc brakes, and double spool valve.',
    highlights: [
      'Simpson ST440E1 EUII · 90 HP · 4000 cc (4-Cyl)',
      '4WD · 12+4 Partial Constant Mesh · Planetary Drive',
      '2050 kgf Lift · PTO 540 rpm (76–80 HP)',
      '85 L Fuel Tank · 3680 kg Weight · Hydrostatic',
    ],
    specs: {
      engine: 'Simpson ST440E1 · 90 HP · 4000 cc',
      transmission: '12+4 Partial Constant Mesh (4WD)',
      keyFeature: '2050 kgf Lift · Double Spool Valve',
      warranty: 'Manufacturer Warranty',
    },
    fullSpecs: [
      { label: 'Model', value: 'TAFE 9515' },
      { label: 'Engine (HP)', value: 'Simpson ST440E1 EUII, 90 HP, 4000 cc' },
      { label: 'No. of Cylinders', value: '4' },
      { label: 'Air Cleaner', value: 'Dry' },
      { label: 'Clutch', value: 'Dual, 12" x 10"' },
      { label: 'Drive', value: '4WD' },
      { label: 'Transmission', value: '12+4 Partial Constant Mesh, Centre Shift' },
      { label: 'Final Reduction', value: 'Planetary Drive' },
      { label: 'PTO', value: 'Single Speed, 540 rpm / 76–80 HP' },
      { label: 'Hydraulic', value: 'Oil Immersed Mark III' },
      { label: 'Lifting Capacity (kgf)', value: '2050' },
      { label: 'Brakes', value: 'Multiple Wet Disc Brakes' },
      { label: 'Steering', value: 'Hydrostatic' },
      { label: 'Front Tyres', value: '12.4 x 24' },
      { label: 'Rear Tyres', value: '18.4 x 30' },
      { label: 'Front Weight', value: '6 x 25 kg' },
      { label: 'Rear Weight', value: '4 x 45 kg' },
      { label: 'Wheelbase', value: '2313 mm' },
      { label: 'Ground Clearance', value: '355 mm' },
      { label: 'Weight', value: '3680 kg' },
      { label: 'Fuel Tank', value: '85 L' },
      { label: 'Spool Valve', value: 'Double Spool Valve' },
      { label: 'Variant', value: 'with Cabin, ROPS' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261220-WA0007_c848ca98.jpg',
  },
  {
    id: 'tafe-45-di-disc',
    sku: 'TAFE-45DI-DISC',
    name: 'TAFE 45 DI DISC',
    type: 'Tractor',
    brand: 'TAFE',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Orange · Disc Brake'],
    image: '/src/assets/images/machinery/tafe_45_di_disc.jpg',
    imageStyle: 'cutout',
    summary:
      'TAFE 45 DI DISC 2WD tractor powered by a 47.7 HP Simpsons S325 water-cooled diesel engine with sealed dry disc brakes, 8F+2R sliding mesh gearbox, and MKIII hydraulic pump.',
    highlights: [
      'Engine Power: 47.7 PS @ 2250 ERPM · Sealed Dry Disc Brake',
      '8x2 Sliding Mesh Centre Shift · Differential Lock',
      '13.6 x 28 Rear Tyre · MKIII Hyd Pump · Seat with Seat Belt',
    ],
    specs: {
      engine: 'Simpsons S325 · 3-Cyl 2500 cc · 47.7 HP (35.1 kW)',
      transmission: '8 Forward + 2 Reverse, Sliding Mesh',
      keyFeature: 'Disc Brake · 1450 kgf Lift · MKIII Hyd Pump',
      warranty: 'Browns Agriculture Warranty Support',
    },
    fullSpecs: [
      { label: 'Engine Make / Type', value: 'Simpsons S325, 4-Stroke, Water Cooled Diesel Engine' },
      { label: 'Rated Power - HP (kW)', value: '47.7 (35.1) @ 2250 ERPM' },
      { label: 'No. of Cylinders / CC', value: '3 / 2500 cc' },
      { label: 'Fuel Injection', value: 'Inline BOSCH' },
      { label: 'Air Cleaner', value: 'Wet, with pre-cleaner' },
      { label: 'Fuel Tank Capacity (L)', value: '47' },
      { label: 'Clutch', value: 'Dual type 12" x 10" (305 x 254 mm)' },
      { label: 'Gearbox', value: '8 Forward + 2 Reverse, Sliding Mesh Centre Shift' },
      { label: 'Rear Axle', value: 'Direct Drive' },
      { label: 'Brake', value: 'Disc Brake (Sealed Dry Disc)' },
      { label: 'PTO', value: '39.12 to 41.5 hp, LIVE, 540 rpm' },
      { label: 'Steering', value: 'Manual' },
      { label: 'Hydraulic Pump Capacity (lpm)', value: '18 @ 2250 ERPM (MKIII Hyd Pump)' },
      { label: 'Lifting Capacity', value: '1450 kgf' },
      { label: 'Front Tyres', value: '6 x 16' },
      { label: 'Rear Tyres', value: '13.6 x 28' },
      {
        label: 'Standard Features',
        value: 'Check chain, Chain stabilizer, Combination automatic hitch, Must kit, Transport lock valve',
      },
      {
        label: 'Additional Features',
        value: 'Classic pedals, Differential lock, Seat with seat belt',
      },
      { label: 'Weight', value: '1880 kgf' },
      { label: 'Ground Clearance', value: '340 mm' },
      { label: 'Turning Radius (without / with brake)', value: '3.4 m / 4.8 m' },
      { label: 'Speed (km/h)', value: 'L1 - 2.5, H4 - 27.0' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261223-WA0008_e8c19a0c.jpg',
  },
  {
    id: 'tafe-7250-di',
    sku: 'TAFE-7250DI',
    name: 'TAFE 7250 DI',
    type: 'Tractor',
    brand: 'TAFE',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Red · Hydrostatic Steering'],
    image: '/src/assets/images/machinery/tafe_7250_di.jpg',
    imageStyle: 'cutout',
    summary:
      'TAFE 7250 DI heavy-duty tractor with 47.7 HP Simpsons S325 engine, 8x2 fully constant mesh side-shift gearbox, bull gear reduction, wet disc brakes, and 400 mm ground clearance.',
    highlights: [
      'Engine Power: 47.7 PS @ 2250 ERPM · 8x2 Constant Mesh Side Shift',
      'Bull Gear & Pinion Reduction · Wet Disc Brakes · 60 L Fuel Tank',
      '4-Stage Oil Bath Air Cleaner · High Ground Clearance (400 mm)',
    ],
    specs: {
      engine: 'Simpsons S325 · 3-Cyl 2500 cc · 47.7 HP (35.1 kW)',
      transmission: '8 Forward + 2 Reverse, Constant Mesh Side Shift',
      keyFeature: 'Wet Disc Brake · Hydrostatic Steering · 400 mm Clearance',
      warranty: 'Browns Agriculture Warranty Support',
    },
    fullSpecs: [
      { label: 'Engine Make / Type', value: 'Simpsons S325, 4-Stroke, Water Cooled Diesel Engine' },
      { label: 'Rated Power - HP (kW)', value: '47.7 (35.1) @ 2250 ERPM' },
      { label: 'No. of Cylinders / CC', value: '3 / 2500 cc' },
      { label: 'Fuel Injection', value: 'Inline BOSCH' },
      { label: 'Air Cleaner', value: 'Wet, with pre-cleaner (4-stage oil bath)' },
      { label: 'Fuel Tank Capacity (L)', value: '60 (High capacity sheet metal)' },
      { label: 'Clutch', value: 'Dual type 12" x 10" (305 x 254 mm)' },
      { label: 'Gearbox', value: '8 Forward + 2 Reverse, Constant Mesh with Side Shift' },
      { label: 'Rear Axle', value: 'Bull Gear & Pinion Reduction' },
      { label: 'Brake', value: 'Wet Disc Brake' },
      { label: 'PTO', value: '40 to 42 hp, LIVE' },
      { label: 'Steering', value: 'Hydrostatic' },
      { label: 'Hydraulic Pump Capacity (lpm)', value: '16 @ 2250 ERPM' },
      { label: 'Lifting Capacity', value: '1450 kgf' },
      { label: 'Front Tyres', value: '6.00 x 16' },
      { label: 'Rear Tyres', value: '14.9 x 28' },
      {
        label: 'Standard Features',
        value: 'Chain stabilizer, Front bumper, Must kit, Front weights, 7-pin trailer socket',
      },
      {
        label: 'Additional Features',
        value: 'Closed loop breather, Adjustable seat, Pendant pedals, Enhanced lift capacity',
      },
      { label: 'Weight', value: '2000 kg' },
      { label: 'Ground Clearance', value: '400 mm' },
      { label: 'Turning Radius (without / with brake)', value: '3.0 m / 3.4 m' },
      { label: 'Speed (km/h)', value: 'L1 - 2.72, H4 - 33.0' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261223-WA0004_b786eb8a.jpg',
  },
  {
    id: 'sifang-gn12',
    sku: 'BRW-SIFANG-GN12',
    name: 'Browns SIFANG – GN12',
    type: 'Tractor',
    brand: 'SIFANG',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['GN12 DI · 12 HP Two-Wheel Tractor'],
    image: '/src/assets/images/machinery/sifang_gn12.jpg',
    imageStyle: 'cutout',
    summary:
      'Browns SIFANG GN12 two-wheel diesel tractor with 12 HP S195N 815 cc radiator-cooled engine, 6F/2R gears, 2-speed 18-blade rotavator, and >2 ton haulage capacity.',
    highlights: [
      '12 HP High Capacity Engine · Transport More Than 2 Tons',
      '2-Speed, 18-Blade High Capacity Rotavator (600 mm)',
      '6 Months Warranty with 2 Free Services · Special Leasing',
    ],
    specs: {
      engine: 'S195N · 815 cc · 12 HP @ 2000 RPM Diesel',
      transmission: '6 Forward / 2 Reverse · 2-Speed Rotavator',
      keyFeature: '600 mm Tilling Width · 18 Blades · 610 kg',
      warranty: '6 Months Warranty + 2 Free Services',
    },
    fullSpecs: [
      { label: 'Model', value: 'GN-12 Tractor (GN12 DI)' },
      { label: 'Engine Type', value: 'S195N, 4-Stroke, Horizontal, Single Cylinder' },
      { label: 'Rated Power (HP)', value: '12 @ 2000 rpm' },
      { label: 'Engine Capacity (cc)', value: '815 cc' },
      { label: 'Cooling System', value: 'Radiator' },
      { label: 'Fuel', value: 'Diesel' },
      { label: 'Weight', value: '610 kg' },
      { label: 'No. of Gears', value: '6 Forward / 2 Reverse' },
      { label: 'Rotavator Gear', value: '2 Speed' },
      { label: 'Tilling Width', value: '600 mm' },
      { label: 'No. of Blades', value: '18' },
      { label: 'Brakes', value: 'Disc Multi Plate' },
      { label: 'Dimensions (L x W x H)', value: '2950 x 980 x 1240 mm' },
      { label: 'Ground Clearance', value: '210 mm' },
      { label: 'Wheel Base', value: '570 / 810 mm' },
      { label: 'Transport Capacity', value: 'More than 2 tons' },
      { label: 'Warranty & Service', value: '6 months warranty with 2 free services' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261223-WA0005_29f0709b.jpg',
  },
  {
    id: 'vikyno-rv125',
    sku: 'BRW-VIKYNO-RV125',
    name: 'Browns Vikyno – RV125',
    type: 'Tractor',
    brand: 'Vikyno',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['RV125 · 12.5 HP Two-Wheel Tractor'],
    image: '/src/assets/images/machinery/vikyno_rv125.jpg',
    imageStyle: 'cutout',
    summary:
      'Browns Vikyno RV125 two-wheel tractor featuring a 12.5 HP water-cooled horizontal diesel engine, 10.5 L fuel tank, 2-speed 18-blade rotavator, and 2 iron wheels (40 kg).',
    highlights: [
      '12.5 HP Water-Cooled Diesel Engine · 10.5 L Fuel Tank',
      '2-Speed, 18-Blade Rotavator (600 mm) · 2 Iron Wheels (40 kg)',
      'Transport More Than 2 Tons · 6 Months Warranty + 2 Free Services',
    ],
    specs: {
      engine: '4-Stroke Water Cooled · 12.5 HP @ 2200 RPM Diesel',
      transmission: '6 Forward / 2 Reverse · 2-Speed Rotavator',
      keyFeature: '10.5 L Tank · 18 Blades · 2 Iron Wheels (40 kg)',
      warranty: '6 Months Warranty + 2 Free Services',
    },
    fullSpecs: [
      { label: 'Model', value: 'RV 125 Tractor (RV125)' },
      { label: 'Engine Type', value: '4-Stroke, Water Cooled, Horizontal, Single Cylinder, Diesel Engine' },
      { label: 'Rated Power (HP)', value: '12.5 @ 2200 rpm' },
      { label: 'Fuel Tank Capacity', value: '10.5 L' },
      { label: 'Weight', value: '645 kg' },
      { label: 'No. of Gears', value: '6 Forward / 2 Reverse' },
      { label: 'Rotavator Gear', value: '2 Speed' },
      { label: 'Tilling Width', value: '600 mm' },
      { label: 'No. of Blades', value: '18' },
      { label: 'Brakes', value: 'Disc Multi Plate' },
      { label: 'Dimensions (L x W x H)', value: '2950 x 980 x 1240 mm' },
      { label: 'Iron Wheels', value: '2 Nos / 40 kg' },
      { label: 'Ground Clearance', value: '210 mm' },
      { label: 'Transport Capacity', value: 'More than 2 tons' },
      { label: 'Warranty & Service', value: '6 months warranty with 2 free services' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261223-WA0007_ac10f575.jpg',
  },

  // ==========================================
  // 4. COMBINE HARVESTERS (Browns World SUMO & YANMAR)
  // ==========================================
  {
    id: 'yanmar-yh150',
    sku: 'YNM-YH150',
    name: 'Browns YANMAR - YH150',
    type: 'Harvester',
    brand: 'YANMAR',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Standard Grain Bag Unit'],
    image: '/src/assets/images/machinery/yanmar_yh150.jpg',
    imageStyle: 'cutout',
    summary:
      'Compact 15.5 HP TF160R-DI diesel paddy harvester with HST drive, 1200 mm cutting width, suction sorting, and grain bag removal for small plots.',
    highlights: [
      'TF160R-DI · 15.5 HP · 857 cc Diesel',
      '1200 mm Cutting Width · 830 kg Weight',
      'HST Gear Shift · 330 x 960 mm Tracks',
      '14.3 L Tank · Efficiency 2–3 acre/day',
    ],
    specs: {
      engine: 'TF160R-DI · 15.5 HP (857 cc)',
      transmission: 'HST Variable Drive',
      keyFeature: '1200 mm Cut · 2–3 acre/day',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'YANMAR YH150' },
      { label: 'Engine Model', value: 'TF160R-DI' },
      { label: 'Engine Type', value: 'Horizontal, Water-Cooled, 4-Stroke, Direct Injection Diesel' },
      { label: 'Output (HP)', value: '15.5 HP' },
      { label: 'Capacity (cc)', value: '857 cc' },
      { label: 'Rated Rotating Speed', value: '2400 r/min' },
      { label: 'Fuel Tank Capacity', value: '14.3 L' },
      { label: 'Overall Size (L x W x H)', value: '3540 x 1480 x 1800 mm' },
      { label: 'Weight', value: '830 kg' },
      { label: 'Gear Shift Method', value: 'HST' },
      { label: 'Traveling Speed (m/sec)', value: 'Forward: 0 – 0.90 · Reverse: 0 – 0.70' },
      { label: 'Track Size', value: '330 x 960 mm' },
      { label: 'Cutting Width', value: '1200 mm' },
      { label: 'Reaper Device Type', value: 'Reel + Platform' },
      { label: 'Thresher Type', value: 'Thresher Bar Type' },
      { label: 'Threshing Cylinder', value: 'ø450 x 900 mm' },
      { label: 'Sorting Method', value: 'Suction Sorting' },
      { label: 'Grain Removal Method', value: 'Grain bag' },
      { label: 'Efficiency', value: '2 – 3 acre/day' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0025_b12300ef.jpg',
  },
  {
    id: 'sumo-batta-4lz-30',
    sku: 'SUMO-4LZ30',
    name: 'Browns WORLD SUMO - 4LZ-3.0',
    type: 'Harvester',
    brand: 'SUMO',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Standard Canopy', 'With Trailer Ramp Kit'],
    image: '/src/assets/images/machinery/sumo_4lz_30.jpg',
    imageStyle: 'cutout',
    summary:
      '75 HP turbocharged crawler combine harvester with 2000 mm cutting width, 3.0 kg/s feeding capacity, hydraulic HST drive, and 500 kg grain tank.',
    highlights: [
      '75 HP Turbo Direct Injection Diesel',
      '2000 mm Cut · 3.0 kg/s Feeding · 500 kg Tank',
      '72 L Fuel Tank · 2300 kg · 400 x 90 x 46 Tracks',
      'Working Efficiency: 0.25 – 0.47 ha/h',
    ],
    specs: {
      engine: '75 HP Turbo Direct Injection',
      transmission: 'Hydraulic Type with HST (37 cc)',
      keyFeature: '2000 mm Cut · 3.0 kg/s Intake',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: '4LZ-3.0' },
      { label: 'Engine Type', value: 'Inline, Water-Cooled, 4-Stroke, Turbo Direct Injection' },
      { label: 'Rated Power', value: '75 HP' },
      { label: 'Rated Rotating Speed', value: '2650 r/min' },
      { label: 'Fuel Tank Capacity', value: '72 L' },
      { label: 'Overall Size (L x W x H)', value: '4660 x 2465 x 3000 mm' },
      { label: 'Weight', value: '2300 kg' },
      { label: 'Gear Box Model', value: 'Hydraulic Type with HST' },
      { label: 'HST Capacity', value: '37 cc' },
      { label: 'Track Size', value: '400 x 90 x 46 mm' },
      { label: 'Track Gauge', value: '1080 mm' },
      { label: 'Ground Clearance', value: '320 mm' },
      { label: 'Cutting Width', value: '2000 mm' },
      { label: 'Feeding Capacity', value: '3.0 kg/s' },
      { label: 'Cutting Bar Lift', value: 'Hydraulic Control' },
      { label: 'Thresher Type', value: 'Axial Flow Type with Beat Bars' },
      { label: 'Threshing Cylinder', value: 'd550 x 1295 mm' },
      { label: 'Separating Type', value: 'Vibrating Sieves + Centrifugal Fan' },
      { label: 'Grain Tank', value: 'Auto Grain Unloading / Vertical Type' },
      { label: 'Grain Tank Capacity', value: '0.3 m³ (@500 kg)' },
      { label: 'Working Efficiency', value: '0.25 – 0.47 ha/h' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0021_aee89250.jpg',
  },
  {
    id: 'sumo-4lz-40e',
    sku: 'SUMO-4LZ40E',
    name: 'Browns WORLD SUMO - 4LZ-4.0E',
    type: 'Harvester',
    brand: 'SUMO',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Standard Grain Header', 'With Sun Shade Canopy'],
    image: '/src/assets/images/machinery/sumo_4lz_40e.jpg',
    imageStyle: 'cutout',
    summary:
      '88 HP Changchai 4L88-TC turbo combine harvester delivering 4.0 kg/s feeding capacity, 2000 mm cutting width, 130 L tank, and 270° auto unloading.',
    highlights: [
      'Changchai 4L88-TC · 88 HP Turbo Diesel',
      '2000 mm Cut · 4.0 kg/s Feeding · 800 kg Tank',
      '130 L Fuel Tank · 2800 kg · 500 x 90 x 51 Tracks',
      'Working Efficiency: 0.4 – 0.5 ha/h',
    ],
    specs: {
      engine: 'Changchai 4L88-TC · 88 HP Turbo',
      transmission: 'Hydraulic Gear Box 85 (HST 45 cc)',
      keyFeature: '4.0 kg/s · 270° Auto Unloading',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: '4LZ-4.0E' },
      { label: 'Product Type', value: 'Crawler-Type, Self-Propelled Whole-Feeding' },
      { label: 'Engine Model', value: 'Changchai 4L88-TC' },
      { label: 'Engine Type', value: 'Vertical, Water-Cooled, 4-Stroke, Direct Injection, Turbocharger' },
      { label: 'Rated Power', value: '88 HP' },
      { label: 'Rated Rotating Speed', value: '2600 r/min' },
      { label: 'Fuel Tank Capacity', value: '130 L' },
      { label: 'Overall Size (L x W x H)', value: '4960 x 2830 x 3950 mm' },
      { label: 'Weight', value: '2800 kg' },
      { label: 'Gear Box Model', value: 'Hydraulic Gear Box 85' },
      { label: 'HST Capacity', value: '45 cc' },
      { label: 'Track Size', value: '500 x 90 x 51 mm' },
      { label: 'Track Gauge', value: '1350 mm' },
      { label: 'Ground Clearance', value: '320 mm' },
      { label: 'Cutting Width', value: '2000 mm' },
      { label: 'Feeding Capacity', value: '4.0 kg/s' },
      { label: 'Cutting Bar Lift', value: 'Hydraulic Control' },
      { label: 'Thresher Type', value: 'Axial Flow Type with Beat Bars' },
      { label: 'Threshing Cylinder', value: 'ø620 x 2010 mm' },
      { label: 'Separating Type', value: 'Vibrating Sieves + Centrifugal Fan' },
      { label: 'Grain Tank', value: 'Auto Grain Unloading, 270°' },
      { label: 'Grain Tank Capacity', value: '1.2 m³ (@800 kg)' },
      { label: 'Working Efficiency', value: '0.4 – 0.5 ha/h' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0020_46fbd92e.jpg',
  },
  {
    id: 'sumo-4lz-60p',
    sku: 'SUMO-4LZ60P',
    name: 'Browns WORLD SUMO - 4LZ-6.0P',
    type: 'Harvester',
    brand: 'SUMO',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Full-Spec Auto Unloader'],
    image: '/src/assets/images/machinery/sumo_4lz_60p.jpg',
    imageStyle: 'cutout',
    summary:
      'Flagship 102 HP Changchai 4G33-TC turbo harvester (2834 cc) featuring 2200 mm cutting width, 6.0 kg/s feeding capacity, 160 L tank, and 270° auto unloader.',
    highlights: [
      'Changchai 4G33-TC · 102 HP · 2834 cc Turbo',
      '2200 mm Cut · 6.0 kg/s Feeding · 1000 kg Tank',
      '160 L Fuel Tank · 3400 kg · 500 x 90 x 56 Tracks',
      'Working Efficiency: 0.5 – 0.9 ha/h',
    ],
    specs: {
      engine: 'Changchai 4G33-TC · 102 HP (2834 cc)',
      transmission: 'Hydraulic Gear Box 85 (HST 45 cc)',
      keyFeature: '6.0 kg/s · 270° Auto Unloader',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: '4LZ-6.0P' },
      { label: 'Product Type', value: 'Crawler-Type, Self-Propelled Whole-Feeding' },
      { label: 'Engine Model', value: 'Changchai 4G33-TC' },
      { label: 'Engine Type', value: 'Vertical, Water-Cooled, 4-Stroke, Direct Injection, Turbocharger' },
      { label: 'Rated Power', value: '102 HP' },
      { label: 'Capacity (cc)', value: '2834 cc' },
      { label: 'Rated Rotating Speed', value: '2600 r/min' },
      { label: 'Fuel Tank Capacity', value: '160 L' },
      { label: 'Overall Size (L x W x H)', value: '5150 x 2620 x 3030 mm' },
      { label: 'Weight', value: '3400 kg' },
      { label: 'Gear Box Model', value: 'Hydraulic Gear Box 85' },
      { label: 'HST Capacity', value: '45 cc' },
      { label: 'Track Size', value: '500 x 90 x 56 mm' },
      { label: 'Track Gauge', value: '1350 mm' },
      { label: 'Ground Clearance', value: '360 mm' },
      { label: 'Cutting Width', value: '2200 mm' },
      { label: 'Feeding Capacity', value: '6.0 kg/s' },
      { label: 'Cutting Bar Lift', value: 'Hydraulic Control' },
      { label: 'Thresher Type', value: 'Axial Flow Type with Beat Bars' },
      { label: 'Threshing Cylinder', value: 'ø620 x 2010 mm' },
      { label: 'Separating Type', value: 'Vibrating Sieves + Centrifugal Fan' },
      { label: 'Grain Tank', value: 'Auto Grain Unloading, 270°' },
      { label: 'Grain Tank Capacity', value: '1.7 m³ (@1000 kg)' },
      { label: 'Working Efficiency', value: '0.5 – 0.9 ha/h' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0019_41dde617.jpg',
  },
  {
    id: 'yanmar-aw82gv',
    sku: 'YNM-AW82GV',
    name: 'Browns YANMAR - AW82GV',
    type: 'Harvester',
    brand: 'YANMAR',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Standard Canopy'],
    image: '/src/assets/images/machinery/yanmar_aw82gv.jpg',
    imageStyle: 'cutout',
    summary:
      '82 HP Yanmar rubber-tracked combine harvester with HST hydraulic side clutches, 2060 mm cutting width, 1100 kg grain tank, and fast 2 min 10 sec discharge.',
    highlights: [
      '82 HP Engine · 90 L Fuel Tank · 3120 kg',
      'HST with Hydraulic Side Clutches · 3 Gears',
      '2060 mm Cut · 500 x 90 x 51 mm Tracks',
      '1100 kg Grain Tank · 2 min 10 sec Discharge',
    ],
    specs: {
      engine: '82 HP Diesel',
      transmission: 'HST w/ Hydraulic Side Clutches (3 Gears)',
      keyFeature: '2060 mm Cut · 1100 kg Grain Tank',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'YANMAR AW82GV' },
      { label: 'Engine Power', value: '82 HP' },
      { label: 'Fuel Tank Capacity', value: '90 L' },
      { label: 'Weight', value: '3120 kg' },
      { label: 'Gear Shift Method', value: 'HST with hydraulic side clutches' },
      { label: 'No. of Gears', value: '3' },
      { label: 'Track Size', value: '500 x 90 x 51 mm' },
      { label: 'Ground Clearance', value: '327 mm' },
      { label: 'Cutting Width', value: '2060 mm' },
      { label: 'Grain Tank Capacity', value: '1100 kg' },
      { label: 'Discharge Time', value: '2 min 10 sec' },
    ],
  },
  {
    id: 'yanmar-yh850guw',
    sku: 'YNM-YH850GUW',
    name: 'Browns YANMAR - YH850GUW',
    type: 'Harvester',
    brand: 'YANMAR',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'Pre-Order',
    isVehicle: true,
    variants: ['Standard Auto Unloader'],
    image: '/src/assets/images/machinery/yanmar_yh850guw.jpg',
    imageStyle: 'cutout',
    summary:
      'Flagship 85 HP Yanmar 4TNV98T turbo harvester (3318 cc) with hydraulic-servo HST, adjustable 330–460 mm clearance, 1670 L grain tank, and 1 min 50 sec discharge.',
    highlights: [
      '4TNV98T · 85 HP · 3318 cc Turbo Diesel',
      'HST Hydraulic Servo · 3 Gears · 550 x 90 x 54 Tracks',
      '2000 mm Cut · 1670 L (1000 kg) Grain Tank',
      '115 L Tank · Fast 1 min 50 sec Discharge',
    ],
    specs: {
      engine: '4TNV98T · 85 HP · 3318 cc Turbo',
      transmission: 'HST Hydraulic Servo · Mech FDS (3 Gears)',
      keyFeature: '1670 L Tank · 1m 50s Unload',
      warranty: 'Seasonal Factory Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'YANMAR YH850GUW' },
      { label: 'Product Type', value: 'Crawler-Type, Self-Propelled Whole-Feeding' },
      { label: 'Engine Model', value: '4TNV98T' },
      { label: 'Engine Type', value: 'Water-Cooled, 4-Cycle, 4-Cylinder Vertical Diesel, Turbo' },
      { label: 'Rated Power', value: '85 HP' },
      { label: 'Capacity (cc)', value: '3318 cc' },
      { label: 'Rated Rotating Speed', value: '2500 r/min' },
      { label: 'Fuel Tank Capacity', value: '115 L' },
      { label: 'Overall Size (L x W x H)', value: '5070 x 2285 x 2820 mm' },
      { label: 'Weight', value: '3591 kg' },
      { label: 'Gear Shift Method', value: 'HST with hydraulic servo, mechanical FDS' },
      { label: 'Traveling Speed (m/sec)', value: 'Low: 0–1.00 · Std: 0–1.55 · High: 0–2.09' },
      { label: 'Transmission Gears', value: '3' },
      { label: 'Track Size', value: '550 x 90 x 54 mm' },
      { label: 'Ground Clearance', value: '330 – 460 mm (Adjustable)' },
      { label: 'Cutting Width', value: '2000 mm' },
      { label: 'Reaper Device Type', value: 'Reel + Platform' },
      { label: 'Cut Height Range', value: '-50 to 1000 mm' },
      { label: 'Thresher Type', value: 'Axial flow bar type with vertical front rotor' },
      { label: 'Threshing Cylinder', value: 'ø900 x 1920 mm' },
      { label: 'Separating Type', value: 'Vibratory motion, winnower, reprocessing' },
      { label: 'Sorting Plate (W x L)', value: '850 x 1410 mm' },
      { label: 'Concave Area', value: '1.75 m²' },
      { label: 'Grain Tank', value: 'Auto Grain Unloading, 270°' },
      { label: 'Grain Tank Capacity', value: '1670 L (1000 kg)' },
      { label: 'Discharge Height', value: '1049 to 4372 mm' },
      { label: 'Discharge Time', value: '1 minute 50 seconds' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0024_b9cba045.jpg',
  },

  // ==========================================
  // 4B. AGRICULTURAL EQUIPMENT & IMPLEMENTS
  // ==========================================
  {
    id: 'disc-plough-a-dptf2',
    sku: 'EQP-ADPTF2',
    name: '2 Disc Plough (A-DPTF2)',
    type: 'Equipment',
    brand: 'Agricultural Implement',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['2 Disc Standard (650 / 710 mm)'],
    image: '/src/assets/images/machinery/disc_plough_2.jpg',
    imageStyle: 'cutout',
    summary:
      'Heavy-duty 2-disc tractor plough built on a 168 mm round tube frame with adjustable scrapers, 500 mm coulter disc, and 500–550 mm tilling width.',
    highlights: [
      '168 mm Round Tube Frame · 2 Discs (650 / 710 mm)',
      'Tilling Width: 500–550 mm (0.50–0.55 m)',
      'Required Tractor: 40–45 HP · Weight: 300 kg',
    ],
    specs: {
      engine: '40–45 HP',
      transmission: '3-Point Tractor Hitch',
      keyFeature: '500–550 mm Tilling Width · 300 kg',
      warranty: 'Showroom Warranty Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'A-DPTF2' },
      { label: 'Frame', value: '168 mm Round Tube' },
      { label: 'No. of Discs', value: '2' },
      { label: 'Disc Diameter', value: '650 mm / 710 mm' },
      { label: 'Scraper', value: 'Adjustable' },
      { label: 'Disc Spacing', value: '550 mm' },
      { label: 'Tilling Width', value: '500–550 mm (0.50–0.55 m)' },
      { label: 'Coulter Disc', value: '500 mm' },
      { label: 'Approx. Weight', value: '300 kg' },
      { label: 'Required Tractor', value: '40–45 HP' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0023_83342426.jpg',
  },
  {
    id: 'fieldking-rotavator-light',
    sku: 'FKRTSG-175-03-BP-48',
    name: 'Fieldking Light Series Rotavator',
    type: 'Equipment',
    brand: 'Fieldking',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['Termivator Light · 48 L Blades'],
    image: '/src/assets/images/machinery/fieldking_rotavator.jpg',
    imageStyle: 'scene',
    summary:
      'Fieldking Termivator Light rotary tiller with 18x33x28 side gear drive, 48 interchangeable L & C blades, 1750 mm cutting width, and 190 rotor RPM.',
    highlights: [
      'Cutting Width: 1750 mm · Total Width: 2010 mm',
      '48 L & C Interchangeable Blades · 190 Rotor RPM',
      'Required Tractor: 45–50 HP · Weight: 380 kg',
    ],
    specs: {
      engine: '45–50 HP',
      transmission: 'Side Gear Drive 18x33x28 · Single Speed',
      keyFeature: '1750 mm Cut · 48 Blades · 190 RPM',
      warranty: 'Showroom Warranty Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'FIELDKING TERMIVATOR LIGHT' },
      { label: 'Side Gear Drive', value: '18 x 33 x 28' },
      { label: 'Product Code', value: 'FKRTSG-175-03-BP-48' },
      { label: 'Blade Type', value: 'L & C (Interchangeable)' },
      { label: 'Blade Specification', value: 'C.D = 44 mm | Bolt = M14' },
      { label: 'Gear Box', value: 'Single Speed' },
      { label: 'Total Width', value: '2010 mm' },
      { label: 'Cutting Width', value: '1750 mm' },
      { label: 'No. of Blades', value: '48 - L' },
      { label: 'Required Tractor HP', value: '45–50 HP' },
      { label: 'Weight', value: '380 kg' },
      { label: 'Rotor RPM', value: '190' },
      { label: 'Country', value: 'India' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261221-WA0022_17e870bb.jpg',
  },
  {
    id: 'shaktiman-rotavator-srt-165',
    sku: 'SHK-SRT-165',
    name: 'Shaktiman Rotavator (SRT-1.65)',
    type: 'Equipment',
    brand: 'Shaktiman',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['SRT - 1.65 · 48 Blades'],
    image: '/src/assets/images/machinery/shaktiman_rotavator.jpg',
    imageStyle: 'cutout',
    summary:
      'Browns Shaktiman SRT-1.65 rotary tiller engineered in India with 1707 mm tilling width, 48 blades, Cat-II 3-point hitch, multispeed gear drive, and shear bolt safety device.',
    highlights: [
      'Tilling Width: 1707 mm (67.2 in) · 48 Blades',
      'Max Working Depth: 190 mm (7.5 in) · Shear Bolt Safety',
      'Required Tractor: 35–50 HP (26–37 kW) · Weight: 383 kg',
    ],
    specs: {
      engine: '35–50 HP (26–37 kW)',
      transmission: 'Gear / Multispeed · Cat-II 3-Point Hitch',
      keyFeature: '1707 mm Tilling Width · 48 Blades · 383 kg',
      warranty: 'Showroom Warranty Support',
    },
    fullSpecs: [
      { label: 'Model', value: 'SRT - 1.65' },
      { label: 'Country', value: 'India' },
      { label: 'Overall Length (mm)', value: '1852' },
      { label: 'Overall Width (mm)', value: '838' },
      { label: 'Overall Height (mm)', value: '1095' },
      { label: 'Tilling Width (mm / inch)', value: '1707 / 67.2' },
      { label: 'Tractor Power (HP / kW)', value: '35–50 / 26–37' },
      { label: '3 Point Hitch Type', value: 'Cat-II' },
      { label: 'Frame Offset (mm / inch)', value: '22 / 0.9' },
      { label: 'No. of Blades', value: '48' },
      { label: 'Transmission Type', value: 'Gear / Multispeed' },
      { label: 'Max Working Depth (mm / inch)', value: '190 / 7.5' },
      { label: 'Rotor Tube Diameter (mm / inch)', value: '73 / 2.5' },
      { label: 'Driveline Safety Device', value: 'Shear Bolt' },
      { label: 'Weight (kg)', value: '383' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261223-WA0006_abefcb10.jpg',
  },
  {
    id: 'paddy-power-weeder-3gzc-2',
    sku: 'BRW-3GZC-2',
    name: 'Paddy Power Weeder (3GZC-2)',
    type: 'Equipment',
    brand: 'Browns',
    price: 'Price on Request',
    priceNumeric: 0,
    availability: 'In Stock',
    isVehicle: true,
    variants: ['3GZC-2 · 2 Rows Petrol'],
    image: '/src/assets/images/machinery/paddy_power_weeder.jpg',
    imageStyle: 'cutout',
    summary:
      'Lightweight 2-row Browns Paddy Power Weeder (3GZC-2) driven by a 1.46 kW @ 6500 rpm petrol engine with middle shaft drive, centrifugal clutch, and 0.13–0.20 ha/hr efficiency.',
    highlights: [
      '1.46 kW @ 6500 rpm Petrol Engine · Weight: 24 kg',
      '2 Working Rows · Weeding Width: 170 mm x 2',
      'Speed: 2.79–4.30 km/h · Efficiency: 0.13–0.20 ha/hr',
    ],
    specs: {
      engine: 'Petrol Engine · 1.46 kW @ 6500 rpm',
      transmission: 'Middle Shaft Drive · Centrifugal Clutch',
      keyFeature: '2 Rows · 170 mm x 2 Width · 24 kg',
      warranty: 'Showroom Warranty Support',
    },
    fullSpecs: [
      { label: 'Model', value: '3GZC-2' },
      { label: 'Engine Type', value: 'Petrol Engine' },
      { label: 'Rated Power', value: '1.46 kW' },
      { label: 'Rated Speed', value: '6500 rpm' },
      { label: 'Overall Dimension (L x W x H)', value: '1350 x 540 x 890 mm' },
      { label: 'Cultivating Depth', value: '10–20 mm' },
      { label: 'Country', value: 'China' },
      { label: 'Working Rows', value: '2' },
      { label: 'Weeding Width', value: '170 mm x 2' },
      { label: 'No. of Weeding Blades', value: '6 (effective length 56 mm, depth 20–50 mm) x 2' },
      { label: 'Blade Axle Speed', value: '186 rpm' },
      { label: 'Transmission Mode', value: 'Middle Shaft Drive' },
      { label: 'Connection Mode', value: 'Centrifugal Clutch' },
      { label: 'Weight', value: '24 kg' },
      { label: 'Speed', value: '2.79–4.30 km/h' },
      { label: 'Efficiency', value: '0.13–0.20 ha/hr' },
    ],
    specSheetImage: '/assets/aistudio/IMG-20261219-WA0029_0a0e6708.jpg',
  },

  // ==========================================
  // 5. GENUINE PARTS & GEAR (Low to High: LKR 4,950 -> 28,900)
  // ==========================================
  {
    id: 'tvs-chain-sprocket-kit',
    sku: 'PRT-TVS-CHN',
    name: 'TVS Genuine Drive Chain & Sprocket Kit',
    type: 'Parts',
    brand: 'TVS',
    price: 'LKR 4,950',
    priceNumeric: 4950,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['Apache RTR 160/200', 'Raider 125 / Stryker', 'Metro Plus 110'],
    image: '/src/assets/images/oem_chain_sprocket_kit_1797570485040.jpg',
    imageStyle: 'scene',
    summary:
      'Factory-hardened heavy-duty roller drive chain with matched front and rear steel sprockets for silent, long-lasting power transmission.',
    highlights: [
      'Heat-Treated Hardened Steel Sprockets',
      'Pre-Lubricated Heavy-Duty Chain Links',
      'Direct Bolt-On OEM Fitment',
    ],
    specs: {
      engine: 'OEM 428H Spec Chain',
      transmission: 'Front + Rear Sprocket Set',
      keyFeature: 'Zero-Stretch Hardened Steel',
      warranty: 'Sealed OEM Packaging',
    },
  },
  {
    id: 'tvs-genuine-service-kit',
    sku: 'PRT-TVS-KIT',
    name: 'TVS Genuine Synthetic Service Kit',
    type: 'Parts',
    brand: 'TVS',
    price: 'LKR 6,850',
    priceNumeric: 6850,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['Apache RTR 160/200 Kit', 'Raider 125 Kit', 'Ntorq / Jupiter Kit'],
    image: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg',
    imageStyle: 'scene',
    summary:
      'Complete periodic maintenance bundle including 10W-40 synthetic oil, genuine oil filter, air filter, and brake pads.',
    highlights: [
      '100% Genuine TVS Maintenance Parts',
      '10W-40 Full Synthetic 4T Engine Oil',
      'Islandwide COD Delivery Available',
    ],
    specs: {
      engine: '10W-40 JASO MA2',
      transmission: 'Periodic 3,000 km Kit',
      keyFeature: 'Oil + Air Filter + Brake Pads',
      warranty: 'Sealed OEM Packaging',
    },
  },
  {
    id: 'tafe-genuine-filter-pack',
    sku: 'PRT-TAFE-FLT',
    name: 'TAFE Genuine Filter & Maintenance Pack',
    type: 'Parts',
    brand: 'TAFE',
    price: 'LKR 14,900',
    priceNumeric: 14900,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['TAFE 241 DI Pack', 'TAFE 45 DI Pack', 'TAFE 7250 / 9500 Pack'],
    image: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg',
    imageStyle: 'scene',
    summary:
      'OEM tractor service kit featuring primary and secondary fuel filters, oil filter cartridge, and hydraulic strainer.',
    highlights: [
      'Authentic TAFE Agricultural Parts',
      'Protects Simpson Diesel Fuel Pump',
      'Ready for Pickup or Courier Dispatch',
    ],
    specs: {
      engine: 'Simpson Diesel Compatible',
      transmission: '250-Hour Service Interval',
      keyFeature: 'Dual Fuel + Oil + Hydraulic Kit',
      warranty: 'Genuine OEM Spec',
    },
  },
  {
    id: 'tvs-racing-helmet',
    sku: 'GEAR-TVS-HLM',
    name: 'TVS Racing Full-Face Helmet',
    type: 'Parts',
    brand: 'TVS',
    price: 'LKR 18,500',
    priceNumeric: 18500,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['Medium (58 cm)', 'Large (60 cm)', 'XL (62 cm)'],
    image: '/src/assets/images/tvs_riding_gear_helmet_1797512090441.jpg',
    imageStyle: 'scene',
    summary:
      'Aerodynamic matte black and crimson full-face helmet with anti-scratch clear visor and breathable comfort liner.',
    highlights: [
      'High-Impact ABS Shell',
      'Quick-Release Visor & Chin Strap',
      'Removable Washable Interior',
    ],
    specs: {
      engine: 'SLS / ECE Certified',
      transmission: 'Quick-Release Buckle',
      keyFeature: 'Anti-Scratch Clear Visor',
      warranty: '1 Year Shell & Visor Mechanism',
    },
  },
  {
    id: 'tvs-brake-clutch-bundle',
    sku: 'PRT-TVS-CLB',
    name: 'TVS Genuine Clutch Plate & Brake Shoe Bundle',
    type: 'Parts',
    brand: 'TVS',
    price: 'LKR 22,500',
    priceNumeric: 22500,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['Apache 160/200 Pack', 'Raider / Stryker Pack', 'Ntorq / Jupiter Pack'],
    image: '/src/assets/images/oem_chain_sprocket_kit_1797570485040.jpg',
    imageStyle: 'scene',
    summary:
      'Complete drivetrain restoration set pairing genuine friction clutch plates, pressure springs, front disc pads, and rear brake shoes.',
    highlights: [
      'Factory Friction Clutch Plate Assembly',
      'High-Grip Asbestos-Free Brake Shoes',
      'Restores Smooth Gear Shifting & Stopping Power',
    ],
    specs: {
      engine: 'TVS Factory Spec Friction',
      transmission: 'Clutch + Front & Rear Brakes',
      keyFeature: 'Complete Overhaul Bundle',
      warranty: 'Genuine OEM Spec',
    },
  },
  {
    id: 'sumo-harvester-blade-kit',
    sku: 'PRT-SUMO-BLD',
    name: 'SUMO Harvester Cutter Blade & Maintenance Kit',
    type: 'Parts',
    brand: 'SUMO',
    price: 'LKR 28,900',
    priceNumeric: 28900,
    availability: 'In Stock',
    isVehicle: false,
    variants: ['SUMO Batta / 4LZ-4.0E', 'SUMO 100+ / 4LZ-6.0P'],
    image: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg',
    imageStyle: 'scene',
    summary:
      'Seasonal paddy-harvesting maintenance pack with serrated cutter bar blades, guard fingers, hydraulic filter, and heavy V-belts.',
    highlights: [
      'Hardened Serrated Cutter Bar Blades',
      'Heavy-Duty Thresher Belts & Guards',
      'Same-Day Dispatch for Maha / Yala Season',
    ],
    specs: {
      engine: 'Browns World SUMO OEM',
      transmission: 'Cutter Bar + Belts + Filter',
      keyFeature: 'Seasonal Zero-Downtime Kit',
      warranty: 'Genuine Factory Spec',
    },
  },
];

export const CATEGORY_HIGHLIGHTS: CategoryHighlight[] = [
  {
    id: 'cat-apache',
    title: 'APACHE RTR SERIES',
    description: '160 4V USD & 200 4V.',
    category: 'Bike',
    searchHint: 'Apache',
    image: '/assets/aistudio/1797512524422_a0e61dd0.jpg',
    imageStyle: 'cutout',
  },
  {
    id: 'cat-raider',
    title: 'TVS RAIDER 125',
    description: '125 cc urban performer.',
    category: 'Bike',
    searchHint: 'Raider',
    image: '/assets/aistudio/1797512577634_0b292004.jpg',
    imageStyle: 'cutout',
  },
  {
    id: 'cat-scooters',
    title: 'NTORQ & JUPITER',
    description: 'Sport & family scooters.',
    category: 'Scooter',
    image: '/src/assets/images/real/ntorq_xp_red.jpg',
    imageStyle: 'cutout',
  },
  {
    id: 'cat-tafe',
    title: 'TAFE TRACTORS',
    description: '45 DI, 8515 DI & 9515 DI.',
    category: 'Tractor',
    image: '/src/assets/images/machinery/tafe_9515_di.jpg',
    imageStyle: 'scene',
  },
  {
    id: 'cat-sumo',
    title: 'SUMO & YANMAR HARVESTERS',
    description: 'YH150, 4LZ series, AW82GV & YH850GUW.',
    category: 'Harvester',
    image: '/src/assets/images/machinery/yanmar_yh850guw.jpg',
    imageStyle: 'cutout',
  },
  {
    id: 'cat-equipment',
    title: 'AGRICULTURAL EQUIPMENT',
    description: '2 Disc Plough & Fieldking Rotavator.',
    category: 'Equipment',
    image: '/src/assets/images/machinery/fieldking_rotavator.jpg',
    imageStyle: 'scene',
  },
  {
    id: 'cat-parts',
    title: 'GENUINE PARTS & GEAR',
    description: 'Oils, filters & helmets.',
    category: 'Parts',
    image: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg',
    imageStyle: 'scene',
  },
];

export const SHOWROOM_SERVICES: ShowroomService[] = [
  {
    index: '01.',
    title: 'Direct WhatsApp Inquiry & Orders',
    description:
      'Tap More Details on any motorcycle, tractor, or genuine part to connect directly on WhatsApp with full specifications and pricing.',
  },
  {
    index: '02.',
    title: 'Leasing & RMV Registration',
    description:
      'Fast documentation support with leading Sri Lankan finance companies, plus complete RMV number plate registration.',
  },
  {
    index: '03.',
    title: '100% Genuine OEM Parts',
    description:
      'Direct stock of original TVS, TAFE, and SUMO filters, synthetic lubricants, brake pads, and riding safety gear.',
  },
  {
    index: '04.',
    title: 'Authorized Warranty & Service',
    description:
      'Pre-delivery inspections, scheduled service reminders, and responsive local warranty care at our Kantale workshop.',
  },
];

export function buildWhatsAppUrl(waNumber: string, message: string): string {
  const digits = waNumber.replace(/\D/g, '') || '94774242415';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function extractTopSpeed(vehicle: Vehicle): string | null {
  for (const h of vehicle.highlights || []) {
    const match = h.match(/(?:top\s*speed|max\s*speed)\s*[:\-–]?\s*(~?\s*\d+(?:\s*[–\-]\s*\d+)?\s*km\/h)/i);
    if (match && match[1]) {
      return match[1].replace(/\s+/g, ' ').trim();
    }
  }
  const combined = `${vehicle.specs?.keyFeature || ''} ${vehicle.summary || ''}`;
  const keyMatch = combined.match(/(?:top\s*speed|max\s*speed)\s*[:\-–]?\s*(~?\s*\d+(?:\s*[–\-]\s*\d+)?\s*km\/h)/i);
  if (keyMatch && keyMatch[1]) {
    return keyMatch[1].replace(/\s+/g, ' ').trim();
  }
  const reverseMatch = combined.match(/(~?\s*\d+(?:\s*[–\-]\s*\d+)?\s*km\/h)\s*(?:top\s*speed|max\s*speed)/i);
  if (reverseMatch && reverseMatch[1]) {
    return reverseMatch[1].replace(/\s+/g, ' ').trim();
  }
  return null;
}

export interface VehicleSpecLabels {
  engine: string;
  transmission: string;
  keyFeature: string;
  warranty: string;
}

export function getVehicleSpecLabels(
  type: string,
  language: Language = 'en',
  transmissionValue = '',
  engineValue = '',
): VehicleSpecLabels {
  const isSi = language === 'si';
  if (type === 'Equipment') {
    const isSelfPowered = /petrol|diesel|kw|engine|stroke/i.test(engineValue);
    if (isSelfPowered) {
      return {
        engine: isSi ? 'එන්ජිම' : 'Engine',
        transmission: isSi ? 'ඩ්‍රයිව් / ක්ලච්' : 'Drive / Clutch',
        keyFeature: isSi ? 'ප්‍රධාන විස්තර' : 'Key Spec',
        warranty: isSi ? 'වගකීම' : 'Warranty',
      };
    }
    const isHitch = /hitch/i.test(transmissionValue);
    return {
      engine: isSi ? 'අවශ්‍ය ට්‍රැක්ටරය' : 'Required Tractor',
      transmission: isHitch
        ? isSi
          ? 'සවිකිරීම'
          : 'Mounting'
        : isSi
          ? 'සවිකිරීම / ඩ්‍රයිව්'
          : 'Mounting / Drive',
      keyFeature: isSi ? 'ප්‍රධාන විස්තර' : 'Key Spec',
      warranty: isSi ? 'වගකීම' : 'Warranty',
    };
  }
  if (type === 'Parts') {
    return {
      engine: isSi ? 'ගැළපෙන මාදිලිය' : 'Compatibility',
      transmission: isSi ? 'සේවා කාලය' : 'Service Interval',
      keyFeature: isSi ? 'විශේෂාංගය' : 'Key Feature',
      warranty: isSi ? 'වගකීම' : 'Warranty',
    };
  }
  if (type === 'ElectricScooter') {
    return {
      engine: isSi ? 'මෝටරය / බැටරිය' : 'Motor / Battery',
      transmission: isSi ? 'ධාවනය / පරාසය' : 'Drive / Range',
      keyFeature: isSi ? 'විශේෂාංගය' : 'Key Feature',
      warranty: isSi ? 'වගකීම' : 'Warranty',
    };
  }
  return {
    engine: isSi ? 'එන්ජිම' : 'Engine',
    transmission: isSi ? 'ගියර් පද්ධතිය' : 'Transmission',
    keyFeature: isSi ? 'විශේෂාංගය' : 'Key Feature',
    warranty: isSi ? 'වගකීම' : 'Warranty',
  };
}

export function formatPrimarySpecValue(type: string, rawValue: string): string {
  if (type === 'Equipment') {
    return rawValue.replace(/^required\s*tractor\s*[:\-–]?\s*/i, '').trim() || rawValue;
  }
  return rawValue;
}

export function buildVehicleWhatsAppMessage(
  vehicle: Vehicle,
  variant: string,
  language: Language = 'en',
): string {
  const chosenVariant = variant || vehicle.variants[0] || 'Standard';
  const priceText = formatVehiclePrice(vehicle.priceNumeric, language);
  const topSpeed = extractTopSpeed(vehicle);
  const specLabels = getVehicleSpecLabels(
    vehicle.type,
    language,
    vehicle.specs.transmission,
    vehicle.specs.engine,
  );
  const primarySpecValue = formatPrimarySpecValue(vehicle.type, vehicle.specs.engine);

  if (language === 'si') {
    const lines = [
      'ආයුබෝවන් THARANGA MOTORS! මට පහත මාදිලිය පිළිබඳ වැඩි විස්තර දැනගන්න අවශ්‍යයි:',
      '',
      `මාදිලිය: ${vehicle.name}`,
      `වර්ගය / Brand: ${vehicle.brand}`,
      `SKU: ${vehicle.sku}`,
      `තෝරාගත් වර්ණය / Option: ${chosenVariant}`,
      `මිල: ${priceText}`,
      `තොග තත්ත්වය: ${vehicle.availability}`,
      ...(topSpeed ? [`උපරිම වේගය (Top Speed): ${topSpeed}`] : []),
      `${specLabels.engine}: ${primarySpecValue}`,
      `${specLabels.transmission}: ${vehicle.specs.transmission}`,
      `${specLabels.keyFeature}: ${vehicle.specs.keyFeature}`,
      `${specLabels.warranty}: ${vehicle.specs.warranty}`,
      '',
      'කරුණාකර දැනට පවතින තොග, මිල ගණන් සහ ලීසිං පහසුකම් පිළිබඳ විස්තර එවන්න.',
    ];
    return lines.join('\n');
  }

  const lines = [
    'Hello THARANGA MOTORS! I would like more details about this item:',
    '',
    `Model: ${vehicle.name}`,
    `Brand: ${vehicle.brand}`,
    `SKU: ${vehicle.sku}`,
    `Selected Option / Color: ${chosenVariant}`,
    `Price: ${priceText}`,
    `Availability: ${vehicle.availability}`,
    ...(topSpeed ? [`Top Speed: ${topSpeed}`] : []),
    `${specLabels.engine}: ${primarySpecValue}`,
    `${specLabels.transmission}: ${vehicle.specs.transmission}`,
    `${specLabels.keyFeature}: ${vehicle.specs.keyFeature}`,
    `${specLabels.warranty}: ${vehicle.specs.warranty}`,
    '',
    'Please share full details, current availability, and leasing options.',
  ];
  return lines.join('\n');
}

export const TVS_LANKA_NEW_MODEL_IDS = [
  'tvs-sport-110-es',
  'tvs-sport-110-es-grey-red',
  'tvs-raider-125',
  'tvs-raider-125-forza-blue',
  'tvs-apache-rtr-160-4v',
  'tvs-apache-rtr-160-4v-matte-black',
  'tvs-apache-rtr-160-4v-racing-red',
  'tvs-apache-rtr-200-4v',
  'tvs-apache-rtr-200-4v-matte-black',
  'tvs-ronin-225',
  'tvs-ronin-225-nimbus-gray',
  'tvs-apache-rtr-310',
  'tvs-apache-rtr-310-black-yellow',
  'tvs-apache-rtr-310-racing-red',
  'tvs-apache-rtr-310-sepang-blue',
  'tvs-apache-rr-310',
  'tvs-apache-rr-310-race-replica',
  'tvs-apache-rr-310-racing-red',
  'tvs-ntorq-125-carb',
  'tvs-jupiter-110-igo',
  'tvs-jupiter-110-fi-mat-copper',
  'tvs-ntorq-125',
  'tvs-ntorq-125-fi-nardo-gray',
  'tvs-ntorq-race-xp',
  'tvs-ntorq-race-xp-red',
  'tvs-orbiter-ev',
  'tvs-orbiter-v2-marcop',
  'tvs-orbiter-v2-strblu',
  'tvs-iqube-s-electric',
  'tvs-iqube-s-mercury-grey',
] as const;

export const TVS_LANKA_IMAGE_UPGRADES: Record<
  string,
  { image: string; imageStyle: 'cutout' | 'scene' }
> = {
  // 18 Official TVS Motorcycles (real studio photos)
  'tvs-apache-rr-310': {
    image: '/src/assets/images/real/rr310_bomber_grey.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rr-310-race-replica': {
    image: '/src/assets/images/real/rr310_race_replica.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rr-310-racing-red': {
    image: '/src/assets/images/real/rr310_racing_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-160-4v': {
    image: '/src/assets/images/real/rtr160_4v_marine_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-160-4v-matte-black': {
    image: '/src/assets/images/real/rtr160_4v_matte_black.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-160-4v-racing-red': {
    image: '/src/assets/images/real/rtr160_4v_racing_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-200-4v': {
    image: '/src/assets/images/real/rtr200_4v_granite_gray.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-200-4v-matte-black': {
    image: '/src/assets/images/real/rtr200_4v_matte_black.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-310': {
    image: '/src/assets/images/real/rtr310_black_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-310-black-yellow': {
    image: '/src/assets/images/real/rtr310_black_yellow.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-310-racing-red': {
    image: '/src/assets/images/real/rtr310_racing_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-apache-rtr-310-sepang-blue': {
    image: '/src/assets/images/real/rtr310_sepang_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ronin-225': {
    image: '/src/assets/images/real/ronin_midnight_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ronin-225-nimbus-gray': {
    image: '/src/assets/images/real/ronin_nimbus_gray.jpg',
    imageStyle: 'cutout',
  },
  'tvs-raider-125': {
    image: '/src/assets/images/real/raider_wicked_black.jpg',
    imageStyle: 'cutout',
  },
  'tvs-raider-125-forza-blue': {
    image: '/src/assets/images/real/raider_forza_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-sport-110-es': {
    image: '/src/assets/images/real/sport_black_neon.jpg',
    imageStyle: 'cutout',
  },
  'tvs-sport-110-es-grey-red': {
    image: '/src/assets/images/real/sport_grey_red.jpg',
    imageStyle: 'cutout',
  },
  // 7 Official TVS Scooters (real studio photos)
  'tvs-ntorq-125-carb': {
    image: '/src/assets/images/real/ntorq_carb_racing_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ntorq-125': {
    image: '/src/assets/images/real/ntorq_fi_harlequin_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ntorq-125-fi-nardo-gray': {
    image: '/src/assets/images/real/ntorq_fi_nardo_gray.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ntorq-race-xp': {
    image: '/src/assets/images/real/ntorq_xp_black.jpg',
    imageStyle: 'cutout',
  },
  'tvs-ntorq-race-xp-red': {
    image: '/src/assets/images/real/ntorq_xp_red.jpg',
    imageStyle: 'cutout',
  },
  'tvs-jupiter-110-igo': {
    image: '/src/assets/images/real/jupiter_dawn_blue_mat.jpg',
    imageStyle: 'cutout',
  },
  'tvs-jupiter-110-fi-mat-copper': {
    image: '/src/assets/images/real/jupiter_mat_copper.jpg',
    imageStyle: 'cutout',
  },
  // 5 Official TVS Electric Scooters (real studio photos)
  'tvs-orbiter-ev': {
    image: '/src/assets/images/real/orbiter_costit.jpg',
    imageStyle: 'cutout',
  },
  'tvs-orbiter-v2-marcop': {
    image: '/src/assets/images/real/orbiter_marcop.jpg',
    imageStyle: 'cutout',
  },
  'tvs-orbiter-v2-strblu': {
    image: '/src/assets/images/real/orbiter_strblu.jpg',
    imageStyle: 'cutout',
  },
  'tvs-iqube-s-electric': {
    image: '/src/assets/images/real/iqube_s_starlight_blue.jpg',
    imageStyle: 'cutout',
  },
  'tvs-iqube-s-mercury-grey': {
    image: '/src/assets/images/real/iqube_s_mercury_grey.jpg',
    imageStyle: 'cutout',
  },
  // Three-Wheelers (untouched)
  'tvs-king-deluxe-200': {
    image: '/src/assets/images/tvs_king_deluxe_white_1797666027454.jpg',
    imageStyle: 'cutout',
  },
  'tvs-king-duramax-plus': {
    image: '/src/assets/images/tvs_king_duramax_white_1797666027879.jpg',
    imageStyle: 'cutout',
  },
  'tvs-king-ev-max': {
    image: '/src/assets/images/tvs_king_ev_max_white_1797666031191.jpg',
    imageStyle: 'cutout',
  },
};

export const TVS_LANKA_LEGACY_IMAGE_URLS = new Set([
  '/src/assets/images/tvs_raider_studio_1797511958907.jpg',
  '/src/assets/images/tvs_apache_studio_1797511955217.jpg',
  '/src/assets/images/tvs_jupiter_125_1797570481941.jpg',
  '/src/assets/images/tvs_scooter_studio_1797511957841.jpg',
  '/src/assets/images/tvs_iqube_compact_ev_1797649930068.jpg',
  '/src/assets/images/tvs_king_deluxe_1797662039862.jpg',
  '/src/assets/images/tvs_king_duramax_1797662040966.jpg',
  '/src/assets/images/tvs_king_ev_max_1797662041773.jpg',
  '/src/assets/images/tvs_sport_110_es_1797665994747.jpg',
  '/assets/aistudio/1797512577634_0b292004.jpg',
  '/assets/aistudio/1797512524422_a0e61dd0.jpg',
  '/src/assets/images/tvs_ronin_225_1797569067859.jpg',
  '/src/assets/images/tvs_apache_rtr200_4v_1797665964437.jpg',
  '/src/assets/images/tvs_apache_rtr310_1797569066413.jpg',
  '/src/assets/images/tvs_apache_rr310_1797569067142.jpg',
  '/src/assets/images/tvs_ntorq_carb_red_1797665997145.jpg',
  '/src/assets/images/tvs_jupiter_110_igo_1797665996851.jpg',
  '/assets/aistudio/1797512528442_4f2ccd03.jpg',
  '/src/assets/images/tvs_ntorq_race_xp_1797665964559.jpg',
  '/src/assets/images/tvs_orbiter_electric_1797665996869.jpg',
  '/src/assets/images/tvs_iqube_electric_1797570480249.jpg',
  '/src/assets/images/tvs_iqube_titanium_ev_1797665996933.jpg',
  '/src/assets/images/tvs_scooty_pep_plus_1797570482063.jpg',
  '/assets/aistudio/1797512582329_393f99a0.jpg',
  '/src/assets/images/tvs_jupiter_125_clean_1797665966191.jpg',
  '/src/assets/images/tvs_ntorq_xt_neon_1797665966179.jpg',
  '/src/assets/images/tvs_iqube_22_white_1797666029216.jpg',
  '/src/assets/images/tvs_iqube_st_copper_1797649930003.jpg',
  '/src/assets/images/tvs_x_crossover_ev_1797649929332.jpg',
]);

export const TVS_LANKA_LEGACY_BIKE_PRICES: Record<string, number[]> = {
  'tvs-sport-110-es': [629000],
  'tvs-raider-125': [795000],
  'tvs-apache-rtr-160-4v': [1095000],
  'tvs-ronin-225': [1245000],
  'tvs-apache-rtr-200-4v': [1395000],
  'tvs-apache-rtr-310': [1750000],
  'tvs-apache-rr-310': [2300000],
  'tvs-ntorq-125': [745000],
  'tvs-ntorq-race-xp': [845000],
  'tvs-iqube-s-electric': [990000],
};

export const TVS_LANKA_LEGACY_GROUPED_NAMES: Record<string, string[]> = {
  'tvs-sport-110-es': ['TVS SPORT 110 ES+'],
  'tvs-raider-125': ['TVS Raider - EFI 125 CC'],
  'tvs-apache-rtr-160-4v': ['TVS APACHE RTR 160 4V DISC - PROJECTOR HEADLIGHT'],
  'tvs-ronin-225': ['TVS RONIN TOP 225CC DISC'],
  'tvs-apache-rtr-200-4v': ['TVS APACHE RTR 200 4V DISC - PROJECTOR HEADLIGHT'],
  'tvs-apache-rtr-310': ['TVS APACHE RTR 310 PLUS - DISC'],
  'tvs-apache-rr-310': ['TVS APACHE RR 310 PLUS - DISC'],
  'tvs-ntorq-125-carb': ['TVS Ntorq 125 Disc (Carb)'],
  'tvs-ntorq-125': ['TVS Ntorq 125 Race Edition'],
  'tvs-ntorq-race-xp': ['TVS Ntorq 125 Race XP'],
  'tvs-jupiter-110-igo': ['TVS Jupiter 110 FI Disc (iGO Assist)'],
  'tvs-orbiter-ev': ['TVS Orbiter (3.1 kWh Electric)'],
  'tvs-iqube-s-electric': ['TVS iQube S (3.4 kWh Smart)'],
};

export function formatTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
