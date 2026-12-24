import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { ArrowUp, Loader2, PhoneCall } from 'lucide-react';
import { CategoryPage } from './components/CategoryPage';
import { CategoryStrip } from './components/CategoryStrip';
import { CompareBar } from './components/CompareBar';
import { CompareModal } from './components/CompareModal';
import { FeatureAndServices } from './components/FeatureAndServices';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LeasingPage } from './components/LeasingPage';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ReviewsAndGallery } from './components/ReviewsAndGallery';
import { ServiceBookingPage } from './components/ServiceBookingPage';
import { ShowroomMapSection } from './components/ShowroomMapSection';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from './data/defaultSiteSettings';
import {
  DEFAULT_CONTACT,
  STARTER_CATEGORIES,
  STARTER_VEHICLES,
  TVS_LANKA_IMAGE_UPGRADES,
  TVS_LANKA_LEGACY_BIKE_PRICES,
  TVS_LANKA_LEGACY_GROUPED_NAMES,
  TVS_LANKA_LEGACY_IMAGE_URLS,
  TVS_LANKA_NEW_MODEL_IDS,
  buildWhatsAppUrl,
  extractTopSpeed,
  formatTelHref,
  formatVehiclePrice,
} from './data/showroomData';
import { OperationType, auth, db, handleFirestoreError } from './firebase';
import {
  ContactConfig,
  CustomerReviewRecord,
  FilterCategory,
  HappyCustomerPhoto,
  Language,
  ShowroomCategoryRecord,
  SiteSettings,
  Vehicle,
} from './types/showroom';
import {
  isJsonResponse,
  readLocalGalleryPhotos,
  readLocalSiteSettings,
  saveLocalGalleryPhotos,
} from './utils/vaultAuth';

const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);

const LANG_STORAGE_KEY = 'tharanga_lang_v1';
const CATEGORIES_CACHE_KEY = 'tm_categories_cache_v1';
const MACHINERY_SYNC_STORAGE_KEY = 'tm_machinery_cloud_replaced_v4';
const TWO_WHEELER_SYNC_STORAGE_KEY = 'tm_twowheeler_cloud_replaced_v1';

