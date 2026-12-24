import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BellOff,
  Calendar,
  CalendarCheck,
  Car,
  CheckCircle2,
  ClipboardList,
  CloudUpload,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Home,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Pencil,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import {
  BRAND_LOGO_URL,
  SHOWROOM_HOURS,
  STARTER_CATEGORIES,
  STARTER_VEHICLES,
  TVS_LANKA_NEW_MODEL_IDS,
  buildWhatsAppUrl,
  formatLkr,
  formatVehiclePrice,
  getVehicleSpecLabels,
} from '../data/showroomData';
import {
  ADMIN_EMAIL,
  db,
  isAuthorizedAdmin,
  signInWithGooglePopup,
  signOutFirebase,
} from '../firebase';
import {
  addGalleryPhotoToCloud,
  deleteCatalogItemFromCloud,
  deleteCategoryFromCloud,
  deleteGalleryPhotoFromCloud,
  deleteReviewFromCloud,
  deleteVehicleBookingFromCloud,
  fetchAdminEnquiries,
  fetchAdminOrders,
  fetchAdminServiceBookings,
  replaceFullCatalogAndCategoriesInCloud,
  replaceMachineryCatalogInCloud,
  replaceTwoWheelerCatalogInCloud,
  saveCatalogItemToCloud,
  saveCategoryToCloud,
  seedCatalogToCloud,
  seedCategoriesToCloud,
  seedGalleryPhotosToCloud,
  updateEnquiryStatusInCloud,
  updateOrderStatusInCloud,
  updateServiceBookingStatusInCloud,
  updateVehicleBookingStatusInCloud,
} from '../services/firestoreService';
import {
  ContactConfig,
  CustomerReviewRecord,
  EnquiryStatus,
  FirestoreOrderRecord,
  HappyCustomerPhoto,
  ImageDisplayStyle,
  Language,
  OrderStatus,
  QuoteEnquiryRecord,
  ServiceBookingRecord,
  ShowroomCategoryRecord,
  SiteSettings,
  Vehicle,
  VehicleBookingRecord,
  VehicleBookingStatus,
} from '../types/showroom';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import {
  addLocalGalleryPhoto,
  checkVaultStatus,
  deleteLocalGalleryPhoto,
  isJsonResponse,
  isStaticSessionToken,
  loginWithPassword,
  logoutVaultSession,
  setupVaultPassword,
  verifyVaultSession,
} from '../utils/vaultAuth';
import { AdminSiteSettingsPanel } from './AdminSiteSettingsPanel';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

const MACHINERY_STARTER_IDS = [
  'tafe-45-di-drum',
  'tafe-45-di-disc',
  'tafe-7250-di',
  'tafe-8515-magna-4wd',
  'tafe-9515-di',
  'sifang-gn12',
  'vikyno-rv125',
  'yanmar-yh150',
  'sumo-batta-4lz-30',
  'sumo-4lz-40e',
  'sumo-4lz-60p',
  'yanmar-aw82gv',
  'yanmar-yh850guw',
  'disc-plough-a-dptf2',
  'fieldking-rotavator-light',
  'shaktiman-rotavator-srt-165',
  'paddy-power-weeder-3gzc-2',
];

function normalizeLkWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('94')) return digits;
  if (digits.startsWith('0') && digits.length >= 10) return `94${digits.slice(1)}`;
  if (digits.length === 9) return `94${digits}`;
  return digits;
}

function playBookingChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(660, now);
    osc1.frequency.setValueAtTime(880, now + 0.14);
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.48);

    setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 650);
  } catch {
    // Autoplay or audio API blocked — fail silently
  }
}

interface AdminDashboardPageProps {
  vehicles: Vehicle[];
  categories?: ShowroomCategoryRecord[];
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  reviews: CustomerReviewRecord[];
  galleryPhotos?: HappyCustomerPhoto[];
  currentUser: User | null;
  cloudHasCatalog: boolean;
  cloudHasCategories?: boolean;
  cloudHasElectricCategory?: boolean;
  cloudHasThreeWheelCategory?: boolean;
  cloudHasEquipmentCategory?: boolean;
  cloudHasMachineryLineup?: boolean;
  cloudHasStaleMachinery?: boolean;
  cloudHasTwoWheelerLineup?: boolean;
  cloudHasStaleTwoWheelers?: boolean;
  cloudHasGallery?: boolean;
  adminSessionToken: string | null;
  language: Language;
  onRefreshGalleryPhotos?: () => Promise<void> | void;
  onRefreshSiteSettings?: () => Promise<void> | void;
  onAdminAuthenticated: (token: string) => void;
  onLockAdmin: () => void;
  onExitAdmin: () => void;
  onOpenLeasingPage: () => void;
  onOpenServicePage: () => void;
}

type AdminSection =
  | 'dashboard'
  | 'inventory'
  | 'categories'
  | 'vehicleBookings'
  | 'orders'
  | 'bookings'
  | 'enquiries'
  | 'reviews'
  | 'settings';

const PRESET_IMAGES = [
  { label: 'Apache RR 310 Plus (Bomber Grey)', url: '/src/assets/images/real/rr310_bomber_grey.jpg' },
  { label: 'Apache RR 310 Plus (Race Replica)', url: '/src/assets/images/real/rr310_race_replica.jpg' },
  { label: 'Apache RR 310 Plus (Racing Red)', url: '/src/assets/images/real/rr310_racing_red.jpg' },
  { label: 'Apache RTR 310 Plus (Black/Red)', url: '/src/assets/images/real/rtr310_black_red.jpg' },
  { label: 'Apache RTR 310 Plus (Black/Yellow)', url: '/src/assets/images/real/rtr310_black_yellow.jpg' },
  { label: 'Apache RTR 310 Plus (Racing Red)', url: '/src/assets/images/real/rtr310_racing_red.jpg' },
  { label: 'Apache RTR 310 Plus (Sepang Blue)', url: '/src/assets/images/real/rtr310_sepang_blue.jpg' },
  { label: 'Apache RTR 200 4V (Granite Gray)', url: '/src/assets/images/real/rtr200_4v_granite_gray.jpg' },
  { label: 'Apache RTR 200 4V (Matte Black)', url: '/src/assets/images/real/rtr200_4v_matte_black.jpg' },
  { label: 'Apache RTR 160 4V (Marine Blue)', url: '/src/assets/images/real/rtr160_4v_marine_blue.jpg' },
  { label: 'Apache RTR 160 4V (Matte Black)', url: '/src/assets/images/real/rtr160_4v_matte_black.jpg' },
  { label: 'Apache RTR 160 4V (Racing Red)', url: '/src/assets/images/real/rtr160_4v_racing_red.jpg' },
  { label: 'TVS Ronin 225 (Midnight Blue)', url: '/src/assets/images/real/ronin_midnight_blue.jpg' },
  { label: 'TVS Ronin 225 (Nimbus Gray)', url: '/src/assets/images/real/ronin_nimbus_gray.jpg' },
  { label: 'TVS Raider 125 EFI (Wicked Black)', url: '/src/assets/images/real/raider_wicked_black.jpg' },
  { label: 'TVS Raider 125 EFI (Forza Blue)', url: '/src/assets/images/real/raider_forza_blue.jpg' },
  { label: 'TVS Sport 110 ES+ (Black Neon)', url: '/src/assets/images/real/sport_black_neon.jpg' },
  { label: 'TVS Sport 110 ES+ (Grey Red)', url: '/src/assets/images/real/sport_grey_red.jpg' },
  { label: 'TVS Ntorq 125 Carb (Racing Red)', url: '/src/assets/images/real/ntorq_carb_racing_red.jpg' },
  { label: 'TVS Ntorq 125 FI (Harlequin Blue)', url: '/src/assets/images/real/ntorq_fi_harlequin_blue.jpg' },
  { label: 'TVS Ntorq 125 FI (Nardo Gray)', url: '/src/assets/images/real/ntorq_fi_nardo_gray.jpg' },
  { label: 'TVS Ntorq 125 XP (Black)', url: '/src/assets/images/real/ntorq_xp_black.jpg' },
  { label: 'TVS Ntorq 125 XP (Red)', url: '/src/assets/images/real/ntorq_xp_red.jpg' },
  { label: 'TVS Jupiter 110 FI iGO (Dawn Blue)', url: '/src/assets/images/real/jupiter_dawn_blue_mat.jpg' },
  { label: 'TVS Jupiter 110 FI iGO (Mat Copper)', url: '/src/assets/images/real/jupiter_mat_copper.jpg' },
  { label: 'TVS Orbiter V2 (Costit)', url: '/src/assets/images/real/orbiter_costit.jpg' },
  { label: 'TVS Orbiter V2 (Marcop)', url: '/src/assets/images/real/orbiter_marcop.jpg' },
  { label: 'TVS Orbiter V2 (Stratos Blue)', url: '/src/assets/images/real/orbiter_strblu.jpg' },
  { label: 'TVS iQube S (Starlight Blue)', url: '/src/assets/images/real/iqube_s_starlight_blue.jpg' },
  { label: 'TVS iQube S (Mercury Grey)', url: '/src/assets/images/real/iqube_s_mercury_grey.jpg' },
  { label: 'TVS King Deluxe 200cc (White Studio)', url: '/src/assets/images/tvs_king_deluxe_white_1797666027454.jpg' },
  { label: 'TVS King Duramax Plus (White Studio)', url: '/src/assets/images/tvs_king_duramax_white_1797666027879.jpg' },
  { label: 'TVS King EV Max Electric (White Studio)', url: '/src/assets/images/tvs_king_ev_max_white_1797666031191.jpg' },
  { label: 'TAFE 45 DI DRUM Tractor', url: '/src/assets/images/machinery/tafe_45_di_drum.jpg' },
  { label: 'TAFE 45 DI DISC Tractor', url: '/src/assets/images/machinery/tafe_45_di_disc.jpg' },
  { label: 'TAFE 7250 DI Tractor', url: '/src/assets/images/machinery/tafe_7250_di.jpg' },
  { label: 'TAFE 8515 DI Tractor', url: '/src/assets/images/machinery/tafe_8515_di.jpg' },
  { label: 'TAFE 9515 DI Tractor', url: '/src/assets/images/machinery/tafe_9515_di.jpg' },
  { label: 'Browns SIFANG GN12 Two-Wheel Tractor', url: '/src/assets/images/machinery/sifang_gn12.jpg' },
  { label: 'Browns Vikyno RV125 Two-Wheel Tractor', url: '/src/assets/images/machinery/vikyno_rv125.jpg' },
  { label: 'Browns YANMAR YH150 Harvester', url: '/src/assets/images/machinery/yanmar_yh150.jpg' },
  { label: 'Browns WORLD SUMO 4LZ-3.0', url: '/src/assets/images/machinery/sumo_4lz_30.jpg' },
  { label: 'Browns WORLD SUMO 4LZ-4.0E', url: '/src/assets/images/machinery/sumo_4lz_40e.jpg' },
  { label: 'Browns WORLD SUMO 4LZ-6.0P', url: '/src/assets/images/machinery/sumo_4lz_60p.jpg' },
  { label: 'Browns YANMAR AW82GV Harvester', url: '/src/assets/images/machinery/yanmar_aw82gv.jpg' },
  { label: 'Browns YANMAR YH850GUW Harvester', url: '/src/assets/images/machinery/yanmar_yh850guw.jpg' },
  { label: '2 Disc Plough (A-DPTF2)', url: '/src/assets/images/machinery/disc_plough_2.jpg' },
  { label: 'Fieldking Light Series Rotavator', url: '/src/assets/images/machinery/fieldking_rotavator.jpg' },
  { label: 'Shaktiman Rotavator (SRT-1.65)', url: '/src/assets/images/machinery/shaktiman_rotavator.jpg' },
  { label: 'Paddy Power Weeder (3GZC-2)', url: '/src/assets/images/machinery/paddy_power_weeder.jpg' },
  { label: 'OEM Drive Chain & Sprocket Kit', url: '/src/assets/images/oem_chain_sprocket_kit_1797570485040.jpg' },
  { label: 'TVS Genuine Service Kit', url: '/src/assets/images/tvs_genuine_parts_kit_1797512091548.jpg' },
];

