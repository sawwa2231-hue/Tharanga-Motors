export type Language = 'en' | 'si';

export type VehicleCategory = string;

export type FilterCategory = 'All' | string;

export type BrandFilter = 'All' | string;

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type ImageDisplayStyle = 'cutout' | 'scene';

export interface ShowroomCategoryRecord {
  id: string;
  titleEn: string;
  titleSi: string;
  subtitleEn: string;
  subtitleSi: string;
  descriptionEn?: string;
  descriptionSi?: string;
  image: string;
  imageStyle?: ImageDisplayStyle;
  isVehicleCategory: boolean;
  sortOrder: number;
}

export interface VehicleSpecs {
  engine: string;
  transmission: string;
  keyFeature: string;
  warranty: string;
}

export interface VehicleSpecRow {
  label: string;
  value: string;
}

export interface Vehicle {
  id: string;
  sku: string;
  name: string;
  type: VehicleCategory;
  brand: string;
  price: string;
  priceNumeric: number;
  availability: 'In Stock' | 'Pre-Order';
  isVehicle: boolean;
  variants: string[];
  image: string;
  imageStyle?: ImageDisplayStyle;
  summary: string;
  highlights: string[];
  specs: VehicleSpecs;
  fullSpecs?: VehicleSpecRow[];
  specSheetImage?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  type: VehicleCategory;
  brand: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  image: string;
  imageStyle?: ImageDisplayStyle;
  isVehicle: boolean;
}

export interface CategoryHighlight {
  id: string;
  title: string;
  description: string;
  category: VehicleCategory;
  searchHint?: string;
  image: string;
  imageStyle?: ImageDisplayStyle;
}

export interface ContactConfig {
  p1: string;
  p2: string;
  wa: string;
}

export interface ShowroomService {
  index: string;
  title: string;
  description: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface FirestoreOrderRecord {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  phone: string;
  address: string;
  town: string;
  fulfillment: 'pickup' | 'delivery';
  paymentMethod: 'Cash on Delivery' | 'Bank Transfer' | 'Vehicle Leasing Plan';
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAtLabel?: string;
}

export interface ServiceBookingRecord {
  id: string;
  bookingRef: string;
  customerUid: string;
  customerName: string;
  phone: string;
  vehicleCategory: string;
  vehicleModel: string;
  plateOrChassis?: string;
  serviceType: string;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  status: OrderStatus;
  createdAtLabel?: string;
}

export type VehicleBookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Advance Paid'
  | 'Completed'
  | 'Cancelled';

export type VehicleBookingPaymentType =
  | 'Cash'
  | 'Leasing Plan'
  | 'Pre-Order Reservation';

export interface VehicleBookingRecord {
  id: string;
  bookingRef: string;
  customerUid: string;
  vehicleId: string;
  vehicleName: string;
  vehicleSku: string;
  variant: string;
  priceNumeric: number;
  availability: 'In Stock' | 'Pre-Order';
  customerName: string;
  phone: string;
  town: string;
  paymentType: VehicleBookingPaymentType;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  status: VehicleBookingStatus;
  createdAtLabel?: string;
}

export type EnquiryStatus = 'Pending' | 'Contacted' | 'Completed';

export interface QuoteEnquiryRecord {
  id: string;
  refCode: string;
  customerUid: string;
  customerName: string;
  phone: string;
  area: string;
  selectedModel: string;
  enquiryType:
    | 'Cash Quotation'
    | 'Leasing Plan'
    | 'Showroom Visit / Test Ride'
    | 'Genuine Parts & Service';
  notes?: string;
  status: EnquiryStatus;
  createdAtLabel?: string;
}

export interface CustomerReviewRecord {
  id: string;
  authorUid: string;
  reviewerName: string;
  town: string;
  vehicleModel: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAtLabel?: string;
}

export interface HappyCustomerPhoto {
  id: string;
  image: string;
  titleEn: string;
  titleSi: string;
  townEn: string;
  townSi: string;
  model: string;
}

export interface HeroSlideConfig {
  id: string;
  src: string;
  alt: string;
  label: string;
  category: FilterCategory;
}

export interface ServiceFeatureItem {
  index: string;
  titleEn: string;
  titleSi: string;
  descriptionEn: string;
  descriptionSi: string;
}

export interface SiteSettings {
  brand: {
    wordmarkPrimary: string;
    wordmarkAccent: string;
    fullName: string;
    badgeLetter: string;
    addressEn: string;
    addressSi: string;
    weekdaysEn: string;
    weekdaysSi: string;
    sundayEn: string;
    sundaySi: string;
    footerTaglineEn: string;
    footerTaglineSi: string;
    copyrightText: string;
    footerCountryEn: string;
    footerCountrySi: string;
  };
  contact: {
    p1: string;
    p2: string;
    wa: string;
    whatsappGreeting: string;
    email?: string;
  };
  announcement: {
    enabled: boolean;
    textEn: string;
    textSi: string;
    ctaLabelEn: string;
    ctaLabelSi: string;
    targetSection: 'leasing' | 'service' | 'catalog' | 'map';
  };
  visibility: {
    showCategoryStrip: boolean;
    showServicesSection: boolean;
    showMapSection: boolean;
    showReviewsSection: boolean;
    showFloatingDock: boolean;
    showHeroLeasingBtn: boolean;
    showHeroServiceBtn: boolean;
    showSnowfall: boolean;
  };
  hero: {
    kickerEn: string;
    kickerSi: string;
    titleLeadEn: string;
    titleLeadSi: string;
    titleBrandEn: string;
    titleBrandSi: string;
    subtitleEn: string;
    subtitleSi: string;
    exploreBtnEn: string;
    exploreBtnSi: string;
    leasingBtnEn: string;
    leasingBtnSi: string;
    serviceBtnEn: string;
    serviceBtnSi: string;
    slides: HeroSlideConfig[];
    slideIntervalMs: number;
  };
  categoriesSection: {
    kickerEn: string;
    kickerSi: string;
    headingEn: string;
    headingSi: string;
    subheadingEn: string;
    subheadingSi: string;
  };
  servicesSection: {
    featureImage: string;
    kickerEn: string;
    kickerSi: string;
    headingEn: string;
    headingSi: string;
    bodyEn: string;
    bodySi: string;
    ctaEn: string;
    ctaSi: string;
    cards: ServiceFeatureItem[];
  };
  mapSection: {
    kickerEn: string;
    kickerSi: string;
    titleEn: string;
    titleSi: string;
    subtitleEn: string;
    subtitleSi: string;
    mapQuery: string;
  };
  reviewsSection: {
    kickerEn: string;
    kickerSi: string;
    titleEn: string;
    titleSi: string;
    subtitleEn: string;
    subtitleSi: string;
    slideshowBadgeEn: string;
    slideshowBadgeSi: string;
    slideshowKickerEn: string;
    slideshowKickerSi: string;
    slideshowDescEn: string;
    slideshowDescSi: string;
    slideshowIntervalMs: number;
  };
  commerce: {
    freeDeliveryThreshold: number;
    courierFee: number;
    leasingAnnualRatePercent: number;
  };
}