const MACHINERY_ALL_IDS = [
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

function isMachineryCloudSyncedFlagSet(): boolean {
  try {
    return typeof window !== 'undefined' && localStorage.getItem(MACHINERY_SYNC_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function isTwoWheelerCloudSyncedFlagSet(): boolean {
  try {
    return (
      typeof window !== 'undefined' && localStorage.getItem(TWO_WHEELER_SYNC_STORAGE_KEY) === '1'
    );
  } catch {
    return false;
  }
}

function readStoredLanguage(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'si' ? 'si' : 'en';
  } catch {
    return 'en';
  }
}

function readCachedCategories(): ShowroomCategoryRecord[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ShowroomCategoryRecord[]) : [];
  } catch {
    return [];
  }
}

function saveCachedCategories(list: ShowroomCategoryRecord[]): void {
  try {
    if (list.length === 0) {
      localStorage.removeItem(CATEGORIES_CACHE_KEY);
    } else {
      localStorage.setItem(CATEGORIES_CACHE_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(STARTER_VEHICLES);
  const [categories, setCategories] = useState<ShowroomCategoryRecord[]>(readCachedCategories);
  const [cloudHasCatalog, setCloudHasCatalog] = useState(false);
  const [cloudHasCategories, setCloudHasCategories] = useState(false);
  const [cloudHasElectricCategory, setCloudHasElectricCategory] = useState(false);
  const [cloudHasThreeWheelCategory, setCloudHasThreeWheelCategory] = useState(false);
  const [cloudHasEquipmentCategory, setCloudHasEquipmentCategory] = useState(false);
  const [cloudHasMachineryLineup, setCloudHasMachineryLineup] = useState(false);
  const [cloudHasStaleMachinery, setCloudHasStaleMachinery] = useState(false);
  const [cloudHasTwoWheelerLineup, setCloudHasTwoWheelerLineup] = useState(false);
  const [cloudHasStaleTwoWheelers, setCloudHasStaleTwoWheelers] = useState(false);
  const [cloudHasGallery, setCloudHasGallery] = useState(false);
  const [contact, setContact] = useState<ContactConfig>(DEFAULT_CONTACT);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasServerSettings, setHasServerSettings] = useState(false);
  const [hasCloudSiteConfig, setHasCloudSiteConfig] = useState(false);
  const [reviews, setReviews] = useState<CustomerReviewRecord[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<HappyCustomerPhoto[]>([]);
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [adminSessionToken, setAdminSessionToken] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'home' | 'category' | 'leasing' | 'service' | 'admin'>(
    () =>
      typeof window !== 'undefined' && window.location.hash === '#tm-vault'
        ? 'admin'
        : 'home',
  );
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('Bike');
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);
  const [categorySearchHint, setCategorySearchHint] = useState('');

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [vehicleModalMode, setVehicleModalMode] = useState<'details' | 'book'>('details');
  const [vehicleModalVariant, setVehicleModalVariant] = useState<string | undefined>(undefined);
  const [quoteVehicleName, setQuoteVehicleName] = useState<string | undefined>(undefined);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const loadingTimerRef = useRef<number | null>(null);
  const hadCloudGalleryRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keep document title & meta description relevant to the active view for SEO & browser tabs
  useEffect(() => {
    let title = 'THARANGA MOTORS Kantale | TVS Bikes, Tractors & Harvesters';
    let desc =
      'Tharanga Motors Kantale — Authorized dealer for TVS bikes, scooters, iQube EVs, King three-wheelers, TAFE & SIFANG tractors, SUMO & Yanmar harvesters & parts.';

    if (viewMode === 'category') {
      const seoByCategory: Record<string, { t: string; d: string }> = {
        Bike: {
          t: 'TVS Motorbikes in Kantale – Apache, Raider & Ronin | THARANGA MOTORS',
          d: 'Shop TVS Sport 110 ES+, Raider 125 EFI, Apache RTR 160 4V, RTR 200 4V, Ronin 225, Apache RTR 310 Plus & RR 310 Plus motorbikes at THARANGA MOTORS, Kantale.',
        },
        Scooter: {
          t: 'TVS Scooters in Kantale – Ntorq 125 & Jupiter 110 | THARANGA MOTORS',
          d: 'Explore TVS Ntorq 125 (Disc Carb, FI, XP) & TVS Jupiter 110 FI Disc iGO scooters in Kantale with genuine warranty and easy leasing.',
        },
        ElectricScooter: {
          t: 'TVS Electric Scooters – Orbiter V2 & iQube S | THARANGA MOTORS',
          d: 'Discover zero-emission TVS Orbiter V2 and TVS iQube S electric scooters at THARANGA MOTORS, Kantale.',
        },
        ThreeWheel: {
          t: 'TVS King Three-Wheelers – Deluxe, Duramax & EV Max | THARANGA MOTORS',
          d: 'Browse TVS King Deluxe 200cc, Duramax Plus & King EV Max electric three-wheelers at THARANGA MOTORS, No. 05 Trincomalee Road, Kantale.',
        },
        Tractor: {
          t: 'Tractors in Kantale – TAFE, SIFANG & Vikyno | THARANGA MOTORS',
          d: 'View TAFE 45 DI Drum/Disc, 7250 DI, 8515 DI, 9515 DI tractors and Browns SIFANG GN12 / Vikyno RV125 two-wheel tractors with full specifications.',
        },
        Harvester: {
          t: 'Combine Harvesters – YANMAR & Browns SUMO | THARANGA MOTORS',
          d: 'Compare Browns YANMAR YH150, AW82GV, YH850GUW & WORLD SUMO 4LZ-3.0, 4LZ-4.0E, 4LZ-6.0P combine harvesters in Kantale.',
        },
        Equipment: {
          t: 'Agricultural Equipment – Rotavators, Ploughs & Weeders | THARANGA MOTORS',
          d: 'Shop 2 Disc Plough (A-DPTF2), Fieldking & Shaktiman Rotavators (SRT-1.65) and Paddy Power Weeder (3GZC-2) at THARANGA MOTORS, Kantale.',
        },
        Parts: {
          t: 'Genuine TVS, TAFE & SUMO Spare Parts | THARANGA MOTORS Kantale',
          d: 'Order genuine TVS bike spare parts, service kits, TAFE filter packs, helmets & SUMO harvester blades at THARANGA MOTORS, Kantale.',
        },
      };
      const entry = seoByCategory[selectedCategory];
      if (entry) {
        title = entry.t;
        desc = entry.d;
      }
    } else if (viewMode === 'leasing') {
      title = 'Vehicle Leasing & Finance Calculator Kantale | THARANGA MOTORS';
      desc =
        'Calculate monthly leasing plans for TVS motorbikes, scooters, three-wheelers, TAFE tractors & combine harvesters at THARANGA MOTORS, Kantale.';
    } else if (viewMode === 'service') {
      title = 'Book Workshop Service & Repairs | THARANGA MOTORS Kantale';
      desc =
        'Schedule authorized TVS motorbike, scooter & agricultural machinery servicing at THARANGA MOTORS workshop in Kantale.';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', desc);
    }
  }, [viewMode, selectedCategory]);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#tm-vault') {
        setAdminSessionToken(null);
        setViewMode('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setAdminSessionToken(null);
        setViewMode('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Live Firestore listener for public catalog
  useEffect(() => {
    if (!authReady) return;
    const path = 'catalog';
    const q = query(collection(db, path), limit(200));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setCloudHasCatalog(false);
          setCloudHasMachineryLineup(false);
          setCloudHasStaleMachinery(false);
          setCloudHasTwoWheelerLineup(false);
          setCloudHasStaleTwoWheelers(false);
          setVehicles(STARTER_VEHICLES);
          return;
        }
        setCloudHasCatalog(true);
        const list: Vehicle[] = snapshot.docs.map((docSnap): Vehicle => {
          const item = docSnap.data();
          const id = docSnap.id;
          const numeric = Number(item.priceNumeric || 0);
          const rawImage = String(item.image || '');
          const upgraded = TVS_LANKA_IMAGE_UPGRADES[id];
          const shouldUpgradeImage =
            Boolean(upgraded) && (!rawImage || TVS_LANKA_LEGACY_IMAGE_URLS.has(rawImage));
          const rawName = String(item.name || '');
          const legacyPrices = TVS_LANKA_LEGACY_BIKE_PRICES[id];
          const legacyNames = TVS_LANKA_LEGACY_GROUPED_NAMES[id];
          const isLegacyGroupedDoc =
            (Boolean(legacyPrices) && legacyPrices.includes(numeric)) ||
            (Boolean(legacyNames) && legacyNames.includes(rawName));
          const starterBike = isLegacyGroupedDoc
            ? STARTER_VEHICLES.find((v) => v.id === id)
            : undefined;

          if (starterBike) {
            return {
              ...starterBike,
              image: shouldUpgradeImage ? upgraded.image : rawImage || starterBike.image,
              imageStyle: shouldUpgradeImage
                ? upgraded.imageStyle
                : item.imageStyle === 'cutout'
                  ? 'cutout'
                  : 'scene',
              availability: item.availability === 'Pre-Order' ? 'Pre-Order' : starterBike.availability,
            };
          }

          const starterMatch = STARTER_VEHICLES.find((s) => s.id === id);
          const cloudFullSpecs = Array.isArray(item.fullSpecs)
            ? item.fullSpecs
                .map((row: unknown) => {
                  const r = row as { label?: unknown; value?: unknown };
                  return {
                    label: String(r?.label || '').trim(),
                    value: String(r?.value || '').trim(),
                  };
                })
                .filter((row: { label: string; value: string }) => row.label && row.value)
            : [];
          const resolvedFullSpecs =
            cloudFullSpecs.length > 0
              ? cloudFullSpecs
              : starterMatch?.fullSpecs;
          const resolvedSpecSheet =
            typeof item.specSheetImage === 'string' && item.specSheetImage.trim()
              ? item.specSheetImage.trim()
              : starterMatch?.specSheetImage;

          const built: Vehicle = {
            id,
            sku: String(item.sku || 'TTM-001'),
            name: String(item.name || 'Showroom Model'),
            type: item.type || 'Bike',
            brand: item.brand || 'TVS',
            priceNumeric: numeric,
            price: formatVehiclePrice(numeric),
            availability: item.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
            isVehicle:
              typeof item.isVehicle === 'boolean' ? item.isVehicle : item.type !== 'Parts',
            variants:
              Array.isArray(item.variants) && item.variants.length > 0
                ? item.variants
                : ['Standard'],
            image: shouldUpgradeImage ? upgraded.image : rawImage,
            imageStyle: shouldUpgradeImage
              ? upgraded.imageStyle
              : item.imageStyle === 'cutout'
                ? 'cutout'
                : 'scene',
            summary: String(item.summary || ''),
            highlights: Array.isArray(item.highlights) ? item.highlights : [],
            specs: {
              engine: String(item.specs?.engine || 'Standard Spec'),
              transmission: String(item.specs?.transmission || 'Standard'),
              keyFeature: String(item.specs?.keyFeature || 'Authorized Stock'),
              warranty: String(item.specs?.warranty || 'Manufacturer Warranty'),
            },
            ...(resolvedFullSpecs && resolvedFullSpecs.length > 0
              ? { fullSpecs: resolvedFullSpecs }
              : {}),
            ...(resolvedSpecSheet ? { specSheetImage: resolvedSpecSheet } : {}),
          };

          if (!extractTopSpeed(built)) {
            const starterTopSpeed = starterMatch ? extractTopSpeed(starterMatch) : null;
            if (starterMatch && starterTopSpeed) {
              return {
                ...built,
                summary: built.summary || starterMatch.summary,
                highlights: [
                  `Top Speed: ${starterTopSpeed}`,
                  ...built.highlights.filter(
                    (h) => !/top\s*speed|max\s*speed/i.test(h),
                  ),
                ],
                specs: {
                  ...built.specs,
                  keyFeature: /top\s*speed|max\s*speed/i.test(built.specs.keyFeature)
                    ? built.specs.keyFeature
                    : starterMatch.specs.keyFeature,
                },
              };
            }
          }

          return built;
        });

        const keepMachSet = new Set(MACHINERY_ALL_IDS);
        const rawDocsById = new Map(snapshot.docs.map((d) => [d.id, d.data()]));

        // Check raw Firestore documents BEFORE enriching from STARTER_VEHICLES
        const hasAllMachineryRawInCloud = MACHINERY_ALL_IDS.every((mid) => {
          const raw = rawDocsById.get(mid);
          if (!raw) return false;
          const rawSpecs = Array.isArray(raw.fullSpecs) ? raw.fullSpecs : [];
          const rawImg = typeof raw.image === 'string' ? raw.image : '';
          return rawSpecs.length > 0 && rawImg.includes('/machinery/');
        });
        setCloudHasMachineryLineup(hasAllMachineryRawInCloud);

        const isStaleMachineryDoc = (id: string, docType: string) => {
          if (keepMachSet.has(id)) return false;
          const isMachType =
            docType === 'Tractor' || docType === 'Harvester' || docType === 'Equipment';
          const looksLikeOldMachId =
            docType !== 'Parts' &&
            /^(tafe-|sumo-|yanmar-|disc-plough|fieldking|tractor-|harvester-)/i.test(id);
          return isMachType || looksLikeOldMachId;
        };

        const hasStaleMachinery = snapshot.docs.some((d) =>
          isStaleMachineryDoc(d.id, String(d.data().type || '')),
        );
        setCloudHasStaleMachinery(hasStaleMachinery);

        // Until the live Firestore database is cleanly replaced (and before v3 sync flag is set),
        // hide obsolete machinery entries and display the exact 3 Tractors, 6 Harvesters & 2 Equipment
        // while preserving any non-zero prices / availability set on matching IDs.
        if (
          (!hasAllMachineryRawInCloud || hasStaleMachinery) &&
          !isMachineryCloudSyncedFlagSet()
        ) {
          const byId = new Map<string, Vehicle>();
          for (const v of list) {
            if (isStaleMachineryDoc(v.id, v.type)) continue;
            byId.set(v.id, v);
          }
          for (const mid of MACHINERY_ALL_IDS) {
            const starter = STARTER_VEHICLES.find((s) => s.id === mid);
            if (!starter) continue;
            const raw = rawDocsById.get(mid);
            const rawPrice = raw ? Number(raw.priceNumeric || 0) : 0;
            const rawSpecs = raw && Array.isArray(raw.fullSpecs) ? raw.fullSpecs : [];
            const rawImg = raw && typeof raw.image === 'string' ? raw.image : '';
            const existing = byId.get(mid);

            if (existing && rawSpecs.length > 0 && rawImg.includes('/machinery/')) {
              byId.set(mid, existing);
            } else {
              const keptPrice =
                rawPrice > 0
                  ? rawPrice
                  : existing && existing.priceNumeric > 0
                    ? existing.priceNumeric
                    : starter.priceNumeric;
              byId.set(mid, {
                ...starter,
                priceNumeric: keptPrice,
                price: formatVehiclePrice(keptPrice),
                availability: existing?.availability || starter.availability,
              });
            }
          }
          list.length = 0;
          list.push(...byId.values());
        }

        const keepTwoWheelerSet = new Set<string>(TVS_LANKA_NEW_MODEL_IDS);
        const hasAllTwoWheelersRawInCloud = TVS_LANKA_NEW_MODEL_IDS.every((tid) => {
          const raw = rawDocsById.get(tid);
          const starter = STARTER_VEHICLES.find((s) => s.id === tid);
          if (!raw || !starter) return false;
          const rawSpecs = Array.isArray(raw.fullSpecs) ? raw.fullSpecs : [];
          const rawImg = typeof raw.image === 'string' ? raw.image : '';
          return (
            Number(raw.priceNumeric || 0) === starter.priceNumeric &&
            String(raw.name || '') === starter.name &&
            rawSpecs.length > 0 &&
            rawImg.includes('/real/')
          );
        });
        setCloudHasTwoWheelerLineup(hasAllTwoWheelersRawInCloud);

        const isStaleTwoWheelerDoc = (id: string, docType: string) => {
          if (keepTwoWheelerSet.has(id)) return false;
          const isTwoWheelerType =
            docType === 'Bike' || docType === 'Scooter' || docType === 'ElectricScooter';
          const looksLikeOldTwoWheelerId =
            docType !== 'Parts' &&
            docType !== 'ThreeWheel' &&
            /^(tvs-(xl|metro|stryker|sport|raider|apache|ronin|scooty|jupiter|ntorq|orbiter|iqube|x))/i.test(
              id,
            );
          return isTwoWheelerType || looksLikeOldTwoWheelerId;
        };

        const hasStaleTwoWheelers = snapshot.docs.some((d) =>
          isStaleTwoWheelerDoc(d.id, String(d.data().type || '')),
        );
        setCloudHasStaleTwoWheelers(hasStaleTwoWheelers);

        if (
          (!hasAllTwoWheelersRawInCloud || hasStaleTwoWheelers) &&
          !isTwoWheelerCloudSyncedFlagSet()
        ) {
          const byId = new Map<string, Vehicle>();
          for (const v of list) {
            if (isStaleTwoWheelerDoc(v.id, v.type)) continue;
            byId.set(v.id, v);
          }
          for (const tid of TVS_LANKA_NEW_MODEL_IDS) {
            const starter = STARTER_VEHICLES.find((s) => s.id === tid);
            if (!starter) continue;
            const raw = rawDocsById.get(tid);
            const rawSpecs = raw && Array.isArray(raw.fullSpecs) ? raw.fullSpecs : [];
            const rawImg = raw && typeof raw.image === 'string' ? raw.image : '';
            const matchesOfficial =
              raw &&
              Number(raw.priceNumeric || 0) === starter.priceNumeric &&
              String(raw.name || '') === starter.name &&
              rawSpecs.length > 0 &&
              rawImg.includes('/real/');
            const existing = byId.get(tid);

            if (existing && matchesOfficial) {
              byId.set(tid, existing);
            } else {
              byId.set(tid, {
                ...starter,
                availability:
                  raw?.availability === 'Pre-Order' ? 'Pre-Order' : starter.availability,
              });
            }
          }
          list.length = 0;
          list.push(...byId.values());
        }

        list.sort((a, b) => {
          const aUnpriced = a.priceNumeric <= 0 ? 1 : 0;
          const bUnpriced = b.priceNumeric <= 0 ? 1 : 0;
          if (aUnpriced !== bUnpriced) return aUnpriced - bUnpriced;
          return a.priceNumeric - b.priceNumeric;
        });
        setVehicles(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, [authReady]);

  // Live Firestore listener for public showroom categories
  useEffect(() => {
    if (!authReady) return;
    const path = 'categories';
    const q = query(collection(db, path), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setCloudHasCategories(false);
          setCloudHasElectricCategory(false);
          setCloudHasThreeWheelCategory(false);
          setCloudHasEquipmentCategory(false);
          saveCachedCategories([]);
          setCategories(STARTER_CATEGORIES);
          return;
        }
        setCloudHasCategories(true);
        const list: ShowroomCategoryRecord[] = snapshot.docs
          .map((docSnap): ShowroomCategoryRecord => {
            const data = docSnap.data();
            const id = docSnap.id;
            let image = String(data.image || '');
            let imageStyle: 'cutout' | 'scene' = data.imageStyle === 'cutout' ? 'cutout' : 'scene';
            if (id === 'ThreeWheel' && image === '/src/assets/images/tvs_king_deluxe_1797662039862.jpg') {
              image = '/src/assets/images/tvs_king_deluxe_white_1797666027454.jpg';
              imageStyle = 'cutout';
            }
            if (id === 'ElectricScooter' && image === '/src/assets/images/tvs_iqube_st_copper_1797649930003.jpg') {
              image = '/src/assets/images/tvs_orbiter_electric_1797665996869.jpg';
              imageStyle = 'cutout';
            }
            return {
              id,
              titleEn: String(data.titleEn || docSnap.id),
              titleSi: String(data.titleSi || data.titleEn || docSnap.id),
              subtitleEn: String(data.subtitleEn || ''),
              subtitleSi: String(data.subtitleSi || ''),
              descriptionEn: String(data.descriptionEn || ''),
              descriptionSi: String(data.descriptionSi || ''),
              image,
              imageStyle,
              isVehicleCategory:
                typeof data.isVehicleCategory === 'boolean' ? data.isVehicleCategory : true,
              sortOrder: Number(data.sortOrder ?? 10),
            };
          });

        setCloudHasElectricCategory(list.some((c) => c.id === 'ElectricScooter'));
        setCloudHasThreeWheelCategory(list.some((c) => c.id === 'ThreeWheel'));
        const hasEquipmentInCloud = list.some((c) => c.id === 'Equipment');
        setCloudHasEquipmentCategory(hasEquipmentInCloud);

        const hasUpdatedMachineryCats = ['Tractor', 'Harvester', 'Equipment'].every((catId) => {
          const c = list.find((item) => item.id === catId);
          return Boolean(c && c.image.includes('/machinery/'));
        });

        if ((!hasEquipmentInCloud || !hasUpdatedMachineryCats) && !isMachineryCloudSyncedFlagSet()) {
          const catMap = new Map(list.map((c) => [c.id, c]));
          for (const catId of ['Tractor', 'Harvester', 'Equipment']) {
            const starterCat = STARTER_CATEGORIES.find((c) => c.id === catId);
            if (starterCat) {
              catMap.set(catId, starterCat);
            }
          }
          const partsCat = catMap.get('Parts');
          if (partsCat && partsCat.sortOrder <= 7) {
            catMap.set('Parts', { ...partsCat, sortOrder: 8 });
          }
          list.length = 0;
          list.push(...catMap.values());
        }

        const hasUpdatedTwoWheelerCats = (() => {
          const bikeCat = list.find((c) => c.id === 'Bike');
          const scooterCat = list.find((c) => c.id === 'Scooter');
          const evCat = list.find((c) => c.id === 'ElectricScooter');
          return Boolean(
            bikeCat?.image.includes('rtr200_4v_granite_gray') &&
              scooterCat?.image.includes('ntorq_xp_red') &&
              evCat?.image.includes('orbiter_strblu'),
          );
        })();

        if (!hasUpdatedTwoWheelerCats && !isTwoWheelerCloudSyncedFlagSet()) {
          const catMap = new Map(list.map((c) => [c.id, c]));
          for (const catId of ['Bike', 'Scooter', 'ElectricScooter']) {
            const starterCat = STARTER_CATEGORIES.find((c) => c.id === catId);
            if (starterCat) {
              catMap.set(catId, starterCat);
            }
          }
          list.length = 0;
          list.push(...catMap.values());
        }

        list.sort((a, b) => a.sortOrder - b.sortOrder);
        saveCachedCategories(list);
        setCategories(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, [authReady]);

  // Live Firestore listener for public showroom contact numbers
  useEffect(() => {
    if (!authReady) return;
    const path = 'settings/showroom';
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'showroom'),
      (snap) => {
        if (!snap.exists() || hasServerSettings) return;
        const data = snap.data();
        setContact({
          p1: String(data.p1 || DEFAULT_CONTACT.p1),
          p2: typeof data.p2 === 'string' ? data.p2 : '',
          wa: String(data.wa || DEFAULT_CONTACT.wa),
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      },
    );
    return unsubscribe;
  }, [authReady, hasServerSettings]);

  // Live Firestore listener for verified customer reviews
  useEffect(() => {
    if (!authReady) return;
    const path = 'reviews';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: CustomerReviewRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorUid: String(data.authorUid || ''),
            reviewerName: String(data.reviewerName || 'Customer'),
            town: String(data.town || 'Kantale'),
            vehicleModel: String(data.vehicleModel || 'TVS'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            verified: Boolean(data.verified),
            createdAtLabel: data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleDateString('en-LK')
              : 'Verified',
          };
        });
        setReviews(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, [authReady]);

  // Live Firestore listener for global storefront settings (Snowfall, Hero, Brand, Visibility)
  useEffect(() => {
    if (!authReady) return;
    const path = 'siteConfig/main';
    const unsubscribe = onSnapshot(
      doc(db, 'siteConfig', 'main'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as Partial<SiteSettings>;
        const merged = mergeSiteSettings(data);
        const b = merged.brand;
        const d = DEFAULT_SITE_SETTINGS.brand;
        if (b.addressEn === 'Trincomalee Road, Kantale, Sri Lanka') b.addressEn = d.addressEn;
        if (b.addressSi === 'ත්‍රිකුණාමලය පාර, කන්තලේ, ශ්‍රී ලංකාව') b.addressSi = d.addressSi;
        if (b.weekdaysEn === 'Monday – Saturday: 8:30 AM – 6:30 PM') b.weekdaysEn = d.weekdaysEn;
        if (b.weekdaysSi === 'සඳුදා – සෙනසුරාදා: පෙ.ව. 8:30 – ප.ව. 6:30') b.weekdaysSi = d.weekdaysSi;
        if (b.sundayEn === 'Sunday: 9:00 AM – 2:00 PM') b.sundayEn = d.sundayEn;
        if (b.sundaySi === 'ඉරිදා: පෙ.ව. 9:00 – ප.ව. 2:00') b.sundaySi = d.sundaySi;
        if (
          b.footerTaglineEn ===
          'Authorized showroom & online store in Kantale for TVS motorcycles, scooters, TAFE tractors, SUMO harvesters, and genuine spare parts.'
        ) {
          b.footerTaglineEn = d.footerTaglineEn;
        }
        if (
          b.footerTaglineSi ===
          'කන්තලේ බලයලත් TVS මෝටර් බයිසිකල්, ස්කූටර්, TAFE ට්‍රැක්ටර්, SUMO හාවෙස්ටර් සහ නියම අමතර කොටස් ප්‍රදර්ශනාගාරය.'
        ) {
          b.footerTaglineSi = d.footerTaglineSi;
        }
        const heroUpgrades: Record<string, string> = {
          '/src/assets/images/tvs_apache_studio_1797511955217.jpg':
            '/src/assets/images/tvs_apache_rtr200_4v_1797665964437.jpg',
          '/src/assets/images/tvs_raider_studio_1797511958907.jpg':
            '/src/assets/images/tvs_raider_sport_red_1797665964330.jpg',
          '/src/assets/images/tvs_scooter_studio_1797511957841.jpg':
            '/src/assets/images/tvs_ntorq_xt_neon_1797665966179.jpg',
        };
        if (Array.isArray(merged.hero?.slides)) {
          merged.hero.slides = merged.hero.slides.map((slide) => {
            const replacement = heroUpgrades[slide.src];
            return replacement ? { ...slide, src: replacement } : slide;
          });
        }
        setSiteSettings(merged);
        setContact({
          p1: merged.contact.p1,
          p2: merged.contact.p2,
          wa: merged.contact.wa,
        });
        setHasServerSettings(true);
        setHasCloudSiteConfig(true);
      },
      (error) => {
        console.warn('Live siteConfig sync waiting for rules:', error?.message || error);
      },
    );
    return unsubscribe;
  }, [authReady]);

  // Live Firestore listener for customer delivery slideshow photos
  useEffect(() => {
    if (!authReady) return;
    const path = 'galleryPhotos';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          if (hadCloudGalleryRef.current) {
            setGalleryPhotos([]);
            saveLocalGalleryPhotos([]);
          }
          setCloudHasGallery(false);
          return;
        }
        hadCloudGalleryRef.current = true;
        setCloudHasGallery(true);
        const items: HappyCustomerPhoto[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            image: String(data.image || ''),
            titleEn: String(data.titleEn || 'Happy Showroom Customer Delivery'),
            titleSi: String(data.titleSi || data.titleEn || 'සතුටුදායක පාරිභෝගික භාරදීම'),
            townEn: String(data.townEn || 'Kantale Showroom'),
            townSi: String(data.townSi || data.townEn || 'කන්තලේ ප්‍රදර්ශනාගාරය'),
            model: String(data.model || 'TVS Genuine Showroom Delivery'),
          };
        });
        setGalleryPhotos(items);
      },
      (error) => {
        console.warn('Live galleryPhotos sync waiting for rules:', error?.message || error);
      },
    );
    return unsubscribe;
  }, [authReady]);

  const fetchGalleryPhotos = useCallback(async () => {
    if (cloudHasGallery) return;
    try {
      const res = await fetch('/api/gallery-photos');
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { items?: HappyCustomerPhoto[] };
        if (Array.isArray(data.items)) {
          setGalleryPhotos(data.items);
          return;
        }
      }
    } catch {
      // Static host or transient error fallback below
    }
    setGalleryPhotos(readLocalGalleryPhotos());
  }, [cloudHasGallery]);

  const fetchSiteSettings = useCallback(async () => {
    if (hasCloudSiteConfig) return;
    try {
      const res = await fetch('/api/site-settings');
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { settings?: Partial<SiteSettings> };
        if (data.settings) {
          const merged = mergeSiteSettings(data.settings);
          setSiteSettings(merged);
          setContact({
            p1: merged.contact.p1,
            p2: merged.contact.p2,
            wa: merged.contact.wa,
          });
          setHasServerSettings(true);
          return;
        }
      }
    } catch {
      // Static host fallback below
    }
    const localSettings = readLocalSiteSettings();
    setSiteSettings(localSettings);
    setContact({
      p1: localSettings.contact.p1,
      p2: localSettings.contact.p2,
      wa: localSettings.contact.wa,
    });
  }, [hasCloudSiteConfig]);

  useEffect(() => {
    void fetchGalleryPhotos();
    void fetchSiteSettings();
  }, [fetchGalleryPhotos, fetchSiteSettings]);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage quota errors
    }
  }, [language]);

  const compareVehicles = vehicles.filter((v) => compareIds.includes(v.id));

  const handleToggleCompare = (vehicle: Vehicle) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicle.id)) {
        return prev.filter((id) => id !== vehicle.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), vehicle.id];
      }
      return [...prev, vehicle.id];
    });
  };

  const triggerPageLoading = () => {
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsCategoryLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadingTimerRef.current = window.setTimeout(() => {
      setIsCategoryLoading(false);
      loadingTimerRef.current = null;
    }, 380);
  };

  const openCategoryPage = (category: FilterCategory, searchHint?: string) => {
    setSelectedCategory(category);
    setCategorySearchHint(searchHint || '');
    setViewMode('category');
    triggerPageLoading();
  };

  const openLeasingPage = () => {
    setViewMode('leasing');
    triggerPageLoading();
  };

  const openServicePage = () => {
    setViewMode('service');
    triggerPageLoading();
  };

  const handleNavigateHome = (sectionId?: string) => {
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    setIsCategoryLoading(false);
    setViewMode('home');

    window.setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleFocusSearch = () => {
    openCategoryPage('All');
  };

  const handleRequestQuote = (vehicleName: string) => {
    setQuoteVehicleName(vehicleName);
    setSelectedVehicle(null);
    setCompareOpen(false);
    openLeasingPage();
  };

  const activeContact: ContactConfig = hasServerSettings
    ? {
        p1: siteSettings.contact.p1,
        p2: siteSettings.contact.p2,
        wa: siteSettings.contact.wa,
      }
    : contact;

  const floatingWaHref = buildWhatsAppUrl(
    activeContact.wa,
    siteSettings.contact.whatsappGreeting ||
      'Hello THARANGA MOTORS, I would like assistance with an order or vehicle enquiry.',
  );

  if (viewMode === 'admin') {
    return (
      <>
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <Suspense
          fallback={
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f4f8ff] text-[#0b2545] gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-[#0052cc]" />
              <p className="text-xs font-bold tracking-wide">Loading Admin Panel...</p>
            </div>
          }
        >
          <AdminDashboardPage
            vehicles={vehicles}
            categories={categories}
            contact={activeContact}
            siteSettings={siteSettings}
            reviews={reviews}
            galleryPhotos={galleryPhotos}
            currentUser={currentUser}
            cloudHasCatalog={cloudHasCatalog}
            cloudHasCategories={cloudHasCategories}
            cloudHasElectricCategory={cloudHasElectricCategory}
            cloudHasThreeWheelCategory={cloudHasThreeWheelCategory}
            cloudHasEquipmentCategory={cloudHasEquipmentCategory}
            cloudHasMachineryLineup={cloudHasMachineryLineup}
            cloudHasStaleMachinery={cloudHasStaleMachinery}
            cloudHasTwoWheelerLineup={cloudHasTwoWheelerLineup}
            cloudHasStaleTwoWheelers={cloudHasStaleTwoWheelers}
            cloudHasGallery={cloudHasGallery}
            adminSessionToken={adminSessionToken}
            language={language}
            onRefreshGalleryPhotos={fetchGalleryPhotos}
            onRefreshSiteSettings={fetchSiteSettings}
            onAdminAuthenticated={(token) => setAdminSessionToken(token)}
            onLockAdmin={() => {
              setAdminSessionToken(null);
              if (typeof window !== 'undefined' && window.location.hash === '#tm-vault') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              }
              handleNavigateHome();
            }}
            onExitAdmin={() => {
              setAdminSessionToken(null);
              if (typeof window !== 'undefined' && window.location.hash === '#tm-vault') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              }
              handleNavigateHome();
            }}
            onOpenLeasingPage={() => {
              setAdminSessionToken(null);
              openLeasingPage();
            }}
            onOpenServicePage={() => {
              setAdminSessionToken(null);
              openServicePage();
            }}
          />
        </Suspense>
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0b2545] overflow-x-clip">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {siteSettings.announcement.enabled && (
        <div className="bg-[#0052cc] text-white px-4 py-2 text-xs font-medium text-center flex flex-wrap items-center justify-center gap-3">
          <span>
            {language === 'si' ? siteSettings.announcement.textSi : siteSettings.announcement.textEn}
          </span>
          <button
            type="button"
            onClick={() => {
              const target = siteSettings.announcement.targetSection;
              if (target === 'leasing') openLeasingPage();
              else if (target === 'service') openServicePage();
              else if (target === 'catalog') openCategoryPage('All');
              else handleNavigateHome('showroom-map');
            }}
            className="bg-white text-[#0052cc] hover:bg-blue-50 px-3 py-0.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer"
          >
            {language === 'si'
              ? siteSettings.announcement.ctaLabelSi
              : siteSettings.announcement.ctaLabelEn}
          </button>
        </div>
      )}

      <Navbar
        activeCategory={viewMode === 'category' ? selectedCategory : null}
        categories={categories}
        siteSettings={siteSettings}
        language={language}
        onToggleLanguage={setLanguage}
        onNavigateHome={handleNavigateHome}
        onSelectCategory={openCategoryPage}
        onFocusSearch={handleFocusSearch}
      />

      <main className="flex-1">
        {viewMode === 'home' ? (
          <>
            <HeroSection
              language={language}
              siteSettings={siteSettings}
              onSelectCategory={openCategoryPage}
              onOpenLeasing={openLeasingPage}
              onOpenServiceBooking={openServicePage}
            />

            {siteSettings.visibility.showCategoryStrip && (
              <CategoryStrip
                vehicles={vehicles}
                categories={categories}
                siteSettings={siteSettings}
                language={language}
                onSelectCategory={openCategoryPage}
              />
            )}

            {siteSettings.visibility.showServicesSection && (
              <FeatureAndServices
                language={language}
                siteSettings={siteSettings}
                onOpenLeasing={openLeasingPage}
              />
            )}

            {siteSettings.visibility.showMapSection && (
              <ShowroomMapSection
                contact={activeContact}
                siteSettings={siteSettings}
                language={language}
              />
            )}

            {siteSettings.visibility.showReviewsSection && (
              <ReviewsAndGallery
                reviews={reviews}
                galleryPhotos={galleryPhotos}
                siteSettings={siteSettings}
                vehicles={vehicles}
                currentUser={currentUser}
                language={language}
              />
            )}
          </>
        ) : viewMode === 'leasing' ? (
          <LeasingPage
            vehicles={vehicles}
            contact={activeContact}
            siteSettings={siteSettings}
            language={language}
            isLoading={isCategoryLoading}
            preselectedVehicleName={quoteVehicleName}
            onBackHome={() => handleNavigateHome()}
            onOpenServicePage={openServicePage}
          />
        ) : viewMode === 'service' ? (
          <ServiceBookingPage
            vehicles={vehicles}
            categories={categories}
            contact={activeContact}
            siteSettings={siteSettings}
            language={language}
            isLoading={isCategoryLoading}
            onBackHome={() => handleNavigateHome()}
            onOpenLeasingPage={openLeasingPage}
          />
        ) : (
          <CategoryPage
            category={selectedCategory}
            vehicles={vehicles}
            categories={categories}
            isLoading={isCategoryLoading}
            language={language}
            whatsappNumber={activeContact.wa}
            compareIds={compareIds}
            initialSearchQuery={categorySearchHint}
            onBackHome={() => handleNavigateHome()}
            onSwitchCategory={(cat) => openCategoryPage(cat)}
            onOpenQuickView={(v) => {
              setVehicleModalMode('details');
              setVehicleModalVariant(undefined);
              setSelectedVehicle(v);
            }}
            onBookVehicle={(v, variant) => {
              setVehicleModalMode('book');
              setVehicleModalVariant(variant);
              setSelectedVehicle(v);
            }}
            onToggleCompare={handleToggleCompare}
          />
        )}
      </main>

      <Footer
        contact={activeContact}
        categories={categories}
        siteSettings={siteSettings}
        language={language}
        onNavigateHome={handleNavigateHome}
        onSelectCategory={openCategoryPage}
        onOpenLeasingPage={openLeasingPage}
        onOpenServicePage={openServicePage}
        onOpenAdmin={() => {
          setAdminSessionToken(null);
          setViewMode('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Compare Bar */}
      <CompareBar
        items={compareVehicles}
        language={language}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => setCompareIds([])}
        onOpenModal={() => setCompareOpen(true)}
      />

      {/* Floating Quick-Contact & Back-to-Top Dock */}
      {siteSettings.visibility.showFloatingDock && (
        <div className="fixed right-3 bottom-3 sm:right-5 sm:bottom-5 z-20 flex flex-col items-end gap-2 sm:gap-2.5 pb-[env(safe-area-inset-bottom)]">
          {showBackToTop && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label={language === 'si' ? 'ඉහළට යන්න' : 'Back to top'}
              className="w-11 h-11 rounded-full bg-white/95 backdrop-blur-md hover:bg-[#0052cc] border border-blue-200 text-[#0052cc] hover:text-white grid place-items-center shadow-[0_8px_22px_rgba(11,37,69,0.16)] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}

          <a
            href={formatTelHref(activeContact.p1)}
            aria-label={language === 'si' ? 'දුරකථන ඇමතුමක් ගන්න' : `Call ${activeContact.p1}`}
            className="w-11 h-11 rounded-full bg-white/95 backdrop-blur-md hover:bg-[#0052cc] border border-blue-200 text-[#0052cc] hover:text-white grid place-items-center shadow-[0_8px_22px_rgba(11,37,69,0.16)] transition-all hover:-translate-y-0.5"
          >
            <PhoneCall className="w-4 h-4" />
          </a>

          <a
            href={floatingWaHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${siteSettings.brand.fullName} on WhatsApp`}
            className="group inline-flex items-center justify-center gap-2 h-12 w-12 sm:w-auto sm:px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] border-2 border-white text-white shadow-[0_10px_28px_rgba(37,211,102,0.42)] transition-all duration-200 hover:-translate-y-0.5"
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            <span className="hidden sm:inline text-xs font-bold tracking-wide whitespace-nowrap">
              {language === 'si' ? 'WhatsApp අමතන්න' : 'WhatsApp Chat'}
            </span>
          </a>
        </div>
      )}

      <CompareModal
        isOpen={compareOpen}
        items={compareVehicles}
        language={language}
        whatsappNumber={activeContact.wa}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onRequestQuote={handleRequestQuote}
      />

      <VehicleDetailModal
        vehicle={selectedVehicle}
        whatsappNumber={activeContact.wa}
        language={language}
        initialMode={vehicleModalMode}
        initialVariant={vehicleModalVariant}
        onClose={() => {
          setSelectedVehicle(null);
          setVehicleModalMode('details');
          setVehicleModalVariant(undefined);
        }}
        onRequestQuote={handleRequestQuote}
      />

      {siteSettings.visibility.showSnowfall && <SnowfallOverlay />}
      <OfflineIndicator language={language} />
    </div>
  );
}