const BLUE_SHADES = ['#0052cc', '#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

function getGreetingPrefix(language: Language): string {
  const hour = new Date().getHours();
  if (language === 'si') {
    if (hour < 12) return 'සුබ උදෑසනක්,';
    if (hour < 17) return 'සුබ දහවලක්,';
    return 'සුබ සැන්දෑවක්,';
  }
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

function buildCategorySlug(raw: string): string {
  const slug = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `cat-${Date.now()}`;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  vehicles,
  categories = [],
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  reviews,
  galleryPhotos = [],
  currentUser,
  cloudHasCatalog,
  cloudHasCategories = false,
  cloudHasElectricCategory = false,
  cloudHasThreeWheelCategory = false,
  cloudHasEquipmentCategory = false,
  cloudHasMachineryLineup = false,
  cloudHasStaleMachinery = false,
  cloudHasTwoWheelerLineup = false,
  cloudHasStaleTwoWheelers = false,
  cloudHasGallery = false,
  adminSessionToken,
  language,
  onRefreshGalleryPhotos,
  onRefreshSiteSettings,
  onAdminAuthenticated,
  onLockAdmin,
  onExitAdmin,
  onOpenLeasingPage,
  onOpenServicePage,
}) => {
  const isAdmin = isAuthorizedAdmin(currentUser);
  const activeCategories = categories;
  const needsMachineryCloudSync =
    !cloudHasEquipmentCategory || !cloudHasMachineryLineup || cloudHasStaleMachinery;
  const needsTwoWheelerCloudSync = !cloudHasTwoWheelerLineup || cloudHasStaleTwoWheelers;
  const machineryAutoSyncStartedRef = useRef(false);
  const twoWheelerAutoSyncStartedRef = useRef(false);
  const [confirmFullClean, setConfirmFullClean] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Server-verified Password Lock State
  const [vaultMode, setVaultMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>(
    'loading',
  );
  const [vaultPassword, setVaultPassword] = useState('');
  const [vaultConfirm, setVaultConfirm] = useState('');
  const [showVaultPwd, setShowVaultPwd] = useState(false);
  const [vaultError, setVaultError] = useState('');
  const [vaultBusy, setVaultBusy] = useState(false);

  // Full-spec Inventory form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [vName, setVName] = useState('');
  const [vSku, setVSku] = useState('');
  const [vType, setVType] = useState<string>(activeCategories[0]?.id || 'Bike');
  const [vBrand, setVBrand] = useState<string>('TVS');
  const [vPriceNumeric, setVPriceNumeric] = useState('');
  const [vAvailability, setVAvailability] = useState<'In Stock' | 'Pre-Order'>('In Stock');
  const [vIsVehicle, setVIsVehicle] = useState(true);
  const [vEngine, setVEngine] = useState('');
  const [vTransmission, setVTransmission] = useState('');
  const [vKeyFeature, setVKeyFeature] = useState('');
  const [vWarranty, setVWarranty] = useState('');
  const [vVariantsText, setVVariantsText] = useState('');
  const [vHighlightsText, setVHighlightsText] = useState('');
  const [vSummary, setVSummary] = useState('');
  const [vImage, setVImage] = useState('');
  const [vImageStyle, setVImageStyle] = useState<ImageDisplayStyle>('scene');
  const [uploadingVehiclePhoto, setUploadingVehiclePhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingVehicleId, setDeletingVehicleId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);
  const [savingItem, setSavingItem] = useState(false);

  // Category Manager form state
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [cTitleEn, setCTitleEn] = useState('');
  const [cTitleSi, setCTitleSi] = useState('');
  const [cSubtitleEn, setCSubtitleEn] = useState('');
  const [cSubtitleSi, setCSubtitleSi] = useState('');
  const [cDescriptionEn, setCDescriptionEn] = useState('');
  const [cDescriptionSi, setCDescriptionSi] = useState('');
  const [cImage, setCImage] = useState('');
  const [cImageStyle, setCImageStyle] = useState<ImageDisplayStyle>('scene');
  const [cIsVehicleCategory, setCIsVehicleCategory] = useState(true);
  const [cSortOrder, setCSortOrder] = useState('10');
  const [uploadingCatPhoto, setUploadingCatPhoto] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);

  // Happy Customer Slideshow Photo Manager state (strictly for rotating slideshow)
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [galImage, setGalImage] = useState('');
  const [galTitle, setGalTitle] = useState('');
  const [galTown, setGalTown] = useState('Kantale Showroom');
  const [galModel, setGalModel] = useState(vehicles[0]?.name || 'TVS Genuine Showroom Delivery');
  const [uploadingGalPhoto, setUploadingGalPhoto] = useState(false);
  const [savingGalPhoto, setSavingGalPhoto] = useState(false);
  const [confirmDeleteGalId, setConfirmDeleteGalId] = useState<string | null>(null);
  const [deletingGalId, setDeletingGalId] = useState<string | null>(null);

  // Live Firestore admin collections
  const [orders, setOrders] = useState<FirestoreOrderRecord[]>([]);
  const [bookings, setBookings] = useState<ServiceBookingRecord[]>([]);
  const [vehicleBookings, setVehicleBookings] = useState<VehicleBookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<QuoteEnquiryRecord[]>([]);
  const [loadingAdminLists, setLoadingAdminLists] = useState(false);
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [vehicleBookingFilter, setVehicleBookingFilter] = useState<'All' | VehicleBookingStatus>('All');
  const [vehicleBookingSearch, setVehicleBookingSearch] = useState('');
  const [confirmDeleteVbId, setConfirmDeleteVbId] = useState<string | null>(null);
  const [deletingVbId, setDeletingVbId] = useState<string | null>(null);
  const [liveToastBooking, setLiveToastBooking] = useState<VehicleBookingRecord | null>(null);
  const [soundAlertsEnabled, setSoundAlertsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tm_admin_sound_alerts') !== 'off';
    } catch {
      return true;
    }
  });
  const [browserNotifEnabled, setBrowserNotifEnabled] = useState<boolean>(() => {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted';
    } catch {
      return false;
    }
  });

  const initialVbSnapLoadedRef = useRef(false);
  const seenVbIdsRef = useRef<Set<string>>(new Set());
  const soundAlertsRef = useRef(soundAlertsEnabled);
  const browserNotifRef = useRef(browserNotifEnabled);

  useEffect(() => {
    soundAlertsRef.current = soundAlertsEnabled;
    try {
      localStorage.setItem('tm_admin_sound_alerts', soundAlertsEnabled ? 'on' : 'off');
    } catch {
      // ignore storage errors
    }
  }, [soundAlertsEnabled]);

  useEffect(() => {
    browserNotifRef.current = browserNotifEnabled;
  }, [browserNotifEnabled]);

  // Real-time Firestore listener for incoming Vehicle Bookings
  useEffect(() => {
    if (!isAdmin || !adminSessionToken) {
      initialVbSnapLoadedRef.current = false;
      seenVbIdsRef.current = new Set();
      return;
    }

    const q = query(collection(db, 'vehicleBookings'), orderBy('createdAt', 'desc'), limit(60));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: VehicleBookingRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            bookingRef: String(data.bookingRef || d.id),
            customerUid: String(data.customerUid || 'guest'),
            vehicleId: String(data.vehicleId || ''),
            vehicleName: String(data.vehicleName || 'TVS Vehicle'),
            vehicleSku: String(data.vehicleSku || ''),
            variant: String(data.variant || 'Standard'),
            priceNumeric: Number(data.priceNumeric || 0),
            availability: data.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
            customerName: String(data.customerName || ''),
            phone: String(data.phone || ''),
            town: String(data.town || ''),
            paymentType: data.paymentType || 'Cash',
            preferredDate: String(data.preferredDate || ''),
            timeSlot: String(data.timeSlot || ''),
            notes: data.notes ? String(data.notes) : undefined,
            status: (data.status as VehicleBookingStatus) || 'Pending',
            createdAtLabel: data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleString('en-LK')
              : 'Just now',
          };
        });

        setVehicleBookings(list);

        if (!initialVbSnapLoadedRef.current) {
          seenVbIdsRef.current = new Set(list.map((b) => b.id));
          initialVbSnapLoadedRef.current = true;
          return;
        }

        let newestAdded: VehicleBookingRecord | null = null;
        for (const item of list) {
          if (!seenVbIdsRef.current.has(item.id)) {
            seenVbIdsRef.current.add(item.id);
            if (item.status === 'Pending' && !newestAdded) {
              newestAdded = item;
            }
          }
        }

        if (newestAdded) {
          setLiveToastBooking(newestAdded);
          if (soundAlertsRef.current) {
            playBookingChime();
          }
          if (
            browserNotifRef.current &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            try {
              const notif = new Notification(`New Booking: ${newestAdded.vehicleName}`, {
                body: `${newestAdded.customerName} (${newestAdded.phone}) · Ref: ${newestAdded.bookingRef}`,
              });
              notif.onclick = () => {
                window.focus();
                setActiveSection('vehicleBookings');
                notif.close();
              };
            } catch {
              // ignore notification API errors in embedded iframes
            }
          }
        }
      },
      () => {
        // Ignore transient listener errors when session locks/changes
      },
    );

    return () => {
      unsubscribe();
    };
  }, [isAdmin, adminSessionToken]);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const refreshAdminLists = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminLists(true);
    try {
      const [ordList, srvList, enqList] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminServiceBookings(),
        fetchAdminEnquiries(),
      ]);
      setOrders(ordList);
      setBookings(srvList);
      setEnquiries(enqList);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load live showroom records.' });
    } finally {
      setLoadingAdminLists(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    const loadVaultStatus = async () => {
      const status = await checkVaultStatus();
      if (active) {
        setVaultMode(status.mode);
        setVaultError('');
      }
    };
    void loadVaultStatus();
    return () => {
      active = false;
    };
  }, [adminSessionToken]);

  useEffect(() => {
    if (!adminSessionToken) return;
    let active = true;
    const verifyToken = async () => {
      const valid = await verifyVaultSession(adminSessionToken);
      if (!valid && active) {
        onLockAdmin();
      }
    };
    void verifyToken();
    return () => {
      active = false;
    };
  }, [adminSessionToken, onLockAdmin]);

  useEffect(() => {
    if (adminSessionToken && isAdmin) {
      void refreshAdminLists();
    }
  }, [adminSessionToken, isAdmin, refreshAdminLists]);

  const handleVaultSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVaultError('');
    if (vaultPassword.length < 8) {
      setVaultError(
        language === 'si'
          ? 'මුරපදය අවම වශයෙන් අක්ෂර 8 ක් විය යුතුය.'
          : 'Password must be at least 8 characters long.',
      );
      return;
    }
    if (vaultPassword !== vaultConfirm) {
      setVaultError(
        language === 'si' ? 'මුරපද දෙක ගැලපෙන්නේ නැත.' : 'Passwords do not match.',
      );
      return;
    }

    setVaultBusy(true);
    try {
      const result = await setupVaultPassword(vaultPassword, vaultConfirm);
      if (!result.ok || !result.token) {
        setVaultError(result.error || 'Could not save admin password.');
        return;
      }
      setVaultPassword('');
      setVaultConfirm('');
      setVaultMode('claimed');
      onAdminAuthenticated(result.token);
    } finally {
      setVaultBusy(false);
    }
  };

  const handleVaultLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVaultError('');
    if (!vaultPassword) {
      setVaultError(
        language === 'si'
          ? 'කරුණාකර ඇඩ්මින් මුරපදය ඇතුළත් කරන්න.'
          : 'Please enter the admin password.',
      );
      return;
    }

    setVaultBusy(true);
    try {
      const result = await loginWithPassword(vaultPassword);
      if (!result.ok || !result.token) {
        setVaultError(
          result.error ||
            (language === 'si' ? 'වැරදි මුරපදයකි.' : 'Incorrect admin password.'),
        );
        return;
      }
      setVaultPassword('');
      onAdminAuthenticated(result.token);
    } finally {
      setVaultBusy(false);
    }
  };

  const handleLockAndExit = async () => {
    await logoutVaultSession(adminSessionToken);
    onLockAdmin();
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setFeedback(null);
    setSigningIn(true);
    try {
      const user = await signInWithGooglePopup();
      if (!isAuthorizedAdmin(user)) {
        setAuthError(
          `Signed in as ${user.email}, which is not authorized for Dealership Admin access.`,
        );
      } else {
        setFeedback({
          type: 'success',
          text: `Google Cloud Sync active (${user.email}) — සියලුම වෙනස්කම් දැන් සියලු ෆෝන් වල සජීවීව පෙන්වනු ඇත!`,
        });
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Firebase Auth blocked "${host}" because this domain is not listed under Firebase Console > Authentication > Authorized domains. Add "${host}" there or use the AI Studio preview link.`,
        );
      } else {
        setAuthError('Google sign-in failed or was cancelled.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutFirebase();
    setFeedback(null);
  };

  const clearForm = () => {
    const defaultCat = activeCategories[0];
    setEditingId(null);
    setVName('');
    setVSku('');
    setVType(defaultCat?.id || 'Bike');
    setVBrand('TVS');
    setVPriceNumeric('');
    setVAvailability('In Stock');
    setVIsVehicle(defaultCat ? defaultCat.isVehicleCategory : true);
    setVEngine('');
    setVTransmission('');
    setVKeyFeature('');
    setVWarranty('');
    setVVariantsText('');
    setVHighlightsText('');
    setVSummary('');
    setVImage('');
    setVImageStyle('scene');
  };

  const handleVehicleCategorySelect = (catId: string) => {
    setVType(catId);
    const found = activeCategories.find((c) => c.id === catId);
    if (found) {
      setVIsVehicle(found.isVehicleCategory);
    }
  };

  const handleVehiclePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingVehiclePhoto(true);
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setVImage(dataUrl);
      setFeedback({
        type: 'success',
        text: `Photo "${file.name}" ready to save.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load image file.',
      });
    } finally {
      setUploadingVehiclePhoto(false);
    }
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = vName.trim();
    if (trimmedName.length < 2) {
      setFeedback({ type: 'error', text: 'Please enter a product name (at least 2 characters).' });
      return;
    }
    if (vImage.trim().length > 290000) {
      setFeedback({
        type: 'error',
        text: 'Image size exceeds limit. Please upload a smaller photo or use a URL.',
      });
      return;
    }

    const existing = editingId ? vehicles.find((v) => v.id === editingId) : undefined;
    const cleanedPriceStr = vPriceNumeric.replace(/[^\d]/g, '');
    const numericPrice = cleanedPriceStr === '' ? 0 : Math.max(0, Number(cleanedPriceStr));
    const parsedVariants = vVariantsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedHighlights = vHighlightsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    const nextVehicle: Vehicle = {
      id: editingId || `item-${Date.now()}`,
      sku: vSku.trim() || existing?.sku || `TTM-${String(Date.now()).slice(-4)}`,
      name: trimmedName,
      type: vType.trim() || 'Bike',
      brand: vBrand.trim() || 'TVS',
      priceNumeric: numericPrice,
      price: formatVehiclePrice(numericPrice),
      availability: vAvailability,
      isVehicle: vIsVehicle,
      variants:
        parsedVariants.length > 0 ? parsedVariants : existing?.variants || ['Standard'],
      image: vImage.trim() || existing?.image || PRESET_IMAGES[0].url,
      imageStyle: vImageStyle,
      summary:
        vSummary.trim() || existing?.summary || 'Available from Tharanga Motors, Kantale.',
      highlights: parsedHighlights,
      specs: {
        engine: vEngine.trim() || existing?.specs.engine || 'Standard Spec',
        transmission: vTransmission.trim() || existing?.specs.transmission || 'Standard',
        keyFeature: vKeyFeature.trim() || existing?.specs.keyFeature || 'Authorized Stock',
        warranty: vWarranty.trim() || existing?.specs.warranty || 'Manufacturer Warranty',
      },
      ...(existing?.fullSpecs && existing.fullSpecs.length > 0
        ? { fullSpecs: existing.fullSpecs }
        : {}),
      ...(existing?.specSheetImage ? { specSheetImage: existing.specSheetImage } : {}),
    };

    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න. (Connect Google Cloud Sync first to save products.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSavingItem(true);
    try {
      if (!cloudHasCatalog) {
        const mergedCatalog = editingId
          ? vehicles.map((v) => (v.id === nextVehicle.id ? nextVehicle : v))
          : [...vehicles, nextVehicle];
        await seedCatalogToCloud(mergedCatalog);
      } else {
        if (nextVehicle.type === 'Equipment' && !cloudHasEquipmentCategory) {
          const equipCat = STARTER_CATEGORIES.find((c) => c.id === 'Equipment');
          if (equipCat) {
            await saveCategoryToCloud(equipCat);
          }
        }
        await saveCatalogItemToCloud(nextVehicle);
      }
      clearForm();
      setShowProductForm(false);
      setFeedback({
        type: 'success',
        text: editingId
          ? `Updated "${trimmedName}" live for all customers.`
          : `Added "${trimmedName}" to live cloud catalog.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const lower = msg.toLowerCase();
      const isPerm = lower.includes('permission') || lower.includes('unauthenticated');
      const isTooLarge = lower.includes('exceeds') || lower.includes('too large');
      setFeedback({
        type: 'error',
        text: isPerm
          ? 'අවසර දෝෂයක්: කරුණාකර අනුමත Google Admin ගිණුමෙන් Connect Google Cloud Sync කරන්න.'
          : isTooLarge
            ? 'ඡායාරූපයේ ප්‍රමාණය විශාල වැඩියි. කුඩා ඡායාරූපයක් යොදා නැවත සේව් කරන්න.'
            : 'නිෂ්පාදනය Cloud දත්ත ගබඩාවට සේව් කිරීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingItem(false);
    }
  };

  const startEdit = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    setVName(vehicle.name);
    setVSku(vehicle.sku);
    setVType(vehicle.type);
    setVBrand(vehicle.brand);
    setVPriceNumeric(String(vehicle.priceNumeric));
    setVAvailability(vehicle.availability);
    setVIsVehicle(vehicle.isVehicle);
    setVEngine(vehicle.specs.engine);
    setVTransmission(vehicle.specs.transmission);
    setVKeyFeature(vehicle.specs.keyFeature);
    setVWarranty(vehicle.specs.warranty);
    setVVariantsText(vehicle.variants.join(', '));
    setVHighlightsText(vehicle.highlights.join('\n'));
    setVSummary(vehicle.summary);
    setVImage(vehicle.image);
    setVImageStyle(vehicle.imageStyle === 'cutout' ? 'cutout' : 'scene');
    setShowProductForm(true);
    setActiveSection('inventory');
    setFeedback(null);
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!isAdmin) {
      setConfirmDeleteId(null);
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න. (Connect Google Cloud Sync first to delete products.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (vehicles.length <= 1) {
      setConfirmDeleteId(null);
      setFeedback({
        type: 'error',
        text: 'අවම වශයෙන් එක් නිෂ්පාදනයක්වත් ඉතිරිව තිබිය යුතුය. (At least one catalog item must remain.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setDeletingVehicleId(id);
    try {
      if (!cloudHasCatalog) {
        const remaining = vehicles.filter((v) => v.id !== id);
        await seedCatalogToCloud(remaining);
      } else {
        await deleteCatalogItemFromCloud(id);
      }
      setConfirmDeleteId(null);
      if (editingId === id) {
        clearForm();
        setShowProductForm(false);
      }
      setFeedback({
        type: 'success',
        text: 'නිෂ්පාදනය Cloud දත්ත ගබඩාවෙන් ස්ථිරවම ඉවත් කළා! (Permanently deleted from Firestore.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setConfirmDeleteId(null);
      const msg = err instanceof Error ? err.message : '';
      const isPerm =
        msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('unauthenticated');
      setFeedback({
        type: 'error',
        text: isPerm
          ? 'අවසර දෝෂයක්: කරුණාකර අනුමත Google Admin ගිණුමෙන් Connect Google Cloud Sync කරන්න.'
          : 'නිෂ්පාදනය Cloud දත්ත ගබඩාවෙන් ඉවත් කිරීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDeletingVehicleId(null);
    }
  };

  // Category CRUD handlers
  const clearCategoryForm = () => {
    setEditingCatId(null);
    setCTitleEn('');
    setCTitleSi('');
    setCSubtitleEn('');
    setCSubtitleSi('');
    setCDescriptionEn('');
    setCDescriptionSi('');
    setCImage('');
    setCImageStyle('scene');
    setCIsVehicleCategory(true);
    setCSortOrder(String(activeCategories.length + 1));
  };

  const handleCategoryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCatPhoto(true);
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setCImage(dataUrl);
      setFeedback({
        type: 'success',
        text: `Category photo "${file.name}" ready to save.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load image file.',
      });
    } finally {
      setUploadingCatPhoto(false);
    }
  };

  const startEditCategory = (cat: ShowroomCategoryRecord) => {
    setEditingCatId(cat.id);
    setCTitleEn(cat.titleEn);
    setCTitleSi(cat.titleSi);
    setCSubtitleEn(cat.subtitleEn);
    setCSubtitleSi(cat.subtitleSi);
    setCDescriptionEn(cat.descriptionEn || '');
    setCDescriptionSi(cat.descriptionSi || '');
    setCImage(cat.image);
    setCImageStyle(cat.imageStyle === 'cutout' ? 'cutout' : 'scene');
    setCIsVehicleCategory(cat.isVehicleCategory);
    setCSortOrder(String(cat.sortOrder ?? 10));
    setShowCategoryForm(true);
    setActiveSection('categories');
    setFeedback(null);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = cTitleEn.trim();
    const cleanSi = cTitleSi.trim() || cleanEn;
    if (cleanEn.length < 2) {
      setFeedback({
        type: 'error',
        text: 'Please enter a Category Name in English (at least 2 characters).',
      });
      return;
    }
    if (cImage.trim().length > 290000) {
      setFeedback({
        type: 'error',
        text: 'Category photo exceeds size limit. Please choose a smaller image.',
      });
      return;
    }

    const catId = editingCatId || buildCategorySlug(cleanEn);
    const nextCategory: ShowroomCategoryRecord = {
      id: catId,
      titleEn: cleanEn,
      titleSi: cleanSi.length >= 2 ? cleanSi : cleanEn,
      subtitleEn: cSubtitleEn.trim() || 'Showroom lineup & models',
      subtitleSi: cSubtitleSi.trim() || cSubtitleEn.trim() || 'නවතම මාදිලි පෙළ',
      descriptionEn: cDescriptionEn.trim() || cSubtitleEn.trim() || cleanEn,
      descriptionSi: cDescriptionSi.trim() || cSubtitleSi.trim() || cleanSi,
      image: cImage.trim() || PRESET_IMAGES[0].url,
      imageStyle: cImageStyle,
      isVehicleCategory: cIsVehicleCategory,
      sortOrder: Math.max(0, Math.min(1000, Number(cSortOrder) || activeCategories.length + 1)),
    };

    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න. (Connect Google Cloud Sync first to save categories.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSavingCategory(true);
    try {
      if (!cloudHasCategories) {
        const mergedCategories = editingCatId
          ? activeCategories.map((c) => (c.id === nextCategory.id ? nextCategory : c))
          : [...activeCategories, nextCategory];
        await seedCategoriesToCloud(mergedCategories);
      } else {
        await saveCategoryToCloud(nextCategory);
      }
      clearCategoryForm();
      setShowCategoryForm(false);
      setFeedback({
        type: 'success',
        text: editingCatId
          ? `Updated category "${cleanEn}" across the storefront.`
          : `Created new category "${cleanEn}" live on the storefront.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isPerm = msg.toLowerCase().includes('permission');
      setFeedback({
        type: 'error',
        text: isPerm
          ? 'අවසර දෝෂයක්: කරුණාකර අනුමත Google Admin ගිණුමෙන් Connect Google Cloud Sync කරන්න.'
          : 'Failed to save category to cloud database.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!isAdmin) {
      setConfirmDeleteCatId(null);
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න. (Connect Google Cloud Sync first to delete categories.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeCategories.length <= 1) {
      setConfirmDeleteCatId(null);
      setFeedback({
        type: 'error',
        text: 'අවම වශයෙන් එක් කාණ්ඩයක්වත් ඉතිරිව තිබිය යුතුය. (At least one category must remain.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setDeletingCatId(catId);
    try {
      const remaining = activeCategories.filter((c) => c.id !== catId);
      if (!cloudHasCategories) {
        await seedCategoriesToCloud(remaining);
      } else {
        await deleteCategoryFromCloud(catId);
      }
      try {
        if (remaining.length > 0) {
          localStorage.setItem('tm_categories_cache_v1', JSON.stringify(remaining));
        } else {
          localStorage.removeItem('tm_categories_cache_v1');
        }
      } catch {
        // Ignore storage errors (private mode / quota)
      }
      setConfirmDeleteCatId(null);
      if (editingCatId === catId) clearCategoryForm();
      setFeedback({
        type: 'success',
        text: 'කාණ්ඩය Firestore Cloud database එකෙන් සම්පූර්ණයෙන් ඉවත් කළා! (Permanently deleted from cloud & all devices.)',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isPerm = msg.toLowerCase().includes('permission');
      setFeedback({
        type: 'error',
        text: isPerm
          ? 'අවසර දෝෂයක්: කරුණාකර අනුමත Google Admin ගිණුමෙන් Connect Google Cloud Sync කරන්න.'
          : 'Unable to delete category from cloud database. Please try again.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDeletingCatId(null);
    }
  };

  const handleSyncElectricCategory = async () => {
    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const evStarter = STARTER_CATEGORIES.find((c) => c.id === 'ElectricScooter');
    if (!evStarter) return;
    setSavingCategory(true);
    try {
      await saveCategoryToCloud(evStarter);
      setFeedback({
        type: 'success',
        text: 'TVS Electric Scooters කාණ්ඩය සියලුම ෆෝන් වලට live sync කළා!',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not sync Electric Scooters category.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleSyncThreeWheelCategory = async () => {
    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const threeWheelStarter = STARTER_CATEGORIES.find((c) => c.id === 'ThreeWheel');
    if (!threeWheelStarter) return;
    setSavingCategory(true);
    try {
      await saveCategoryToCloud(threeWheelStarter);
      setFeedback({
        type: 'success',
        text: 'TVS Three-Wheelers (ත්‍රීවීල්) කාණ්ඩය සියලුම ෆෝන් වලට live sync කළා!',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not sync Three-Wheelers category.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleSeedCategories = async () => {
    setSavingCategory(true);
    try {
      await seedCategoriesToCloud(STARTER_CATEGORIES);
      setFeedback({
        type: 'success',
        text: 'Default showroom categories synced to live cloud database.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Could not sync default categories.' });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleGalleryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingGalPhoto(true);
    setFeedback(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setGalImage(dataUrl);
      setFeedback({
        type: 'success',
        text: `Slideshow photo "${file.name}" ready to publish.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load image file.',
      });
    } finally {
      setUploadingGalPhoto(false);
    }
  };

  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSessionToken) {
      setFeedback({ type: 'error', text: 'Admin session expired. Please unlock again.' });
      return;
    }
    if (!galImage.trim()) {
      setFeedback({ type: 'error', text: 'Please upload a photo or paste an image URL.' });
      return;
    }

    setSavingGalPhoto(true);
    setFeedback(null);
    try {
      const caption = galTitle.trim() || 'Happy Showroom Customer Delivery';
      const town = galTown.trim() || 'Kantale Showroom';
      const payload = {
        image: galImage.trim(),
        titleEn: caption,
        titleSi: caption,
        townEn: town,
        townSi: town,
        model: galModel.trim() || 'TVS Genuine Showroom Delivery',
      };

      let savedToCloud = false;
      if (isAdmin) {
        if (!cloudHasGallery && galleryPhotos.length > 0) {
          await seedGalleryPhotosToCloud(galleryPhotos);
        }
        await addGalleryPhotoToCloud(payload);
        savedToCloud = true;
      }

      if (!isStaticSessionToken(adminSessionToken)) {
        try {
          const res = await fetch('/api/gallery-photos', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminSessionToken}`,
            },
            body: JSON.stringify(payload),
          });
          if (isJsonResponse(res) && !res.ok && !savedToCloud) {
            const data = (await res.json()) as { error?: string };
            setFeedback({ type: 'error', text: data.error || 'Could not add slideshow photo.' });
            return;
          }
        } catch {
          // Static host fallback below
        }
      }

      if (!savedToCloud) {
        addLocalGalleryPhoto(payload);
      }

      await onRefreshGalleryPhotos?.();
      setGalImage('');
      setGalTitle('');
      setGalTown('Kantale Showroom');
      setShowGalleryForm(false);
      setFeedback(
        savedToCloud
          ? {
              type: 'success',
              text: 'ඡායාරූපය Cloud වෙත එක් කළා — දැන් සියලුම ෆෝන් වල සජීවීව පෙන්වයි!',
            }
          : {
              type: 'error',
              text: 'මෙම දුරකථනයේ පමණක් පෙන්වයි! අනිත් ෆෝන් වලත් පෙන්වීමට ඉහළින් ඇති "Connect Google Cloud Sync" මගින් Sign In වී ඡායාරූපය එක් කරන්න.',
            },
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Missing or insufficient permissions') || msg.includes('PERMISSION_DENIED')) {
        setFeedback({
          type: 'error',
          text: 'Cloud database නීති (Firestore Rules) තවම deploy වී නොමැති නිසා ඡායාරූපය Cloud වෙත save නොවීය.',
        });
      } else {
        setFeedback({ type: 'error', text: msg || 'Could not save slideshow photo.' });
      }
    } finally {
      setSavingGalPhoto(false);
    }
  };

  const handleDeleteGalleryPhoto = async (id: string) => {
    setDeletingGalId(id);
    try {
      let deletedInCloud = false;
      if (isAdmin) {
        if (!cloudHasGallery && galleryPhotos.length > 0) {
          const remaining = galleryPhotos.filter((entry) => entry.id !== id);
          if (remaining.length > 0) {
            await seedGalleryPhotosToCloud(remaining);
          }
          deleteLocalGalleryPhoto(id);
        } else {
          await deleteGalleryPhotoFromCloud(id);
          deleteLocalGalleryPhoto(id);
        }
        deletedInCloud = true;
      }

      if (!isStaticSessionToken(adminSessionToken)) {
        try {
          await fetch(`/api/gallery-photos/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${adminSessionToken || ''}`,
            },
          });
        } catch {
          // Static fallback below if endpoint absent
        }
      }

      if (!deletedInCloud) {
        deleteLocalGalleryPhoto(id);
      }
      await onRefreshGalleryPhotos?.();
      setConfirmDeleteGalId(null);
      setFeedback(
        deletedInCloud
          ? { type: 'success', text: 'ඡායාරූපය සියලුම ෆෝන් වලින් ඉවත් කළා! (Removed live across all devices.)' }
          : {
              type: 'error',
              text: 'Removed on this phone only. Sign in with Google Cloud Sync to update all phones.',
            },
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to remove slideshow photo.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDeletingGalId(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteReviewFromCloud(id);
      setConfirmDeleteReviewId(null);
      setFeedback({ type: 'success', text: 'Customer review removed.' });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to remove review.' });
    }
  };

  const handleSeedStarter = async () => {
    setSavingItem(true);
    try {
      await seedCatalogToCloud(STARTER_VEHICLES);
      setFeedback({
        type: 'success',
        text: 'All starter vehicles & parts synced to live cloud database.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Could not sync starter catalog.' });
    } finally {
      setSavingItem(false);
    }
  };

  const handleSyncMachineryLineup = useCallback(async () => {
    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSavingItem(true);
    try {
      const { deletedCount, upsertedCount } = await replaceMachineryCatalogInCloud(
        STARTER_CATEGORIES,
        STARTER_VEHICLES,
        MACHINERY_STARTER_IDS,
      );

      try {
        localStorage.setItem('tm_machinery_cloud_replaced_v4', '1');
      } catch {
        // ignore storage errors
      }

      setFeedback({
        type: 'success',
        text: `පරණ ට්‍රැක්ටර් / හාවෙස්ටර් ${deletedCount}ක් Firebase එකෙන් සම්පූර්ණයෙන්ම ඉවත් කර, අලුත් Machinery & Equipment ${upsertedCount}ම (+ Equipment කාණ්ඩය) Save කළා!`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setFeedback({
        type: 'error',
        text: `පරණ Machinery ඉවත් කර අලුත් ඒවා Firebase එකට save කිරීමට නොහැකි විය.${detail}`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingItem(false);
    }
  }, [isAdmin]);

  const handleReplaceFullCatalogInCloud = async () => {
    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSavingItem(true);
    try {
      const result = await replaceFullCatalogAndCategoriesInCloud(
        STARTER_CATEGORIES,
        STARTER_VEHICLES,
      );
      try {
        localStorage.setItem('tm_machinery_cloud_replaced_v4', '1');
        localStorage.setItem('tm_twowheeler_cloud_replaced_v1', '1');
      } catch {
        // ignore storage errors
      }
      setConfirmFullClean(false);
      setFeedback({
        type: 'success',
        text: `Firebase එක පිරිසිදු කළා! පරණ අයිතම ${result.deletedItems}ක් සහ පරණ කාණ්ඩ ${result.deletedCategories}ක් අයින් කර, අලුත් catalog එක (${result.savedItems} අයිතම, කාණ්ඩ 8) ස්ථිරව Save කළා.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setFeedback({
        type: 'error',
        text: `Firebase catalog එක පිරිසිදු කිරීමට නොහැකි විය.${detail}`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingItem(false);
    }
  };

  // One-time automatic replacement (deletes old Tractors/Harvesters & saves new 17 + Equipment) when authorized Admin opens the panel
  useEffect(() => {
    if (!isAdmin || !cloudHasCatalog || !needsMachineryCloudSync) return;
    if (machineryAutoSyncStartedRef.current) return;
    try {
      if (localStorage.getItem('tm_machinery_cloud_replaced_v4') === '1') return;
    } catch {
      // continue if localStorage unavailable
    }
    machineryAutoSyncStartedRef.current = true;
    void handleSyncMachineryLineup();
  }, [isAdmin, cloudHasCatalog, needsMachineryCloudSync, handleSyncMachineryLineup]);

  const handleSyncTwoWheelerLineup = useCallback(async () => {
    if (!isAdmin) {
      setFeedback({
        type: 'error',
        text: 'කරුණාකර මුලින්ම ඉහළ තියෙන "Connect Google Cloud Sync" බටන් එක ඔබා Google ගිණුම සම්බන්ධ කරන්න.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSavingItem(true);
    try {
      const { deletedCount, upsertedCount } = await replaceTwoWheelerCatalogInCloud(
        STARTER_CATEGORIES,
        STARTER_VEHICLES,
        [...TVS_LANKA_NEW_MODEL_IDS],
      );

      try {
        localStorage.setItem('tm_twowheeler_cloud_replaced_v1', '1');
      } catch {
        // ignore storage errors
      }

      setFeedback({
        type: 'success',
        text: `පරණ බයික්/ස්කූටර්/EV ${deletedCount}ක් Firebase එකෙන් සම්පූර්ණයෙන්ම ඉවත් කර, අලුත් TVS Lanka මාදිලි ${upsertedCount}ම (18 Bike + 7 Scooter + 5 EV) නියම මිල සහ විස්තර සමඟ Save කළා!`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setFeedback({
        type: 'error',
        text: `TVS Lanka නව බයික් / ස්කූටර් / EV Firebase එකට save කිරීමට නොහැකි විය.${detail}`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingItem(false);
    }
  }, [isAdmin]);

  // One-time automatic replacement for Bikes, Scooters & EVs (exact 30 official TVS Lanka models)
  useEffect(() => {
    if (!isAdmin || !cloudHasCatalog || !needsTwoWheelerCloudSync) return;
    if (twoWheelerAutoSyncStartedRef.current) return;
    try {
      if (localStorage.getItem('tm_twowheeler_cloud_replaced_v1') === '1') return;
    } catch {
      // continue if localStorage unavailable
    }
    twoWheelerAutoSyncStartedRef.current = true;
    void handleSyncTwoWheelerLineup();
  }, [isAdmin, cloudHasCatalog, needsTwoWheelerCloudSync, handleSyncTwoWheelerLineup]);

  // Real derived analytics
  const searchTerm = globalSearch.trim().toLowerCase();

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    activeCategories.forEach((cat) => {
      map[cat.id] = 0;
    });
    vehicles.forEach((v) => {
      map[v.type] = (map[v.type] || 0) + 1;
    });
    return map;
  }, [vehicles, activeCategories]);

  const dynamicCategoryKeys = useMemo(() => {
    const ids = activeCategories.map((c) => c.id);
    vehicles.forEach((v) => {
      if (!ids.includes(v.type)) ids.push(v.type);
    });
    return ids;
  }, [activeCategories, vehicles]);

  const inStockCount = vehicles.filter((v) => v.availability === 'In Stock').length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const totalOrdersRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
  const pendingVehicleBookings = vehicleBookings.filter((b) => b.status === 'Pending').length;
  const pendingEnquiries = enquiries.filter((q) => q.status === 'Pending').length;

  const filteredVehicleBookings = vehicleBookings.filter((vb) => {
    const matchesStatus =
      vehicleBookingFilter === 'All' || vb.status === vehicleBookingFilter;
    const localTerm = vehicleBookingSearch.trim().toLowerCase() || searchTerm;
    const matchesSearch =
      !localTerm ||
      vb.bookingRef.toLowerCase().includes(localTerm) ||
      vb.customerName.toLowerCase().includes(localTerm) ||
      vb.phone.toLowerCase().includes(localTerm) ||
      vb.town.toLowerCase().includes(localTerm) ||
      vb.vehicleName.toLowerCase().includes(localTerm);
    return matchesStatus && matchesSearch;
  });

  const filteredVehicles = vehicles.filter(
    (v) =>
      !searchTerm ||
      v.name.toLowerCase().includes(searchTerm) ||
      v.sku.toLowerCase().includes(searchTerm) ||
      v.brand.toLowerCase().includes(searchTerm) ||
      v.type.toLowerCase().includes(searchTerm),
  );

  const filteredCategories = activeCategories.filter(
    (c) =>
      !searchTerm ||
      c.titleEn.toLowerCase().includes(searchTerm) ||
      c.titleSi.toLowerCase().includes(searchTerm) ||
      c.id.toLowerCase().includes(searchTerm),
  );

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilter === 'All' || o.status === orderFilter;
    const matchesSearch =
      !searchTerm ||
      o.orderNumber.toLowerCase().includes(searchTerm) ||
      o.customerName.toLowerCase().includes(searchTerm) ||
      o.town.toLowerCase().includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const filteredBookings = bookings.filter(
    (b) =>
      !searchTerm ||
      b.bookingRef.toLowerCase().includes(searchTerm) ||
      b.customerName.toLowerCase().includes(searchTerm) ||
      b.vehicleModel.toLowerCase().includes(searchTerm),
  );

  const filteredEnquiries = enquiries.filter(
    (q) =>
      !searchTerm ||
      q.refCode.toLowerCase().includes(searchTerm) ||
      q.customerName.toLowerCase().includes(searchTerm) ||
      q.selectedModel.toLowerCase().includes(searchTerm),
  );

  const recentActivity = useMemo(() => {
    const entries: {
      id: string;
      title: string;
      subtitle: string;
      timeLabel: string;
      target: AdminSection;
      kind: 'order' | 'booking' | 'enquiry';
    }[] = [];

    orders.slice(0, 3).forEach((o) =>
      entries.push({
        id: `ord-${o.id}`,
        title: `Order #${o.orderNumber} · ${o.status}`,
        subtitle: `${o.customerName} (${o.town}) · ${formatLkr(o.total)}`,
        timeLabel: o.createdAtLabel || 'Recent',
        target: 'orders',
        kind: 'order',
      }),
    );

    bookings.slice(0, 3).forEach((b) =>
      entries.push({
        id: `srv-${b.id}`,
        title: `Service ${b.bookingRef} · ${b.timeSlot}`,
        subtitle: `${b.customerName} · ${b.vehicleModel}`,
        timeLabel: b.preferredDate,
        target: 'bookings',
        kind: 'booking',
      }),
    );

    enquiries.slice(0, 3).forEach((q) =>
      entries.push({
        id: `enq-${q.id}`,
        title: `${q.enquiryType} · ${q.refCode}`,
        subtitle: `${q.customerName} · ${q.selectedModel}`,
        timeLabel: q.createdAtLabel || 'Recent',
        target: 'enquiries',
        kind: 'enquiry',
      }),
    );

    return entries.slice(0, 5);
  }, [orders, bookings, enquiries]);

  // SVG Donut ring geometry
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const totalModels = Math.max(1, vehicles.length);
  let cumulativeFraction = 0;
  const donutSegments = dynamicCategoryKeys.map((catId, idx) => {
    const count = categoryCounts[catId] || 0;
    const fraction = count / totalModels;
    const dashLength = fraction * donutCircumference;
    const offset = -cumulativeFraction * donutCircumference;
    cumulativeFraction += fraction;
    const matchedCat = activeCategories.find((c) => c.id === catId);
    return {
      cat: matchedCat?.titleEn || catId,
      catId,
      count,
      pct: Math.round((count / totalModels) * 100),
      color: BLUE_SHADES[idx % BLUE_SHADES.length],
      dashLength,
      offset,
    };
  });

  const maxCatCount = Math.max(
    1,
    ...dynamicCategoryKeys.map((c) => categoryCounts[c] || 0),
  );

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    alertCount?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Vehicles & Stock', icon: Car, count: vehicles.length },
    { id: 'categories', label: 'Categories', icon: Layers, count: activeCategories.length },
    {
      id: 'vehicleBookings',
      label: 'Vehicle Bookings',
      icon: CalendarCheck,
      count: vehicleBookings.length,
      alertCount: pendingVehicleBookings,
    },
    { id: 'orders', label: 'Customer Orders', icon: ShoppingBag, count: orders.length },
    { id: 'bookings', label: 'Workshop Service', icon: Wrench, count: bookings.length },
    { id: 'enquiries', label: 'Leasing Enquiries', icon: FileText, count: enquiries.length },
    {
      id: 'reviews',
      label: 'Customer Photos & Reviews',
      icon: MessageSquareQuote,
      count: galleryPhotos.length + reviews.length,
    },
    { id: 'settings', label: 'Showroom Settings', icon: Settings },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeSection)?.label || 'Dashboard';

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleNavSelect = (id: AdminSection) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  // Standalone Protected Vault Gate (hides entire admin sidebar, metrics, and controls until unlocked)
  if (!adminSessionToken) {
    return (
      <div className="min-h-screen bg-[#f3f7fc] text-[#0b2545] flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-md w-full mx-auto my-auto bg-white border border-blue-200 rounded-2xl p-7 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-blue-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0052cc] text-white grid place-items-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] text-[#0052cc] uppercase">
                  Private Access Vault
                </p>
                <h1 className="font-sans text-lg font-bold text-[#0b2545]">
                  THARANGA MOTORS
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-bold text-[#33557a] hover:text-[#0052cc] cursor-pointer"
            >
              {language === 'si' ? 'ආපසු' : 'Back'}
            </button>
          </div>

          {vaultMode === 'loading' ? (
            <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-7 h-7 text-[#0052cc] animate-spin" />
              <p className="text-xs font-semibold text-[#47688c]">
                Checking access security...
              </p>
            </div>
          ) : vaultMode === 'unclaimed' ? (
            <form onSubmit={handleVaultSetupSubmit} className="space-y-4">
              <div>
                <h2 className="font-sans text-xl font-bold text-[#0b2545]">
                  {language === 'si'
                    ? 'නව ඇඩ්මින් මුරපදය සකසන්න'
                    : 'Set Your Admin Password'}
                </h2>
                <p className="text-xs text-[#3b5b80] leading-relaxed mt-1.5">
                  {language === 'si'
                    ? 'පළමු වරට ඇඩ්මින් පැනලය අගුළු දැමීම සඳහා ඔබට පමණක් දන්නා රහස් මුරපදයක් (අවම අක්ෂර 8) සාදන්න.'
                    : 'First-run setup: create a secret Admin Password (min. 8 characters) to lock this panel so only you can access it.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b2545] mb-1.5">
                  {language === 'si' ? 'නව මුරපදය' : 'New Admin Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#47688c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showVaultPwd ? 'text' : 'password'}
                    value={vaultPassword}
                    onChange={(e) => setVaultPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 pl-10 pr-10 bg-[#f8fbff] border border-blue-200 rounded-xl text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowVaultPwd((p) => !p)}
                    aria-label={showVaultPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#47688c] hover:text-[#0052cc] cursor-pointer"
                  >
                    {showVaultPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b2545] mb-1.5">
                  {language === 'si' ? 'මුරපදය තහවුරු කරන්න' : 'Confirm Password'}
                </label>
                <input
                  type={showVaultPwd ? 'text' : 'password'}
                  value={vaultConfirm}
                  onChange={(e) => setVaultConfirm(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className="w-full h-11 px-3.5 bg-[#f8fbff] border border-blue-200 rounded-xl text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                />
              </div>

              {vaultError && (
                <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5">
                  {vaultError}
                </p>
              )}

              <button
                type="submit"
                disabled={vaultBusy}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer shadow-sm"
              >
                {vaultBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {language === 'si' ? 'මුරපදය සුරැක විවෘත කරන්න' : 'Save Password & Unlock'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVaultLoginSubmit} className="space-y-4">
              <div>
                <h2 className="font-sans text-xl font-bold text-[#0b2545]">
                  {language === 'si'
                    ? 'ඇඩ්මින් මුරපදය ඇතුළත් කරන්න'
                    : 'Enter Admin Password'}
                </h2>
                <p className="text-xs text-[#3b5b80] leading-relaxed mt-1.5">
                  {language === 'si'
                    ? 'මෙම කොටස ආරක්ෂිතව අගුළු දමා ඇත. ඉදිරියට යාමට ඔබේ මුරපදය ඇතුළත් කරන්න.'
                    : 'This dealership portal is locked. Enter the administrator password to continue.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b2545] mb-1.5">
                  {language === 'si' ? 'මුරපදය' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#47688c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showVaultPwd ? 'text' : 'password'}
                    value={vaultPassword}
                    onChange={(e) => setVaultPassword(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                    placeholder="Enter admin password"
                    className="w-full h-11 pl-10 pr-10 bg-[#f8fbff] border border-blue-200 rounded-xl text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowVaultPwd((p) => !p)}
                    aria-label={showVaultPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#47688c] hover:text-[#0052cc] cursor-pointer"
                  >
                    {showVaultPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {vaultError && (
                <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5">
                  {vaultError}
                </p>
              )}

              <button
                type="submit"
                disabled={vaultBusy}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer shadow-sm"
              >
                {vaultBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {language === 'si' ? 'විවෘත කරන්න' : 'Unlock Admin Panel'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f7fc] text-[#0b2545] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#071f47]/60 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Fixed Dark-Blue Sidebar (Inspired by Reference Layout, White & Blue Palette) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-[#071f47] text-white border-r border-blue-900/70 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Sidebar Brand Lockup */}
          <div className="h-[72px] px-5 border-b border-blue-900/80 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 bg-white rounded-lg p-1 shrink-0 flex items-center justify-center">
                <img
                  src={BRAND_LOGO_URL}
                  alt="THARANGA MOTORS Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="font-display text-base font-black tracking-wide text-white block truncate">
                  THARANGA <span className="text-[#93c5fd]">ADMIN</span>
                </span>
                <span className="text-[11px] text-blue-300 block truncate">
                  Kantale Dealership
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden text-blue-200 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Modules */}
          <div className="px-3.5 py-5">
            <p className="px-3 text-[10px] font-bold tracking-[0.2em] text-blue-300/80 uppercase mb-2.5">
              Showroom Modules
            </p>
            <nav aria-label="Admin Modules" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelect(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0052cc] text-white shadow-md shadow-blue-950/50'
                        : 'text-blue-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {typeof item.alertCount === 'number' && item.alertCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold tabular-nums leading-none">
                          {item.alertCount}
                        </span>
                      )}
                      {typeof item.count === 'number' && (
                        <span
                          className={`text-[11px] tabular-nums font-bold ${
                            active ? 'text-blue-100' : 'text-blue-300'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Links */}
            <div className="mt-7 pt-5 border-t border-blue-900/80">
              <p className="px-3 text-[10px] font-bold tracking-[0.2em] text-blue-300/80 uppercase mb-2.5">
                Quick Links
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onExitAdmin();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-semibold text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Home className="w-3.5 h-3.5 text-blue-300" />
                    <span>{language === 'si' ? 'මුල් පිටුව (Home)' : 'Home (Storefront)'}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLeasingPage}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>Leasing Calculator</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
                </button>
                <button
                  type="button"
                  onClick={onOpenServicePage}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>Book Service Page</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Showroom Signature */}
        <div className="p-5 border-t border-blue-900/80 text-center">
          <p className="font-display text-sm font-bold tracking-wider text-white">
            THARANGA MOTORS
          </p>
          <p className="text-[11px] text-blue-300 mt-0.5 tabular-nums">{contact.p1}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header Bar */}
        <header className="sticky top-0 z-30 h-[68px] sm:h-[72px] bg-white border-b border-blue-100 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 grid place-items-center rounded-lg border border-blue-200 text-[#0b2545] hover:bg-blue-50 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#47688c]">
                <span>Dealership Admin</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#0052cc] truncate">{activeNavLabel}</span>
              </div>
              <h1 className="font-sans text-sm sm:text-lg font-bold text-[#0b2545] truncate">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isAdmin && (
              <div className="hidden xl:block relative w-[220px]">
                <Search className="w-4 h-4 text-[#47688c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search models, orders..."
                  aria-label="Search admin records"
                  className="w-full h-9 pl-9 pr-3 bg-[#f3f7fc] border border-blue-200 rounded-full text-xs text-[#0b2545] placeholder:text-[#6b8ab0] focus:outline-none focus:border-[#0052cc]"
                />
              </div>
            )}

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setSoundAlertsEnabled((prev) => !prev)}
                  title={soundAlertsEnabled ? 'Mute live booking chime' : 'Enable live booking chime'}
                  aria-label={soundAlertsEnabled ? 'Mute live booking chime' : 'Enable live booking chime'}
                  className={`w-9 h-9 grid place-items-center rounded-full border cursor-pointer transition-colors ${
                    soundAlertsEnabled
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-blue-200 text-[#47688c] hover:bg-blue-50'
                  }`}
                >
                  {soundAlertsEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (browserNotifEnabled) {
                      setBrowserNotifEnabled(false);
                      return;
                    }
                    if (typeof Notification === 'undefined') {
                      setFeedback({
                        type: 'error',
                        text: 'Browser notifications are not supported on this device.',
                      });
                      return;
                    }
                    try {
                      const perm = await Notification.requestPermission();
                      if (perm === 'granted') {
                        setBrowserNotifEnabled(true);
                        setFeedback({
                          type: 'success',
                          text: 'Live browser notifications enabled for new vehicle bookings.',
                        });
                      } else {
                        setBrowserNotifEnabled(false);
                        setFeedback({
                          type: 'error',
                          text: 'Notification permission was blocked by the browser.',
                        });
                      }
                    } catch {
                      setBrowserNotifEnabled(false);
                    }
                  }}
                  title={
                    browserNotifEnabled
                      ? 'Disable browser booking notifications'
                      : 'Enable browser booking notifications'
                  }
                  aria-label="Toggle browser booking notifications"
                  className={`relative w-9 h-9 grid place-items-center rounded-full border cursor-pointer transition-colors ${
                    browserNotifEnabled
                      ? 'border-[#0052cc]/40 bg-[#eff6ff] text-[#0052cc]'
                      : 'border-blue-200 text-[#47688c] hover:bg-blue-50'
                  }`}
                >
                  {browserNotifEnabled ? (
                    <Bell className="w-4 h-4" />
                  ) : (
                    <BellOff className="w-4 h-4" />
                  )}
                  {pendingVehicleBookings > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold grid place-items-center tabular-nums">
                      {pendingVehicleBookings}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void refreshAdminLists()}
                  aria-label="Refresh live records"
                  className="w-9 h-9 grid place-items-center rounded-full border border-blue-200 text-[#0052cc] hover:bg-blue-50 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingAdminLists ? 'animate-spin' : ''}`} />
                </button>
              </>
            )}

            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#33557a] hover:text-[#0b2545] border border-blue-200 rounded-full px-3 py-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#0052cc]" />
                <span>Sign Out</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleLockAndExit()}
              aria-label="Lock Vault"
              className="inline-flex items-center justify-center gap-1.5 bg-[#0b2545] hover:bg-[#0052cc] text-white px-2.5 sm:px-4 py-2 text-xs font-bold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Lock Vault</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-3 sm:px-4 py-2 text-xs font-bold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto space-y-6">
          <>
              {!isAdmin ? (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-amber-950 font-bold text-xs sm:text-sm">
                      <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>
                        Live Multi-Phone Cloud Sync Off (Local Device Only)
                      </span>
                    </div>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      වෙනත් ෆෝන් වලත් ඔබ කරන වෙනස්කම් (හිම වැටීම නැවැත්වීම, ෆොටෝ අප්ලෝඩ් කිරීම, මිල ගණන්) සජීවීව පෙන්වීමට Google ගිණුමෙන් Sign In වන්න.
                    </p>
                    {currentUser && (
                      <p className="text-[11px] font-semibold text-amber-800">
                        Signed in as {currentUser.email} (Not an authorized admin email).{' '}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="underline font-bold cursor-pointer"
                        >
                          Switch Google Account
                        </button>
                      </p>
                    )}
                    {authError && (
                      <p className="text-[11px] font-semibold text-red-700 mt-1">{authError}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={signingIn}
                    className="inline-flex items-center justify-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-5 py-2.5 text-xs font-bold rounded-full shrink-0 cursor-pointer shadow-sm"
                  >
                    {signingIn && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Connect Google Cloud Sync
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    Live Multi-Phone Cloud Sync Active ({currentUser?.email})
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">
                    All updates sync immediately across every phone &amp; browser
                  </span>
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs font-semibold shadow-xs border ${
                    feedback.type === 'error'
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : 'bg-white border-blue-200 text-[#0052cc]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {feedback.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Dismiss notice"
                    className="text-[#47688c] hover:text-[#0b2545] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {needsMachineryCloudSync &&
                (activeSection === 'dashboard' ||
                  activeSection === 'inventory' ||
                  activeSection === 'categories') && (
                  <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 shadow-xs">
                    <div className="space-y-0.5">
                      <p className="font-bold text-amber-950">
                        {language === 'si'
                          ? 'Firebase එකේ පරණ ට්‍රැක්ටර් / හාවෙස්ටර් ඉවත් කර අලුත් 17ම Save කරන්න!'
                          : 'Replace old machinery in Firebase with the new 17 items & Equipment category'}
                      </p>
                      <p className="text-[11px] text-amber-800">
                        {language === 'si'
                          ? 'මෙය ඔබන විට පරණ Tractor / Harvester records අයින් වී, අලුත් 17 සහ Agricultural Equipment කාණ්ඩය පමණක් ස්ථිරව Save වේ.'
                          : 'Removes old Tractor/Harvester/Equipment documents from Firestore and saves the exact 17 new items + Equipment category.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingItem}
                      onClick={() => void handleSyncMachineryLineup()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
                    >
                      {savingItem ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      {savingItem
                        ? 'Cleaning & Saving...'
                        : 'Replace Old & Save New (17)'}
                    </button>
                  </div>
                )}

              {needsTwoWheelerCloudSync &&
                (activeSection === 'dashboard' ||
                  activeSection === 'inventory' ||
                  activeSection === 'categories') && (
                  <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 shadow-xs">
                    <div className="space-y-0.5">
                      <p className="font-bold text-amber-950">
                        {language === 'si'
                          ? 'Firebase එකේ පරණ බයික්/ස්කූටර්/EV ඉවත් කර නියම TVS Lanka 30ම (18 Bike + 7 Scooter + 5 EV) Save කරන්න!'
                          : 'Replace old Bikes, Scooters & EVs in Firebase with the exact 30 official TVS Lanka models'}
                      </p>
                      <p className="text-[11px] text-amber-800">
                        {language === 'si'
                          ? 'මෙය ඔබන විට ලැයිස්තුවේ නැති පරණ මාදිලි Firebase එකෙන් ඉවත් වී, නව මිල ගණන් සහ විස්තර 30 ස්ථිරව Save වේ.'
                          : 'Deletes obsolete Bike/Scooter/EV documents from Firestore and saves the exact 18 Motorbikes, 7 Scooters & 5 EVs with official LKR prices.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingItem}
                      onClick={() => void handleSyncTwoWheelerLineup()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
                    >
                      {savingItem ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      {savingItem
                        ? 'Cleaning & Saving...'
                        : 'Replace Old & Save 30 TVS Models'}
                    </button>
                  </div>
                )}

              {/* ======================= SECTION 1: DASHBOARD OVERVIEW ======================= */}
              {activeSection === 'dashboard' && (
                <div className="space-y-5">
                  {/* Live Summary Strip */}
                  <div className="bg-white border border-blue-100 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="bg-[#0052cc] text-white font-bold px-3 py-1 rounded-lg">
                        Showroom Summary
                      </span>
                      <span className="text-[#0b2545] font-medium tabular-nums">
                        {vehicles.length} Active Models &middot; {pendingVehicleBookings} Pending
                        Vehicle Bookings &middot; {pendingOrders} Pending Orders &middot;{' '}
                        {pendingBookings} Service Slots &middot; {pendingEnquiries} Leasing Requests
                      </span>
                    </div>
                    {!cloudHasCatalog && (
                      <button
                        type="button"
                        onClick={handleSeedStarter}
                        disabled={savingItem}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052cc] hover:underline cursor-pointer"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        Sync Starter Catalog to Cloud
                      </button>
                    )}
                  </div>

                  {/* Row 1: Hero Showroom Banner (8 cols) + Greeting Card (4 cols) */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                    <div className="xl:col-span-8 relative rounded-2xl overflow-hidden bg-[#071f47] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[188px] shadow-sm">
                      <img
                        src="/src/assets/images/hero_tvs_showroom_1797511058105.jpg"
                        alt="Tharanga Motors Kantale Showroom"
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-r from-[#061c42]/95 via-[#0a2c63]/85 to-[#0052cc]/65"
                      />
                      <div className="relative z-10">
                        <p className="text-[11px] font-bold tracking-[0.22em] text-[#93c5fd] uppercase">
                          Authorized Dealership Control Center
                        </p>
                        <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white mt-2">
                          THARANGA MOTORS
                        </h2>
                        <p className="text-xs sm:text-sm text-blue-100 mt-1.5 max-w-xl">
                          Kantale Operations Console &mdash; Inventory, Orders, Workshop Service
                          &amp; Leasing Enquiries
                        </p>
                      </div>
                      <div className="relative z-10 mt-5 flex flex-wrap items-center gap-4 text-xs text-blue-100">
                        <span>TVS Bikes &amp; Scooters</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>TAFE Tractors</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>SUMO Harvesters</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>OEM Parts</span>
                      </div>
                    </div>

                    <div className="xl:col-span-4 bg-white border border-blue-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#47688c]">
                        <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#0052cc]" />
                          {todayFormatted}
                        </span>
                        <span className="font-bold text-[#0052cc]">Kantale</span>
                      </div>

                      <div className="my-3">
                        <p className="text-xs text-[#47688c]">{getGreetingPrefix(language)}</p>
                        <h2 className="font-sans text-xl font-bold text-[#0b2545] mt-0.5 truncate">
                          {currentUser?.displayName || 'Tharanga Staff'}
                        </h2>
                        <p className="text-xs text-[#33557a] mt-0.5 truncate">
                          {currentUser?.email || ADMIN_EMAIL}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-blue-100 flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#0b2545] tabular-nums">
                          <PhoneCall className="w-3.5 h-3.5 text-[#0052cc]" />
                          {contact.p1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveSection('settings')}
                          className="text-[#0052cc] font-bold hover:underline cursor-pointer"
                        >
                          Edit Contact
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: 4-Column KPI Stat Cards with Sparklines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* KPI 1: Inventory */}
                    <button
                      type="button"
                      onClick={() => setActiveSection('inventory')}
                      className="text-left bg-white border border-blue-100 hover:border-[#0052cc]/50 rounded-2xl p-5 transition-all shadow-xs cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0052cc] text-white grid place-items-center shrink-0">
                          <Car className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#47688c]">Total Stock Items</p>
                          <p className="font-display text-3xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
                            {vehicles.length}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <svg viewBox="0 0 96 28" className="w-24 h-7 shrink-0" aria-hidden="true">
                          <path
                            d="M2 22 C 14 10, 24 24, 38 14 S 62 4, 76 15 L 94 7"
                            fill="none"
                            stroke="#0052cc"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-right text-[11px] tabular-nums">
                          <span className="font-bold text-[#0052cc] block">
                            {inStockCount} In Stock
                          </span>
                          <span className="text-[#47688c]">
                            {vehicles.length - inStockCount} Pre-Order
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* KPI 2: Orders */}
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="text-left bg-white border border-blue-100 hover:border-[#0052cc]/50 rounded-2xl p-5 transition-all shadow-xs cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#1d4ed8] text-white grid place-items-center shrink-0">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#47688c]">Customer Orders</p>
                          <p className="font-display text-3xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
                            {orders.length}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <svg viewBox="0 0 96 28" className="w-24 h-7 shrink-0" aria-hidden="true">
                          <path
                            d="M2 20 C 18 24, 28 8, 44 16 S 70 18, 94 6"
                            fill="none"
                            stroke="#1d4ed8"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-right text-[11px] tabular-nums">
                          <span className="font-bold text-[#0052cc] block">
                            {pendingOrders} Pending
                          </span>
                          <span className="text-[#47688c] truncate max-w-[120px] block">
                            {formatLkr(totalOrdersRevenue)}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* KPI 3: Service Bookings */}
                    <button
                      type="button"
                      onClick={() => setActiveSection('bookings')}
                      className="text-left bg-white border border-blue-100 hover:border-[#0052cc]/50 rounded-2xl p-5 transition-all shadow-xs cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#2563eb] text-white grid place-items-center shrink-0">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#47688c]">Workshop Bookings</p>
                          <p className="font-display text-3xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
                            {bookings.length}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <svg viewBox="0 0 96 28" className="w-24 h-7 shrink-0" aria-hidden="true">
                          <path
                            d="M2 16 C 16 6, 30 22, 46 12 S 72 20, 94 9"
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-right text-[11px] tabular-nums">
                          <span className="font-bold text-[#0052cc] block">
                            {pendingBookings} Upcoming
                          </span>
                          <span className="text-[#47688c]">Service Bays</span>
                        </div>
                      </div>
                    </button>

                    {/* KPI 4: Enquiries & Reviews */}
                    <button
                      type="button"
                      onClick={() => setActiveSection('enquiries')}
                      className="text-left bg-white border border-blue-100 hover:border-[#0052cc]/50 rounded-2xl p-5 transition-all shadow-xs cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#071f47] text-white grid place-items-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#47688c]">Leasing Enquiries</p>
                          <p className="font-display text-3xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
                            {enquiries.length}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <svg viewBox="0 0 96 28" className="w-24 h-7 shrink-0" aria-hidden="true">
                          <path
                            d="M2 23 C 18 14, 32 19, 48 11 S 74 14, 94 5"
                            fill="none"
                            stroke="#0b2545"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-right text-[11px] tabular-nums">
                          <span className="font-bold text-[#0052cc] block">
                            {pendingEnquiries} To Follow Up
                          </span>
                          <span className="text-[#47688c]">{reviews.length} Reviews</span>
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Row 3: Donut Chart + Category Bar Chart + Recent Activity Feed */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    {/* Donut Overview */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="font-sans text-sm font-bold text-[#0b2545]">
                          Inventory Breakdown
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveSection('inventory')}
                          className="text-xs font-bold text-[#0052cc] hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-5">
                        <div className="relative w-32 h-32 shrink-0">
                          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                            <circle
                              cx="60"
                              cy="60"
                              r={donutRadius}
                              fill="transparent"
                              stroke="#eff6ff"
                              strokeWidth="16"
                            />
                            {donutSegments.map(
                              (seg) =>
                                seg.count > 0 && (
                                  <circle
                                    key={seg.cat}
                                    cx="60"
                                    cy="60"
                                    r={donutRadius}
                                    fill="transparent"
                                    stroke={seg.color}
                                    strokeWidth="16"
                                    strokeDasharray={`${seg.dashLength} ${donutCircumference}`}
                                    strokeDashoffset={seg.offset}
                                  />
                                ),
                            )}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] font-semibold text-[#47688c]">
                              Models
                            </span>
                            <span className="font-display text-2xl font-extrabold text-[#0b2545] tabular-nums leading-none mt-0.5">
                              {vehicles.length}
                            </span>
                          </div>
                        </div>

                        <div className="flex-1 w-full space-y-2 text-xs">
                          {donutSegments.slice(0, 6).map((seg) => (
                            <div
                              key={seg.catId}
                              className="flex items-center justify-between gap-2 tabular-nums"
                            >
                              <span className="flex items-center gap-2 text-[#0b2545] font-medium truncate">
                                <span
                                  aria-hidden="true"
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: seg.color }}
                                />
                                <span className="truncate">{seg.cat}</span>
                              </span>
                              <span className="text-[#47688c] font-semibold shrink-0">
                                {seg.count} ({seg.pct}%)
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Category Distribution Vertical Bar Chart */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="font-sans text-sm font-bold text-[#0b2545]">
                          Catalog by Category
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveSection('categories')}
                          className="text-[11px] text-[#0052cc] font-bold hover:underline cursor-pointer"
                        >
                          Manage Categories
                        </button>
                      </div>

                      <div className="h-44 flex items-end justify-between gap-3 pt-4 px-2 border-b border-blue-100">
                        {donutSegments.slice(0, 6).map((seg) => {
                          const heightPct = Math.max(
                            12,
                            Math.round((seg.count / maxCatCount) * 100),
                          );
                          return (
                            <div
                              key={seg.catId}
                              className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                            >
                              <span className="text-xs font-bold text-[#0b2545] tabular-nums">
                                {seg.count}
                              </span>
                              <div
                                className="w-full max-w-[36px] rounded-t-lg transition-all duration-300"
                                style={{
                                  height: `${heightPct}%`,
                                  background: `linear-gradient(180deg, ${seg.color} 0%, #071f47 100%)`,
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-2 px-2 text-[11px] font-semibold text-[#47688c]">
                        {donutSegments.slice(0, 6).map((seg) => (
                          <span key={seg.catId} className="flex-1 text-center truncate">
                            {seg.catId}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recent Activity Feed */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="font-sans text-sm font-bold text-[#0b2545]">
                          Recent Showroom Activity
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveSection('orders')}
                          className="text-xs font-bold text-[#0052cc] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          View All
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      {recentActivity.length === 0 ? (
                        <div className="py-8 text-center text-xs text-[#47688c]">
                          Customer orders, service slots, and enquiries will appear here in real
                          time.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {recentActivity.map((act) => (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => setActiveSection(act.target)}
                              className="w-full text-left flex items-start justify-between gap-3 p-2.5 rounded-xl hover:bg-[#f3f7fc] transition-colors cursor-pointer"
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-lg bg-[#eff6ff] border border-blue-200 text-[#0052cc] grid place-items-center shrink-0">
                                  {act.kind === 'order' ? (
                                    <ShoppingBag className="w-4 h-4" />
                                  ) : act.kind === 'booking' ? (
                                    <Wrench className="w-4 h-4" />
                                  ) : (
                                    <FileText className="w-4 h-4" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#0b2545] truncate">
                                    {act.title}
                                  </p>
                                  <p className="text-[11px] text-[#47688c] truncate">
                                    {act.subtitle}
                                  </p>
                                </div>
                              </div>
                              <span className="text-[10px] text-[#47688c] tabular-nums shrink-0 mt-0.5">
                                {act.timeLabel}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 4: Upcoming Service Schedule + Quick Actions + Pipeline Insights */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    {/* Upcoming Service Appointments */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="font-sans text-sm font-bold text-[#0b2545]">
                          Upcoming Service Slots
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveSection('bookings')}
                          className="text-xs font-bold text-[#0052cc] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          View All
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      {bookings.length === 0 ? (
                        <div className="py-8 text-center text-xs text-[#47688c]">
                          No service appointments booked yet.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {bookings.slice(0, 3).map((b) => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f8fbff] border border-blue-100"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-lg bg-white border border-blue-200 flex flex-col items-center justify-center shrink-0 tabular-nums">
                                  <span className="text-xs font-extrabold text-[#0052cc] leading-none">
                                    {b.preferredDate.slice(8, 10) || '--'}
                                  </span>
                                  <span className="text-[10px] font-semibold text-[#47688c] mt-0.5">
                                    {b.preferredDate.slice(5, 7) || '--'}
                                  </span>
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#0b2545] truncate">
                                    {b.vehicleModel}
                                  </p>
                                  <p className="text-[11px] text-[#47688c] truncate">
                                    {b.customerName} &middot; {b.timeSlot}
                                  </p>
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-[#0052cc] shrink-0">
                                {b.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Quick Actions 2x3 Tile Grid */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs">
                      <h3 className="font-sans text-sm font-bold text-[#0b2545] mb-4">
                        Quick Actions
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            clearForm();
                            setShowProductForm(true);
                            setActiveSection('inventory');
                          }}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <Plus className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Add Vehicle</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveSection('orders')}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <ShoppingBag className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Check Orders</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            clearCategoryForm();
                            setShowCategoryForm(true);
                            setActiveSection('categories');
                          }}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <Layers className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Add Category</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveSection('bookings')}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <Wrench className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Service Slots</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveSection('enquiries')}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <ClipboardList className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Leasing Desk</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSeedStarter}
                          disabled={savingItem}
                          className="p-3.5 rounded-xl bg-[#f3f7fc] hover:bg-[#0052cc] text-[#0b2545] hover:text-white border border-blue-100 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group"
                        >
                          <CloudUpload className="w-5 h-5 text-[#0052cc] group-hover:text-white" />
                          <span className="text-[11px] font-bold">Sync Catalog</span>
                        </button>
                      </div>
                    </div>

                    {/* Dealership Insights Line Chart */}
                    <div className="xl:col-span-4 bg-white border border-blue-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="font-sans text-sm font-bold text-[#0b2545]">
                          Operations Snapshot
                        </h3>
                        <div className="flex items-center gap-3 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#0052cc]">
                            <span className="w-2 h-2 rounded-full bg-[#0052cc]" />
                            Catalog
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#47688c]">
                            <span className="w-2 h-2 rounded-full bg-[#60a5fa]" />
                            Demand
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3 my-auto">
                        {[
                          {
                            label: 'Active Vehicle Categories',
                            val: activeCategories.filter((c) => c.isVehicleCategory).length,
                            pct: Math.min(100, Math.max(20, activeCategories.length * 14)),
                          },
                          {
                            label: 'Vehicles Ready In Stock',
                            val: vehicles.filter((v) => v.isVehicle && v.availability === 'In Stock')
                              .length,
                            pct: Math.min(
                              100,
                              Math.round(
                                (vehicles.filter((v) => v.isVehicle).length / totalModels) * 100,
                              ),
                            ),
                          },
                          {
                            label: 'Genuine Parts & Gear',
                            val: vehicles.filter((v) => !v.isVehicle).length,
                            pct: Math.min(
                              100,
                              Math.round(
                                (vehicles.filter((v) => !v.isVehicle).length / totalModels) * 100,
                              ),
                            ),
                          },
                          {
                            label: 'Verified Customer Reviews',
                            val: reviews.length,
                            pct: Math.min(100, Math.max(15, reviews.length * 10)),
                          },
                        ].map((row) => (
                          <div key={row.label} className="space-y-1">
                            <div className="flex justify-between text-xs tabular-nums">
                              <span className="text-[#33557a] font-medium">{row.label}</span>
                              <span className="font-bold text-[#0b2545]">{row.val}</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#eff6ff] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0052cc]"
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================= SECTION 2: INVENTORY ======================= */}
              {activeSection === 'inventory' && (
                <div className="space-y-5">
                  <div className="bg-white border border-blue-100 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                    <div>
                      <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                        Showroom Inventory &amp; Pricing ({filteredVehicles.length})
                      </h2>
                      <p className="text-xs text-[#47688c]">
                        Changes saved here update live across the storefront catalog.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!cloudHasCatalog ? (
                        <button
                          type="button"
                          onClick={handleSeedStarter}
                          disabled={savingItem}
                          className="inline-flex items-center gap-1.5 bg-[#f3f7fc] hover:bg-blue-100 border border-blue-200 text-[#0052cc] px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          Sync Starter Catalog
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleSyncMachineryLineup()}
                            disabled={savingItem}
                            className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                          >
                            <CloudUpload className="w-3.5 h-3.5" />
                            Replace Old Machinery (17)
                          </button>
                          {confirmFullClean ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={savingItem}
                                onClick={() => void handleReplaceFullCatalogInCloud()}
                                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-3.5 py-2 text-xs font-bold rounded-full cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Confirm Clean All Old
                              </button>
                              <button
                                type="button"
                                disabled={savingItem}
                                onClick={() => setConfirmFullClean(false)}
                                className="px-3 py-2 text-xs font-bold rounded-full bg-slate-100 hover:bg-slate-200 text-[#0b2545] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmFullClean(true)}
                              disabled={savingItem}
                              className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Clean Old Firebase Items
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleSyncTwoWheelerLineup()}
                            disabled={savingItem}
                            className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 border border-[#0052cc]/40 text-[#0052cc] px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                          >
                            <CloudUpload className="w-3.5 h-3.5" />
                            Replace Old &amp; Save 30 TVS Models
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (showProductForm && !editingId) {
                            setShowProductForm(false);
                          } else {
                            clearForm();
                            setShowProductForm(true);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {showProductForm && !editingId ? 'Hide Form' : 'Add New Product'}
                      </button>
                    </div>
                  </div>

                  {showProductForm && (
                    <form
                      onSubmit={handleSaveVehicle}
                      className="bg-white border border-blue-200 rounded-2xl p-6 space-y-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-blue-100 pb-3">
                        <div>
                          <h3 className="font-sans text-base font-bold text-[#0b2545]">
                            {editingId ? 'Edit Vehicle / Product Listing' : 'Add New Vehicle / Product'}
                          </h3>
                          <p className="text-[11px] text-[#47688c]">
                            Add photos from your computer or phone, complete technical specs, variants, and descriptions.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            clearForm();
                            setShowProductForm(false);
                          }}
                          className="text-xs font-bold text-[#47688c] hover:text-[#0b2545] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {/* Photo Upload & Live Preview Panel */}
                      <div className="bg-[#f3f7fc] border border-blue-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-4 aspect-[4/3] bg-white border border-blue-200 rounded-xl overflow-hidden flex items-center justify-center relative">
                          {vImage ? (
                            <>
                              <VehicleImage
                                src={vImage}
                                alt={vName || 'Vehicle preview'}
                                category={vType}
                                className="w-full h-full"
                                imgClassName={`w-full h-full ${
                                  vImageStyle === 'cutout'
                                    ? 'object-contain p-2'
                                    : 'object-cover'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setVImage('')}
                                aria-label="Remove selected photo"
                                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#071f47]/80 text-white grid place-items-center hover:bg-[#0052cc] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <div className="text-center p-4 text-[#47688c]">
                              <ImageIcon className="w-8 h-8 mx-auto text-[#0052cc]/60 mb-1.5" />
                              <span className="text-[11px] font-semibold block">
                                Photo Preview
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 py-2 text-xs font-bold rounded-full cursor-pointer shadow-xs">
                              {uploadingVehiclePhoto ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {uploadingVehiclePhoto
                                  ? 'Optimizing Photo...'
                                  : 'Upload Photo from Device'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleVehiclePhotoUpload}
                                className="sr-only"
                              />
                            </label>

                            <select
                              value={vImageStyle}
                              onChange={(e) =>
                                setVImageStyle(e.target.value as ImageDisplayStyle)
                              }
                              aria-label="Photo display style"
                              className="h-9 px-3 border border-blue-200 rounded-full text-xs font-semibold bg-white text-[#0b2545]"
                            >
                              <option value="scene">Display: Full Scene Photo</option>
                              <option value="cutout">Display: Clean White Cutout</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={vImage.startsWith('data:') ? '' : vImage}
                              onChange={(e) => setVImage(e.target.value)}
                              placeholder={
                                vImage.startsWith('data:')
                                  ? 'Uploaded photo attached (or paste URL to replace)'
                                  : 'Or paste image URL (https://... or /assets/...)'
                              }
                              className="h-10 px-3 border border-blue-200 bg-white rounded-lg text-xs text-[#0b2545]"
                            />
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) setVImage(e.target.value);
                              }}
                              aria-label="Pick showroom image preset"
                              className="h-10 px-3 border border-blue-200 rounded-lg text-xs bg-white text-[#0b2545]"
                            >
                              <option value="">Or pick a showroom stock photo...</option>
                              {PRESET_IMAGES.map((img) => (
                                <option key={img.url} value={img.url}>
                                  {img.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Identity, Category, Brand & Price */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Model / Product Name *
                          </label>
                          <input
                            type="text"
                            value={vName}
                            onChange={(e) => setVName(e.target.value)}
                            placeholder="e.g. TVS Apache RTR 200 4V"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-[#33557a]">
                              Category *
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                clearCategoryForm();
                                setShowCategoryForm(true);
                                setActiveSection('categories');
                              }}
                              className="text-[11px] font-bold text-[#0052cc] hover:underline cursor-pointer"
                            >
                              + New Category
                            </button>
                          </div>
                          <select
                            value={vType}
                            onChange={(e) => handleVehicleCategorySelect(e.target.value)}
                            aria-label="Product category"
                            className="w-full h-10 px-3 border border-blue-200 rounded-lg text-sm bg-white"
                          >
                            {activeCategories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.titleEn} ({cat.titleSi})
                              </option>
                            ))}
                            {!activeCategories.some((c) => c.id === vType) && vType && (
                              <option value={vType}>{vType}</option>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Price (LKR) *
                          </label>
                          <input
                            type="text"
                            value={vPriceNumeric}
                            onChange={(e) => setVPriceNumeric(e.target.value)}
                            placeholder="e.g. 1095000"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm tabular-nums"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-[#33557a]">Brand *</label>
                            <div className="flex items-center gap-1">
                              {['TVS', 'TAFE', 'SUMO'].map((b) => (
                                <button
                                  key={b}
                                  type="button"
                                  onClick={() => setVBrand(b)}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                    vBrand === b
                                      ? 'bg-[#0052cc] text-white'
                                      : 'bg-blue-50 text-[#33557a] hover:bg-blue-100'
                                  }`}
                                >
                                  {b}
                                </button>
                              ))}
                            </div>
                          </div>
                          <input
                            type="text"
                            value={vBrand}
                            onChange={(e) => setVBrand(e.target.value)}
                            placeholder="Brand (TVS, TAFE, SUMO, etc.)"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            SKU / Stock Code
                          </label>
                          <input
                            type="text"
                            value={vSku}
                            onChange={(e) => setVSku(e.target.value)}
                            placeholder="e.g. TVS-RTR200 (auto if empty)"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm tabular-nums"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Availability Status
                          </label>
                          <select
                            value={vAvailability}
                            onChange={(e) =>
                              setVAvailability(e.target.value as 'In Stock' | 'Pre-Order')
                            }
                            aria-label="Stock status"
                            className="w-full h-10 px-3 border border-blue-200 rounded-lg text-sm bg-white"
                          >
                            <option value="In Stock">In Stock</option>
                            <option value="Pre-Order">Pre-Order</option>
                          </select>
                        </div>
                      </div>

                      {/* 4 Technical Specs */}
                      <div className="pt-2 border-t border-blue-100">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052cc] mb-2.5">
                          Technical Specifications
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          {(() => {
                            const formSpecLabels = getVehicleSpecLabels(
                              vType,
                              'en',
                              vTransmission,
                              vEngine,
                            );
                            return (
                              <>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#33557a] mb-1">
                                    {formSpecLabels.engine}
                                  </label>
                                  <input
                                    type="text"
                                    value={vEngine}
                                    onChange={(e) => setVEngine(e.target.value)}
                                    placeholder={
                                      vType === 'Equipment'
                                        ? 'e.g. 40–45 HP'
                                        : 'e.g. 159.7 cc · 17.55 PS'
                                    }
                                    className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#33557a] mb-1">
                                    {formSpecLabels.transmission}
                                  </label>
                                  <input
                                    type="text"
                                    value={vTransmission}
                                    onChange={(e) => setVTransmission(e.target.value)}
                                    placeholder={
                                      vType === 'Equipment'
                                        ? 'e.g. 3-Point Tractor Hitch'
                                        : 'e.g. 5-Speed Manual / CVT'
                                    }
                                    className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#33557a] mb-1">
                                    {formSpecLabels.keyFeature}
                                  </label>
                                  <input
                                    type="text"
                                    value={vKeyFeature}
                                    onChange={(e) => setVKeyFeature(e.target.value)}
                                    placeholder={
                                      vType === 'Equipment'
                                        ? 'e.g. 500–550 mm Tilling Width · 300 kg'
                                        : 'e.g. Dual-Channel ABS + LED'
                                    }
                                    className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#33557a] mb-1">
                                    {formSpecLabels.warranty}
                                  </label>
                                  <input
                                    type="text"
                                    value={vWarranty}
                                    onChange={(e) => setVWarranty(e.target.value)}
                                    placeholder="e.g. 5 Years / 50,000 km"
                                    className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                                  />
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Variants, Highlights & Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Colors / Variants (comma separated)
                          </label>
                          <input
                            type="text"
                            value={vVariantsText}
                            onChange={(e) => setVVariantsText(e.target.value)}
                            placeholder="e.g. Racing Red, Matte Blue, Black"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm"
                          />
                        </div>

                        <div className="flex items-end pb-1">
                          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#0b2545] cursor-pointer bg-[#f3f7fc] border border-blue-200 px-3.5 py-2.5 rounded-lg w-full">
                            <input
                              type="checkbox"
                              checked={vIsVehicle}
                              onChange={(e) => setVIsVehicle(e.target.checked)}
                              className="w-4 h-4 accent-[#0052cc]"
                            />
                            <span>
                              Full Vehicle (enables Leasing &amp; Compare tools)
                            </span>
                          </label>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Key Highlights (one per line or comma separated)
                          </label>
                          <textarea
                            rows={3}
                            value={vHighlightsText}
                            onChange={(e) => setVHighlightsText(e.target.value)}
                            placeholder={'SmartXonnect Bluetooth Console\n3 Ride Modes (Sport, Urban, Rain)\nShowroom Leasing Available'}
                            className="w-full p-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs leading-relaxed"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Full Vehicle Description
                          </label>
                          <textarea
                            rows={3}
                            value={vSummary}
                            onChange={(e) => setVSummary(e.target.value)}
                            placeholder="Describe performance, road comfort, agricultural efficiency, and Kantale dealership benefits..."
                            className="w-full p-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs leading-relaxed"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={savingItem || uploadingVehiclePhoto}
                          className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-6 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                        >
                          {savingItem && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          {editingId ? 'Save Changes' : 'Publish Vehicle / Product'}
                        </button>
                        <button
                          type="button"
                          onClick={clearForm}
                          className="bg-blue-50 hover:bg-blue-100 text-[#0b2545] px-4 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Inventory Grid Table */}
                  <div className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#f3f7fc] border-b border-blue-100 text-[11px] font-bold uppercase tracking-wider text-[#47688c]">
                            <th className="py-3 px-4">Product</th>
                            <th className="py-3 px-4">Brand / Category</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-100 text-xs">
                          {filteredVehicles.map((vehicle) => (
                            <tr key={vehicle.id} className="hover:bg-[#f8fbff] transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-10 rounded-lg bg-[#f3f7fc] border border-blue-100 overflow-hidden shrink-0">
                                    <VehicleImage
                                      src={vehicle.image}
                                      alt={vehicle.name}
                                      category={vehicle.type}
                                      className="w-full h-full"
                                      imgClassName="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-bold text-[#0b2545] truncate">
                                      {vehicle.name}
                                    </p>
                                    <p className="text-[11px] text-[#47688c] tabular-nums">
                                      {vehicle.sku}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-[#33557a]">
                                {vehicle.brand} &middot; {vehicle.type}
                              </td>
                              <td
                                className={`py-3 px-4 font-bold tabular-nums ${
                                  vehicle.priceNumeric > 0 ? 'text-[#0b2545]' : 'text-[#0052cc]'
                                }`}
                              >
                                {formatVehiclePrice(vehicle.priceNumeric)}
                              </td>
                              <td className="py-3 px-4 font-semibold text-[#0052cc]">
                                {vehicle.availability}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => startEdit(vehicle)}
                                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0b2545] rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    Edit
                                  </button>
                                  {confirmDeleteId === vehicle.id ? (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={deletingVehicleId === vehicle.id}
                                        onClick={() => handleDeleteVehicle(vehicle.id)}
                                        className="px-2.5 py-1.5 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        {deletingVehicleId === vehicle.id && (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        )}
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        disabled={deletingVehicleId === vehicle.id}
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-[#0b2545] rounded-lg font-bold cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(vehicle.id)}
                                      className="px-2.5 py-1.5 bg-[#0b2545] hover:bg-[#0052cc] text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================= SECTION 2B: CATEGORIES ======================= */}
              {activeSection === 'categories' && (
                <div className="space-y-5">
                  <div className="bg-white border border-blue-100 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                    <div>
                      <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                        Showroom Categories ({filteredCategories.length})
                      </h2>
                      <p className="text-xs text-[#47688c]">
                        Add or edit categories shown in the Navbar, Homepage Departments, and Vehicle Catalog.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!cloudHasCategories && (
                        <button
                          type="button"
                          onClick={handleSeedCategories}
                          disabled={savingCategory}
                          className="inline-flex items-center gap-1.5 bg-[#f3f7fc] hover:bg-blue-100 border border-blue-200 text-[#0052cc] px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          Sync Default Categories
                        </button>
                      )}
                      {cloudHasCategories && !cloudHasElectricCategory && (
                        <button
                          type="button"
                          onClick={() => void handleSyncElectricCategory()}
                          disabled={savingCategory}
                          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 border border-[#0052cc]/40 text-[#0052cc] px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          Restore Electric Scooters
                        </button>
                      )}
                      {cloudHasCategories && !cloudHasThreeWheelCategory && (
                        <button
                          type="button"
                          onClick={() => void handleSyncThreeWheelCategory()}
                          disabled={savingCategory}
                          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 border border-[#0052cc]/40 text-[#0052cc] px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          Restore Three-Wheelers
                        </button>
                      )}
                      {needsMachineryCloudSync && (
                        <button
                          type="button"
                          onClick={() => void handleSyncMachineryLineup()}
                          disabled={savingItem}
                          className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                          Sync Equipment &amp; Machinery (17)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (showCategoryForm && !editingCatId) {
                            setShowCategoryForm(false);
                          } else {
                            clearCategoryForm();
                            setShowCategoryForm(true);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {showCategoryForm && !editingCatId ? 'Hide Form' : 'Add New Category'}
                      </button>
                    </div>
                  </div>

                  {showCategoryForm && (
                    <form
                      onSubmit={handleSaveCategory}
                      className="bg-white border border-blue-200 rounded-2xl p-6 space-y-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-blue-100 pb-3">
                        <div>
                          <h3 className="font-sans text-base font-bold text-[#0b2545]">
                            {editingCatId ? 'Edit Category' : 'Create New Category'}
                          </h3>
                          <p className="text-[11px] text-[#47688c]">
                            New categories appear live across your storefront and vehicle dropdowns.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            clearCategoryForm();
                            setShowCategoryForm(false);
                          }}
                          className="text-xs font-bold text-[#47688c] hover:text-[#0b2545] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {/* Category Photo Upload & Live Preview */}
                      <div className="bg-[#f3f7fc] border border-blue-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-4 aspect-[4/3] bg-white border border-blue-200 rounded-xl overflow-hidden flex items-center justify-center relative">
                          {cImage ? (
                            <>
                              <VehicleImage
                                src={cImage}
                                alt={cTitleEn || 'Category preview'}
                                category={editingCatId || 'Bike'}
                                className="w-full h-full"
                                imgClassName={`w-full h-full ${
                                  cImageStyle === 'cutout'
                                    ? 'object-contain p-2'
                                    : 'object-cover'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setCImage('')}
                                aria-label="Remove category photo"
                                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#071f47]/80 text-white grid place-items-center hover:bg-[#0052cc] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <div className="text-center p-4 text-[#47688c]">
                              <ImageIcon className="w-8 h-8 mx-auto text-[#0052cc]/60 mb-1.5" />
                              <span className="text-[11px] font-semibold block">
                                Category Photo
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 py-2 text-xs font-bold rounded-full cursor-pointer shadow-xs">
                              {uploadingCatPhoto ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {uploadingCatPhoto
                                  ? 'Optimizing Photo...'
                                  : 'Upload Category Photo'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleCategoryPhotoUpload}
                                className="sr-only"
                              />
                            </label>

                            <select
                              value={cImageStyle}
                              onChange={(e) =>
                                setCImageStyle(e.target.value as ImageDisplayStyle)
                              }
                              aria-label="Category image style"
                              className="h-9 px-3 border border-blue-200 rounded-full text-xs font-semibold bg-white text-[#0b2545]"
                            >
                              <option value="scene">Display: Full Scene Photo</option>
                              <option value="cutout">Display: Clean White Cutout</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={cImage.startsWith('data:') ? '' : cImage}
                              onChange={(e) => setCImage(e.target.value)}
                              placeholder={
                                cImage.startsWith('data:')
                                  ? 'Uploaded photo attached (or paste URL)'
                                  : 'Or paste image URL...'
                              }
                              className="h-10 px-3 border border-blue-200 bg-white rounded-lg text-xs text-[#0b2545]"
                            />
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) setCImage(e.target.value);
                              }}
                              aria-label="Pick preset category photo"
                              className="h-10 px-3 border border-blue-200 rounded-lg text-xs bg-white text-[#0b2545]"
                            >
                              <option value="">Or pick a showroom stock photo...</option>
                              {PRESET_IMAGES.map((img) => (
                                <option key={img.url} value={img.url}>
                                  {img.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Category Name (English) *
                          </label>
                          <input
                            type="text"
                            value={cTitleEn}
                            onChange={(e) => setCTitleEn(e.target.value)}
                            placeholder="e.g. Electric Scooters"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Category Name (Sinhala) *
                          </label>
                          <input
                            type="text"
                            value={cTitleSi}
                            onChange={(e) => setCTitleSi(e.target.value)}
                            placeholder="උදා: විදුලි ස්කූටර්"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Short Subtitle (English)
                          </label>
                          <input
                            type="text"
                            value={cSubtitleEn}
                            onChange={(e) => setCSubtitleEn(e.target.value)}
                            placeholder="e.g. iQube EV & Commuters"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Short Subtitle (Sinhala)
                          </label>
                          <input
                            type="text"
                            value={cSubtitleSi}
                            onChange={(e) => setCSubtitleSi(e.target.value)}
                            placeholder="උදා: iQube EV සහ නව මාදිලි"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Category Description (English)
                          </label>
                          <input
                            type="text"
                            value={cDescriptionEn}
                            onChange={(e) => setCDescriptionEn(e.target.value)}
                            placeholder="Shown at the top of the category page"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                            Category Description (Sinhala)
                          </label>
                          <input
                            type="text"
                            value={cDescriptionSi}
                            onChange={(e) => setCDescriptionSi(e.target.value)}
                            placeholder="කාණ්ඩ පිටුවේ ඉහළින් පෙන්වන විස්තරය"
                            className="w-full h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
                        <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#0b2545] cursor-pointer bg-[#f3f7fc] border border-blue-200 px-3.5 py-2.5 rounded-lg">
                          <input
                            type="checkbox"
                            checked={cIsVehicleCategory}
                            onChange={(e) => setCIsVehicleCategory(e.target.checked)}
                            className="w-4 h-4 accent-[#0052cc]"
                          />
                          <span>
                            Vehicle Category (appears in Service Booking &amp; Leasing)
                          </span>
                        </label>

                        <div className="flex items-center gap-3">
                          <label className="text-xs font-bold text-[#33557a] shrink-0">
                            Display Order:
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={999}
                            value={cSortOrder}
                            onChange={(e) => setCSortOrder(e.target.value)}
                            className="w-24 h-10 px-3 border border-blue-200 bg-[#f8fbff] rounded-lg text-sm tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={savingCategory || uploadingCatPhoto}
                          className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-6 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                        >
                          {savingCategory && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          {editingCatId ? 'Update Category' : 'Save Category'}
                        </button>
                        <button
                          type="button"
                          onClick={clearCategoryForm}
                          className="bg-blue-50 hover:bg-blue-100 text-[#0b2545] px-4 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Category Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredCategories.map((cat) => {
                      const itemCount = categoryCounts[cat.id] || 0;
                      const isCutout = cat.imageStyle === 'cutout';
                      return (
                        <div
                          key={cat.id}
                          className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                        >
                          <div>
                            <div
                              className={`aspect-[16/9] border-b border-blue-100 flex items-center justify-center ${
                                isCutout ? 'bg-white p-3' : 'bg-[#eff6ff]'
                              }`}
                            >
                              <VehicleImage
                                src={cat.image}
                                alt={cat.titleEn}
                                category={cat.id}
                                className="w-full h-full"
                                imgClassName={`w-full h-full ${
                                  isCutout ? 'object-contain' : 'object-cover'
                                }`}
                              />
                            </div>
                            <div className="p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                                <span className="text-[#0052cc] uppercase tracking-wider">
                                  {cat.isVehicleCategory ? 'Vehicle Category' : 'Parts / Gear'}
                                </span>
                                <span className="text-[#47688c] tabular-nums">
                                  Order #{cat.sortOrder} &middot; {itemCount} Models
                                </span>
                              </div>
                              <h3 className="font-sans text-base font-bold text-[#0b2545]">
                                {cat.titleEn}
                              </h3>
                              <p className="text-xs font-medium text-[#33557a]">{cat.titleSi}</p>
                              <p className="text-[11px] text-[#47688c] line-clamp-2 pt-1">
                                {cat.subtitleEn}
                              </p>
                            </div>
                          </div>

                          <div className="px-4 py-3 bg-[#f8fbff] border-t border-blue-100 flex items-center justify-between gap-2 text-xs">
                            <span className="text-[11px] text-[#47688c] font-mono truncate">
                              ID: {cat.id}
                            </span>
                            <div className="inline-flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditCategory(cat)}
                                className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0b2545] rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              {confirmDeleteCatId === cat.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={deletingCatId === cat.id}
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    className="px-2.5 py-1.5 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {deletingCatId === cat.id && (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    )}
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingCatId === cat.id}
                                    onClick={() => setConfirmDeleteCatId(null)}
                                    className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-[#0b2545] rounded-lg font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCatId(cat.id)}
                                  className="px-2.5 py-1.5 bg-[#0b2545] hover:bg-[#0052cc] text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ======================= SECTION 3: ORDERS ======================= */}
              {activeSection === 'orders' && (
                <div className="space-y-4">
                  <div className="bg-white border border-blue-100 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                    <div>
                      <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                        Customer Orders &amp; Reservations ({filteredOrders.length})
                      </h2>
                      <p className="text-xs text-[#47688c]">
                        Update fulfillment and order statuses in real time.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 bg-[#f3f7fc] p-1 rounded-xl border border-blue-100">
                      {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setOrderFilter(st)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                              orderFilter === st
                                ? 'bg-[#0052cc] text-white'
                                : 'text-[#33557a] hover:text-[#0b2545]'
                            }`}
                          >
                            {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="bg-white border border-blue-100 rounded-2xl py-16 text-center text-xs text-[#47688c]">
                      No matching customer orders found.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {filteredOrders.map((order) => (
                        <div
                          key={order.id}
                          className="bg-white border border-blue-100 rounded-2xl p-5 text-xs space-y-2.5 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-extrabold text-[#0052cc]">
                                #{order.orderNumber}
                              </span>{' '}
                              <span className="font-bold text-[#0b2545]">
                                &middot; {order.customerName} ({order.phone})
                              </span>
                              <span className="block text-[11px] text-[#47688c] mt-0.5">
                                {order.fulfillment === 'pickup' ? 'Showroom Pickup' : 'Delivery'}{' '}
                                &middot; {order.town} &middot; {order.paymentMethod} &middot;{' '}
                                {order.createdAtLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {normalizeLkWhatsApp(order.phone) && (
                                <a
                                  href={buildWhatsAppUrl(
                                    normalizeLkWhatsApp(order.phone),
                                    `Hello ${order.customerName}, your order #${order.orderNumber} (${formatLkr(order.total)}) at ${siteSettings.brand.fullName}, Kantale is currently *${order.status}*. Items: ${order.items.map((i) => `${i.name} (${i.variant}) x${i.quantity}`).join(', ')}. Thank you!`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-9 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                                  WhatsApp
                                </a>
                              )}
                              <select
                                value={order.status}
                                onChange={async (e) => {
                                  const next = e.target.value as OrderStatus;
                                  try {
                                    await updateOrderStatusInCloud(order.id, next);
                                    await refreshAdminLists();
                                    setFeedback({
                                      type: 'success',
                                      text: `Order #${order.orderNumber} updated to ${next}.`,
                                    });
                                  } catch {
                                    setFeedback({
                                      type: 'error',
                                      text: 'Could not update order status. Ensure Google Cloud Sync is connected.',
                                    });
                                  }
                                }}
                                aria-label="Order status"
                                className="h-9 px-3 bg-[#f3f7fc] border border-blue-200 rounded-lg font-bold text-[#0b2545]"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>

                          <div className="text-[11px] text-[#33557a] border-t border-blue-100 pt-2.5 flex flex-wrap justify-between gap-2">
                            <span>
                              {order.items
                                .map((i) => `${i.name} (${i.variant}) x${i.quantity}`)
                                .join(', ')}
                            </span>
                            <strong className="text-[#0b2545] tabular-nums text-xs">
                              {formatLkr(order.total)}
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ======================= SECTION 3B: VEHICLE BOOKINGS (LIVE) ======================= */}
              {activeSection === 'vehicleBookings' && (
                <div className="space-y-4">
                  {/* Header & KPI Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs">
                      <p className="text-[11px] font-bold uppercase text-[#47688c]">Total Bookings</p>
                      <p className="font-display text-2xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
                        {vehicleBookings.length}
                      </p>
                    </div>
                    <div className="bg-white border border-red-200 rounded-2xl p-4 shadow-xs">
                      <p className="text-[11px] font-bold uppercase text-red-600">Pending (New)</p>
                      <p className="font-display text-2xl font-extrabold text-red-600 tabular-nums mt-0.5">
                        {pendingVehicleBookings}
                      </p>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs">
                      <p className="text-[11px] font-bold uppercase text-[#0052cc]">
                        Confirmed / Advance
                      </p>
                      <p className="font-display text-2xl font-extrabold text-[#0052cc] tabular-nums mt-0.5">
                        {
                          vehicleBookings.filter(
                            (b) => b.status === 'Confirmed' || b.status === 'Advance Paid',
                          ).length
                        }
                      </p>
                    </div>
                    <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs">
                      <p className="text-[11px] font-bold uppercase text-emerald-700">Completed</p>
                      <p className="font-display text-2xl font-extrabold text-emerald-700 tabular-nums mt-0.5">
                        {vehicleBookings.filter((b) => b.status === 'Completed').length}
                      </p>
                    </div>
                  </div>

                  {/* Toolbar: Search & Status Filter Pills */}
                  <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-sans text-lg font-bold text-[#0b2545] flex items-center gap-2">
                          <CalendarCheck className="w-5 h-5 text-[#0052cc]" />
                          Live Vehicle Bookings ({filteredVehicleBookings.length})
                        </h2>
                        <p className="text-xs text-[#47688c]">
                          Incoming customer vehicle reservations sync here in real time.
                        </p>
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-[#47688c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={vehicleBookingSearch}
                          onChange={(e) => setVehicleBookingSearch(e.target.value)}
                          placeholder="Search ref, name, phone, model..."
                          aria-label="Search vehicle bookings"
                          className="w-full h-9 pl-9 pr-3 bg-[#f3f7fc] border border-blue-200 rounded-full text-xs text-[#0b2545] focus:outline-none focus:border-[#0052cc]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          'All',
                          'Pending',
                          'Confirmed',
                          'Advance Paid',
                          'Completed',
                          'Cancelled',
                        ] as const
                      ).map((status) => {
                        const active = vehicleBookingFilter === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setVehicleBookingFilter(status)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0052cc] border-[#0052cc] text-white'
                                : 'bg-white border-blue-200 text-[#33557a] hover:border-[#0052cc]'
                            }`}
                          >
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredVehicleBookings.length === 0 ? (
                    <div className="bg-white border border-blue-100 rounded-2xl py-16 text-center text-xs text-[#47688c]">
                      No vehicle bookings found matching your filter.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {filteredVehicleBookings.map((vb) => {
                        const waDigits = normalizeLkWhatsApp(vb.phone);
                        const statusColor =
                          vb.status === 'Pending'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : vb.status === 'Confirmed'
                              ? 'bg-blue-50 text-[#0052cc] border-blue-200'
                              : vb.status === 'Advance Paid'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : vb.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200';
                        return (
                          <div
                            key={vb.id}
                            className={`bg-white border rounded-2xl p-5 text-xs space-y-3 shadow-xs ${
                              vb.status === 'Pending' ? 'border-red-200' : 'border-blue-100'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-extrabold text-[#0052cc] text-sm tabular-nums">
                                    {vb.bookingRef}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${statusColor}`}
                                  >
                                    {vb.status}
                                  </span>
                                  <span className="text-[11px] text-[#47688c] tabular-nums">
                                    {vb.createdAtLabel}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-[#0b2545]">
                                  {vb.vehicleName}{' '}
                                  <span className="font-medium text-[#47688c]">
                                    ({vb.variant})
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#33557a] tabular-nums">
                                  <strong>{vb.customerName}</strong> &middot; {vb.phone} &middot;{' '}
                                  {vb.town} &middot; {vb.paymentType} &middot;{' '}
                                  <strong className="text-[#0052cc]">
                                    {formatVehiclePrice(vb.priceNumeric)}
                                  </strong>
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={`tel:${vb.phone.replace(/[^\d+]/g, '')}`}
                                  className="h-9 px-3 bg-[#f3f7fc] hover:bg-blue-100 text-[#0b2545] border border-blue-200 rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <PhoneCall className="w-3.5 h-3.5 text-[#0052cc]" />
                                  Call
                                </a>
                                {waDigits && (
                                  <a
                                    href={buildWhatsAppUrl(
                                      waDigits,
                                      `Hello ${vb.customerName}, regarding your vehicle booking *${vb.bookingRef}* for *${vb.vehicleName} (${vb.variant})* at ${siteSettings.brand.fullName}, Kantale — status: *${vb.status}*. Thank you!`,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-9 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                                    WhatsApp
                                  </a>
                                )}
                                <select
                                  value={vb.status}
                                  onChange={async (e) => {
                                    const next = e.target.value as VehicleBookingStatus;
                                    try {
                                      await updateVehicleBookingStatusInCloud(vb.id, next);
                                      setFeedback({
                                        type: 'success',
                                        text: `Booking ${vb.bookingRef} updated to ${next}.`,
                                      });
                                    } catch {
                                      setFeedback({
                                        type: 'error',
                                        text: 'Could not update vehicle booking status.',
                                      });
                                    }
                                  }}
                                  aria-label="Vehicle booking status"
                                  className="h-9 px-3 bg-[#f3f7fc] border border-blue-200 rounded-lg font-bold text-[#0b2545]"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Advance Paid">Advance Paid</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>

                                {confirmDeleteVbId === vb.id ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={deletingVbId === vb.id}
                                      onClick={async () => {
                                        setDeletingVbId(vb.id);
                                        try {
                                          await deleteVehicleBookingFromCloud(vb.id);
                                          setConfirmDeleteVbId(null);
                                          setFeedback({
                                            type: 'success',
                                            text: `Booking ${vb.bookingRef} deleted.`,
                                          });
                                        } catch {
                                          setFeedback({
                                            type: 'error',
                                            text: 'Could not delete vehicle booking.',
                                          });
                                        } finally {
                                          setDeletingVbId(null);
                                        }
                                      }}
                                      className="h-9 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold cursor-pointer"
                                    >
                                      {deletingVbId === vb.id ? 'Deleting...' : 'Confirm'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteVbId(null)}
                                      className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteVbId(vb.id)}
                                    aria-label={`Delete booking ${vb.bookingRef}`}
                                    className="w-9 h-9 grid place-items-center bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="text-[11px] text-[#33557a] border-t border-blue-100 pt-2">
                              Preferred Visit: <strong>{vb.preferredDate}</strong> @{' '}
                              <strong>{vb.timeSlot}</strong> &middot; Stock:{' '}
                              <strong>{vb.availability}</strong>
                              {vb.notes ? ` · Notes: ${vb.notes}` : ''}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ======================= SECTION 4: SERVICE BOOKINGS ======================= */}
              {activeSection === 'bookings' && (
                <div className="space-y-4">
                  <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-xs">
                    <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                      Workshop Service Appointments ({filteredBookings.length})
                    </h2>
                    <p className="text-xs text-[#47688c]">
                      Manage scheduled maintenance bays across TVS, TAFE &amp; SUMO vehicles.
                    </p>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <div className="bg-white border border-blue-100 rounded-2xl py-16 text-center text-xs text-[#47688c]">
                      No workshop service appointments recorded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="bg-white border border-blue-100 rounded-2xl p-5 text-xs space-y-2 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-extrabold text-[#0052cc]">{b.bookingRef}</span>{' '}
                              <span className="font-bold text-[#0b2545]">
                                &middot; {b.customerName} ({b.phone})
                              </span>
                              <span className="block text-[11px] text-[#47688c] mt-0.5 tabular-nums">
                                {b.vehicleModel} ({b.vehicleCategory}) &middot; {b.preferredDate} @{' '}
                                {b.timeSlot}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {normalizeLkWhatsApp(b.phone) && (
                                <a
                                  href={buildWhatsAppUrl(
                                    normalizeLkWhatsApp(b.phone),
                                    `Hello ${b.customerName}, your workshop service booking ${b.bookingRef} for ${b.vehicleModel} (${b.serviceType}) on ${b.preferredDate} at ${b.timeSlot} is currently *${b.status}* at ${siteSettings.brand.fullName}, Kantale. Thank you!`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-9 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                                  WhatsApp
                                </a>
                              )}
                              <select
                                value={b.status}
                                onChange={async (e) => {
                                  const next = e.target.value as OrderStatus;
                                  try {
                                    await updateServiceBookingStatusInCloud(b.id, next);
                                    await refreshAdminLists();
                                    setFeedback({
                                      type: 'success',
                                      text: `Booking ${b.bookingRef} updated to ${next}.`,
                                    });
                                  } catch {
                                    setFeedback({
                                      type: 'error',
                                      text: 'Could not update service booking status.',
                                    });
                                  }
                                }}
                                aria-label="Service booking status"
                                className="h-9 px-3 bg-[#f3f7fc] border border-blue-200 rounded-lg font-bold text-[#0b2545]"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#33557a] border-t border-blue-100 pt-2">
                            Service: <strong>{b.serviceType}</strong>
                            {b.plateOrChassis ? ` · Plate/Chassis: ${b.plateOrChassis}` : ''}
                            {b.notes ? ` · Notes: ${b.notes}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ======================= SECTION 5: ENQUIRIES ======================= */}
              {activeSection === 'enquiries' && (
                <div className="space-y-4">
                  <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-xs">
                    <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                      Leasing &amp; Quotation Enquiries ({filteredEnquiries.length})
                    </h2>
                    <p className="text-xs text-[#47688c]">
                      Track leasing applications, cash quotes, and showroom visit requests.
                    </p>
                  </div>

                  {filteredEnquiries.length === 0 ? (
                    <div className="bg-white border border-blue-100 rounded-2xl py-16 text-center text-xs text-[#47688c]">
                      No leasing or quotation enquiries recorded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {filteredEnquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="bg-white border border-blue-100 rounded-2xl p-5 text-xs space-y-2 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-extrabold text-[#0052cc]">{enq.refCode}</span>{' '}
                              <span className="font-bold text-[#0b2545]">
                                &middot; {enq.customerName} ({enq.phone})
                              </span>
                              <span className="block text-[11px] text-[#47688c] mt-0.5">
                                {enq.selectedModel} &middot; {enq.enquiryType} &middot; {enq.area}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {normalizeLkWhatsApp(enq.phone) && (
                                <a
                                  href={buildWhatsAppUrl(
                                    normalizeLkWhatsApp(enq.phone),
                                    `Hello ${enq.customerName}, regarding your ${enq.enquiryType} enquiry (${enq.refCode}) for ${enq.selectedModel} at ${siteSettings.brand.fullName}, Kantale — status: *${enq.status}*. How may we assist you further?`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-9 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                                  WhatsApp
                                </a>
                              )}
                              <select
                                value={enq.status}
                                onChange={async (e) => {
                                  const next = e.target.value as EnquiryStatus;
                                  try {
                                    await updateEnquiryStatusInCloud(enq.id, next);
                                    await refreshAdminLists();
                                    setFeedback({
                                      type: 'success',
                                      text: `Enquiry ${enq.refCode} updated to ${next}.`,
                                    });
                                  } catch {
                                    setFeedback({
                                      type: 'error',
                                      text: 'Could not update enquiry status.',
                                    });
                                  }
                                }}
                                aria-label="Enquiry status"
                                className="h-9 px-3 bg-[#f3f7fc] border border-blue-200 rounded-lg font-bold text-[#0b2545]"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </div>
                          </div>
                          {enq.notes && (
                            <p className="text-[11px] text-[#33557a] border-t border-blue-100 pt-2">
                              Notes: {enq.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ======================= SECTION 6: DELIVERY SLIDESHOW PHOTOS & REVIEWS ======================= */}
              {activeSection === 'reviews' && (
                <div className="space-y-6">
                  {/* Slideshow Photos Manager */}
                  <div className="space-y-4">
                    <div className="bg-white border border-blue-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                      <div>
                        <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                          Customer Delivery Slideshow Photos ({galleryPhotos.length})
                        </h2>
                        <p className="text-xs text-[#47688c]">
                          Photos added here appear directly in the rotating photo slideshow on the
                          home page (never added to the text review cards below).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowGalleryForm((prev) => !prev)}
                        className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] text-white px-5 py-2.5 text-xs font-bold rounded-full self-start sm:self-auto cursor-pointer max-w-full sm:whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        {showGalleryForm ? 'Close Form' : 'Add Slideshow Photo'}
                      </button>
                    </div>

                    {showGalleryForm && (
                      <form
                        onSubmit={handleAddGalleryPhoto}
                        className="bg-white border border-blue-200 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs"
                      >
                        <div className="pb-3 border-b border-blue-100">
                          <h3 className="font-sans text-base font-bold text-[#0b2545]">
                            Add Photo to Rotating Customer Slideshow
                          </h3>
                          <p className="text-xs text-[#47688c]">
                            Upload a delivery photo to display directly in the rotating slideshow.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#33557a] mb-1.5">
                            Customer Delivery Photo *
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-4 h-10 bg-[#f3f7fc] hover:bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold text-[#0052cc] cursor-pointer">
                              {uploadingGalPhoto ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              Upload Photo
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleGalleryPhotoUpload}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              value={galImage}
                              onChange={(e) => setGalImage(e.target.value)}
                              placeholder="Or paste photo URL..."
                              className="flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px] h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                            />
                            {galImage && (
                              <button
                                type="button"
                                onClick={() => setGalImage('')}
                                className="text-xs font-bold text-[#47688c] hover:text-[#0b2545] cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          {galImage && (
                            <div className="mt-3 rounded-xl overflow-hidden border border-blue-200 w-48 h-32 bg-[#e8eff8]">
                              <img
                                src={galImage}
                                alt="Slideshow preview"
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                              Caption / Title (Optional)
                            </label>
                            <input
                              type="text"
                              value={galTitle}
                              onChange={(e) => setGalTitle(e.target.value)}
                              placeholder="e.g. Kasun Receiving TVS Raider"
                              className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                              Vehicle / Model (Optional)
                            </label>
                            <select
                              value={galModel}
                              onChange={(e) => setGalModel(e.target.value)}
                              className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                            >
                              <option value="TVS Genuine Showroom Delivery">
                                TVS Genuine Showroom Delivery
                              </option>
                              {vehicles.map((v) => (
                                <option key={v.id} value={v.name}>
                                  {v.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#33557a] mb-1">
                              Showroom / Town (Optional)
                            </label>
                            <input
                              type="text"
                              value={galTown}
                              onChange={(e) => setGalTown(e.target.value)}
                              placeholder="Kantale Showroom"
                              className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowGalleryForm(false)}
                            className="px-4 py-2.5 border border-blue-200 text-xs font-bold text-[#33557a] rounded-full cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingGalPhoto}
                            className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-6 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                          >
                            {savingGalPhoto && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Add to Slideshow
                          </button>
                        </div>
                      </form>
                    )}

                    {galleryPhotos.length === 0 ? (
                      <div className="bg-white border border-blue-100 rounded-2xl py-10 text-center text-xs text-[#47688c]">
                        No slideshow photos configured. Click &ldquo;Add Slideshow Photo&rdquo; above
                        to upload customer delivery photos.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {galleryPhotos.map((photo) => (
                          <div
                            key={photo.id}
                            className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                          >
                            <div className="h-44 bg-[#e8eff8] overflow-hidden">
                              <img
                                src={photo.image}
                                alt={photo.titleEn}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="p-4 text-xs flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-bold text-[#0b2545] truncate">{photo.titleEn}</p>
                                <p className="text-[11px] text-[#47688c] truncate">
                                  {photo.model} &middot; {photo.townEn}
                                </p>
                              </div>
                              {confirmDeleteGalId === photo.id ? (
                                <div className="inline-flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={deletingGalId === photo.id}
                                    onClick={() => void handleDeleteGalleryPhoto(photo.id)}
                                    className="px-2.5 py-1.5 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {deletingGalId === photo.id && (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    )}
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingGalId === photo.id}
                                    onClick={() => setConfirmDeleteGalId(null)}
                                    className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-[#0b2545] rounded-lg font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteGalId(photo.id)}
                                  className="px-2.5 py-1.5 bg-[#f3f7fc] hover:bg-[#0b2545] text-[#33557a] hover:text-white rounded-lg font-bold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Verified Customer Text Reviews (from Google Sign-in customers) */}
                  <div className="space-y-4 pt-2">
                    <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-xs">
                      <h2 className="font-sans text-lg font-bold text-[#0b2545]">
                        Verified Customer Text Reviews ({reviews.length})
                      </h2>
                      <p className="text-xs text-[#47688c]">
                        Written reviews submitted by customers on the home page appear here.
                      </p>
                    </div>

                    {reviews.length === 0 ? (
                      <div className="bg-white border border-blue-100 rounded-2xl py-12 text-center text-xs text-[#47688c]">
                        No customer text reviews submitted yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="bg-white border border-blue-100 rounded-2xl p-5 text-xs space-y-3 shadow-xs flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-0.5 text-[#0052cc]">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-3.5 h-3.5 ${
                                        s <= rev.rating
                                          ? 'fill-[#0052cc] text-[#0052cc]'
                                          : 'text-blue-200'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-[11px] text-[#47688c] tabular-nums">
                                  {rev.createdAtLabel || 'Verified'}
                                </span>
                              </div>
                              <p className="text-xs text-[#0b2545] leading-relaxed mt-3">
                                &ldquo;{rev.comment}&rdquo;
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-blue-100">
                              <div>
                                <span className="font-bold text-[#0b2545] block">
                                  {rev.reviewerName}
                                </span>
                                <span className="text-[11px] text-[#47688c]">
                                  {rev.town} &middot; {rev.vehicleModel}
                                </span>
                              </div>
                              {confirmDeleteReviewId === rev.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteReview(rev.id)}
                                  className="px-3 py-1.5 bg-[#0052cc] text-white rounded-lg font-bold cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReviewId(rev.id)}
                                  className="px-2.5 py-1.5 bg-[#f3f7fc] hover:bg-[#0b2545] text-[#33557a] hover:text-white rounded-lg font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ======================= SECTION 7: SETTINGS ======================= */}
              {activeSection === 'settings' && (
                <AdminSiteSettingsPanel
                  siteSettings={siteSettings}
                  categories={activeCategories}
                  adminSessionToken={adminSessionToken}
                  isAdmin={isAdmin}
                  vaultMode={vaultMode === 'loading' ? 'claimed' : vaultMode}
                  onRefreshSiteSettings={async () => {
                    await onRefreshSiteSettings?.();
                  }}
                  onAdminAuthenticated={onAdminAuthenticated}
                  onFeedback={setFeedback}
                />
              )}
            </>
        </main>
      </div>

      {/* Live Incoming Vehicle Booking Toast Notification */}
      {liveToastBooking && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 w-[min(360px,calc(100vw-2rem))] bg-[#0b2545] text-white border border-blue-400/50 rounded-2xl shadow-2xl p-4 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-red-500 text-white grid place-items-center shrink-0">
                <Bell className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-red-300">
                  New Vehicle Booking
                </p>
                <p className="text-xs font-bold tabular-nums">{liveToastBooking.bookingRef}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLiveToastBooking(null)}
              aria-label="Dismiss booking alert"
              className="w-7 h-7 rounded-full hover:bg-white/10 grid place-items-center text-blue-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-blue-100 space-y-0.5 pl-10">
            <p className="font-bold text-white">
              {liveToastBooking.vehicleName} ({liveToastBooking.variant})
            </p>
            <p>
              {liveToastBooking.customerName} &middot; {liveToastBooking.phone}
            </p>
            <p className="text-[11px] text-blue-200">
              {liveToastBooking.paymentType} &middot; {liveToastBooking.preferredDate}
            </p>
          </div>
          <div className="flex items-center gap-2 pl-10 pt-1">
            <button
              type="button"
              onClick={() => {
                setActiveSection('vehicleBookings');
                setLiveToastBooking(null);
              }}
              className="px-3.5 py-1.5 bg-[#0052cc] hover:bg-blue-500 text-white text-xs font-bold rounded-full cursor-pointer transition-colors"
            >
              View Booking
            </button>
            <button
              type="button"
              onClick={() => setLiveToastBooking(null)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-blue-100 text-xs font-semibold rounded-full cursor-pointer transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
