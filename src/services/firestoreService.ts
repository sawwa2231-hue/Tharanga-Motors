import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../data/defaultSiteSettings';
import { formatLkr } from '../data/showroomData';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  ContactConfig,
  CustomerReviewRecord,
  EnquiryStatus,
  FirestoreOrderRecord,
  HappyCustomerPhoto,
  OrderStatus,
  QuoteEnquiryRecord,
  ServiceBookingRecord,
  ShowroomCategoryRecord,
  SiteSettings,
  Vehicle,
  VehicleBookingRecord,
  VehicleBookingStatus,
} from '../types/showroom';

function makeSafeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

function sanitizeCatalogDoc(vehicle: Vehicle) {
  const safeId = makeSafeId(vehicle.id);
  const priceNumeric = Math.max(0, Math.min(100_000_000, Math.round(vehicle.priceNumeric || 0)));
  const cleanVariants =
    Array.isArray(vehicle.variants) && vehicle.variants.length > 0
      ? vehicle.variants.slice(0, 12).map((v) => String(v).trim().slice(0, 60)).filter(Boolean)
      : ['Standard'];

  const rawName = String(vehicle.name || 'Showroom Model').trim().slice(0, 140);
  const rawSummary = String(vehicle.summary || '').trim().slice(0, 600);
  const safeSummary =
    rawSummary.length >= 2 ? rawSummary : 'Available at Tharanga Motors, Kantale.';
  const rawSku = String(vehicle.sku || '').trim().slice(0, 40);
  const rawType = String(vehicle.type || '').trim().slice(0, 60);
  const rawBrand = String(vehicle.brand || '').trim().slice(0, 60);

  const cleanFullSpecs = Array.isArray(vehicle.fullSpecs)
    ? vehicle.fullSpecs
        .slice(0, 40)
        .map((row) => ({
          label: String(row?.label || '').trim().slice(0, 80),
          value: String(row?.value || '').trim().slice(0, 180),
        }))
        .filter((row) => row.label && row.value)
    : [];
  const cleanSpecSheet = String(vehicle.specSheetImage || '').trim().slice(0, 300000);

  return {
    id: safeId,
    sku: rawSku || `TTM-${Date.now().toString().slice(-4)}`,
    name: rawName.length >= 2 ? rawName : 'Showroom Model',
    type: rawType || 'Bike',
    brand: rawBrand || 'TVS',
    price: priceNumeric > 0 ? formatLkr(priceNumeric) : 'Price on Request',
    priceNumeric,
    availability: vehicle.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
    isVehicle: Boolean(vehicle.isVehicle),
    variants: cleanVariants.length > 0 ? cleanVariants : ['Standard'],
    image: String(vehicle.image || '').trim().slice(0, 300000),
    imageStyle: vehicle.imageStyle === 'cutout' ? 'cutout' : 'scene',
    summary: safeSummary,
    highlights: Array.isArray(vehicle.highlights)
      ? vehicle.highlights.slice(0, 10).map((h) => String(h).trim().slice(0, 140)).filter(Boolean)
      : [],
    specs: {
      engine: String(vehicle.specs?.engine || 'Standard Spec').trim().slice(0, 100),
      transmission: String(vehicle.specs?.transmission || 'Standard').trim().slice(0, 100),
      keyFeature: String(vehicle.specs?.keyFeature || 'Authorized Stock').trim().slice(0, 120),
      warranty: String(vehicle.specs?.warranty || 'Manufacturer Warranty').trim().slice(0, 100),
    },
    ...(cleanFullSpecs.length > 0 ? { fullSpecs: cleanFullSpecs } : {}),
    ...(cleanSpecSheet ? { specSheetImage: cleanSpecSheet } : {}),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeCategoryDoc(cat: ShowroomCategoryRecord) {
  const safeId = makeSafeId(cat.id).slice(0, 60);
  const titleEn = String(cat.titleEn || safeId).trim().slice(0, 80);
  const titleSi = String(cat.titleSi || titleEn).trim().slice(0, 80);
  return {
    id: safeId,
    titleEn: titleEn.length >= 2 ? titleEn : `${titleEn} Category`,
    titleSi: titleSi.length >= 2 ? titleSi : `${titleEn} කාණ්ඩය`,
    subtitleEn: String(cat.subtitleEn || '').trim().slice(0, 120),
    subtitleSi: String(cat.subtitleSi || '').trim().slice(0, 120),
    descriptionEn: String(cat.descriptionEn || cat.subtitleEn || '').trim().slice(0, 300),
    descriptionSi: String(cat.descriptionSi || cat.subtitleSi || '').trim().slice(0, 300),
    image: String(cat.image || '').trim().slice(0, 300000),
    imageStyle: cat.imageStyle === 'cutout' ? 'cutout' : 'scene',
    isVehicleCategory: Boolean(cat.isVehicleCategory),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(cat.sortOrder || 10)))),
    updatedAt: serverTimestamp(),
  };
}

export async function saveCategoryToCloud(category: ShowroomCategoryRecord): Promise<void> {
  const payload = sanitizeCategoryDoc(category);
  const path = `categories/${payload.id}`;
  try {
    await setDoc(doc(db, 'categories', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromCloud(categoryId: string): Promise<void> {
  const safeId = makeSafeId(categoryId).slice(0, 60);
  const path = `categories/${safeId}`;
  try {
    await deleteDoc(doc(db, 'categories', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCategoriesToCloud(categories: ShowroomCategoryRecord[]): Promise<void> {
  const path = 'categories';
  try {
    const batch = writeBatch(db);
    for (const cat of categories.slice(0, 20)) {
      const payload = sanitizeCategoryDoc(cat);
      batch.set(doc(db, 'categories', payload.id), payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCatalogItemToCloud(vehicle: Vehicle): Promise<void> {
  const payload = sanitizeCatalogDoc(vehicle);
  const path = `catalog/${payload.id}`;
  try {
    await setDoc(doc(db, 'catalog', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItemFromCloud(vehicleId: string): Promise<void> {
  const targetId = /^[a-zA-Z0-9_-]{1,128}$/.test(vehicleId) ? vehicleId : makeSafeId(vehicleId);
  const path = `catalog/${targetId}`;
  try {
    await deleteDoc(doc(db, 'catalog', targetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCatalogToCloud(starterVehicles: Vehicle[]): Promise<void> {
  const path = 'catalog';
  try {
    const chunkSize = 50;
    for (let i = 0; i < starterVehicles.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const vehicle of starterVehicles.slice(i, i + chunkSize)) {
        const payload = sanitizeCatalogDoc(vehicle);
        batch.set(doc(db, 'catalog', payload.id), payload);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function replaceMachineryCatalogInCloud(
  starterCategories: ShowroomCategoryRecord[],
  starterVehicles: Vehicle[],
  keepMachineryIds: string[],
): Promise<{ deletedCount: number; upsertedCount: number }> {
  const keepSet = new Set(keepMachineryIds);
  const path = 'catalog';
  try {
    // 1. Inspect existing catalog documents in Firestore (bounded query)
    const snap = await getDocs(query(collection(db, 'catalog'), limit(200)));
    const idsToDelete: string[] = [];
    const existingById = new Map<string, { priceNumeric: number; availability: 'In Stock' | 'Pre-Order' }>();

    for (const d of snap.docs) {
      const data = d.data();
      const docType = String(data.type || '');
      const isMachineryType =
        docType === 'Tractor' || docType === 'Harvester' || docType === 'Equipment';
      const looksLikeOldMachineryId =
        docType !== 'Parts' &&
        /^(tafe-|sumo-|yanmar-|disc-plough|fieldking|tractor-|harvester-)/i.test(d.id);

      if (keepSet.has(d.id)) {
        existingById.set(d.id, {
          priceNumeric: Math.max(0, Number(data.priceNumeric || 0)),
          availability: data.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
        });
      } else if (isMachineryType || looksLikeOldMachineryId) {
        idsToDelete.push(d.id);
      }
    }

    // 2. Delete obsolete machinery docs and write exact 11 new machinery docs in a batch
    const batch = writeBatch(db);
    for (const catId of ['Tractor', 'Harvester', 'Equipment', 'Parts']) {
      const cat = starterCategories.find((c) => c.id === catId);
      if (cat) {
        const catPayload = sanitizeCategoryDoc(cat);
        batch.set(doc(db, 'categories', catPayload.id), catPayload);
      }
    }
    for (const delId of idsToDelete) {
      batch.delete(doc(db, 'catalog', delId));
    }

    let upsertedCount = 0;
    for (const id of keepMachineryIds) {
      const starter = starterVehicles.find((s) => s.id === id);
      if (!starter) continue;
      const existing = existingById.get(id);
      const keptPrice = existing && existing.priceNumeric > 0 ? existing.priceNumeric : 0;
      const payload = sanitizeCatalogDoc({
        ...starter,
        priceNumeric: keptPrice,
        availability: existing?.availability || starter.availability,
      });
      batch.set(doc(db, 'catalog', payload.id), payload);
      upsertedCount += 1;
    }

    await batch.commit();
    return { deletedCount: idsToDelete.length, upsertedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function replaceTwoWheelerCatalogInCloud(
  starterCategories: ShowroomCategoryRecord[],
  starterVehicles: Vehicle[],
  keepIds: string[],
): Promise<{ deletedCount: number; upsertedCount: number }> {
  const keepSet = new Set(keepIds);
  const path = 'catalog';
  try {
    const snap = await getDocs(query(collection(db, 'catalog'), limit(200)));
    const idsToDelete: string[] = [];

    for (const d of snap.docs) {
      if (keepSet.has(d.id)) continue;
      const data = d.data();
      const docType = String(data.type || '');
      const isTwoWheelerType =
        docType === 'Bike' || docType === 'Scooter' || docType === 'ElectricScooter';
      const looksLikeOldTwoWheelerId =
        docType !== 'Parts' &&
        docType !== 'ThreeWheel' &&
        /^(tvs-(xl|metro|stryker|sport|raider|apache|ronin|scooty|jupiter|ntorq|orbiter|iqube|x))/i.test(
          d.id,
        );

      if (isTwoWheelerType || looksLikeOldTwoWheelerId) {
        idsToDelete.push(d.id);
      }
    }

    const batch = writeBatch(db);
    for (const catId of ['Bike', 'Scooter', 'ElectricScooter']) {
      const cat = starterCategories.find((c) => c.id === catId);
      if (cat) {
        const catPayload = sanitizeCategoryDoc(cat);
        batch.set(doc(db, 'categories', catPayload.id), catPayload);
      }
    }

    for (const delId of idsToDelete) {
      batch.delete(doc(db, 'catalog', delId));
    }

    let upsertedCount = 0;
    for (const id of keepIds) {
      const starter = starterVehicles.find((s) => s.id === id);
      if (!starter) continue;
      const payload = sanitizeCatalogDoc(starter);
      batch.set(doc(db, 'catalog', payload.id), payload);
      upsertedCount += 1;
    }

    await batch.commit();
    return { deletedCount: idsToDelete.length, upsertedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function replaceFullCatalogAndCategoriesInCloud(
  starterCategories: ShowroomCategoryRecord[],
  starterVehicles: Vehicle[],
): Promise<{ deletedItems: number; deletedCategories: number; savedItems: number }> {
  const path = 'catalog';
  try {
    const keepItemIds = new Set(starterVehicles.map((v) => makeSafeId(v.id)));
    const keepCatIds = new Set(starterCategories.map((c) => makeSafeId(c.id).slice(0, 60)));

    const [catSnap, itemSnap] = await Promise.all([
      getDocs(query(collection(db, 'categories'), limit(50))),
      getDocs(query(collection(db, 'catalog'), limit(200))),
    ]);

    const existingPrices = new Map<string, { priceNumeric: number; availability: 'In Stock' | 'Pre-Order' }>();
    const obsoleteItemIds: string[] = [];
    for (const d of itemSnap.docs) {
      if (keepItemIds.has(d.id)) {
        const data = d.data();
        existingPrices.set(d.id, {
          priceNumeric: Math.max(0, Number(data.priceNumeric || 0)),
          availability: data.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
        });
      } else {
        obsoleteItemIds.push(d.id);
      }
    }

    const obsoleteCatIds: string[] = [];
    for (const d of catSnap.docs) {
      if (!keepCatIds.has(d.id)) {
        obsoleteCatIds.push(d.id);
      }
    }

    // Commit categories + deletes
    const metaBatch = writeBatch(db);
    for (const delCat of obsoleteCatIds) {
      metaBatch.delete(doc(db, 'categories', delCat));
    }
    for (const cat of starterCategories.slice(0, 20)) {
      const catPayload = sanitizeCategoryDoc(cat);
      metaBatch.set(doc(db, 'categories', catPayload.id), catPayload);
    }
    for (const delItem of obsoleteItemIds) {
      metaBatch.delete(doc(db, 'catalog', delItem));
    }
    await metaBatch.commit();

    // Commit exact clean catalog items in chunks (preserving any non-zero custom price on matching IDs)
    const chunkSize = 50;
    for (let i = 0; i < starterVehicles.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const v of starterVehicles.slice(i, i + chunkSize)) {
        const existing = existingPrices.get(makeSafeId(v.id));
        const keptPrice =
          existing && existing.priceNumeric > 0 ? existing.priceNumeric : v.priceNumeric;
        const payload = sanitizeCatalogDoc({
          ...v,
          priceNumeric: keptPrice,
          availability: existing?.availability || v.availability,
        });
        batch.set(doc(db, 'catalog', payload.id), payload);
      }
      await batch.commit();
    }

    return {
      deletedItems: obsoleteItemIds.length,
      deletedCategories: obsoleteCatIds.length,
      savedItems: starterVehicles.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveShowroomContactToCloud(contact: ContactConfig): Promise<void> {
  const path = 'settings/showroom';
  try {
    await setDoc(doc(db, 'settings', 'showroom'), {
      p1: contact.p1.trim().slice(0, 30) || '+94 77 424 2415',
      p2: contact.p2.trim().slice(0, 30),
      wa: contact.wa.replace(/\D/g, '').slice(0, 20) || '94774242415',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteSettingsToCloud(settings: SiteSettings): Promise<SiteSettings> {
  const merged = mergeSiteSettings(settings);
  const cleanSlides = merged.hero.slides.slice(0, 15).map((s, idx) => ({
    id: String(s.id || `hero-${idx + 1}`).slice(0, 60),
    src: String(s.src || '').trim().slice(0, 280000),
    alt: String(s.alt || merged.brand.fullName).slice(0, 160),
    label: String(s.label || `Slide ${idx + 1}`).slice(0, 80),
    category: String(s.category || 'All').slice(0, 60),
  }));

  const payload = {
    brand: merged.brand,
    contact: merged.contact,
    announcement: merged.announcement,
    visibility: {
      showCategoryStrip: Boolean(merged.visibility.showCategoryStrip),
      showServicesSection: Boolean(merged.visibility.showServicesSection),
      showMapSection: Boolean(merged.visibility.showMapSection),
      showReviewsSection: Boolean(merged.visibility.showReviewsSection),
      showFloatingDock: Boolean(merged.visibility.showFloatingDock),
      showHeroLeasingBtn: Boolean(merged.visibility.showHeroLeasingBtn),
      showHeroServiceBtn: Boolean(merged.visibility.showHeroServiceBtn),
      showSnowfall: Boolean(merged.visibility.showSnowfall),
    },
    hero: {
      ...merged.hero,
      slides: cleanSlides,
    },
    categoriesSection: merged.categoriesSection,
    servicesSection: {
      ...merged.servicesSection,
      featureImage: String(merged.servicesSection.featureImage || '').slice(0, 280000),
    },
    mapSection: merged.mapSection,
    reviewsSection: merged.reviewsSection,
    commerce: merged.commerce,
  };

  if (JSON.stringify(payload).length > 850000) {
    throw new Error(
      'Website settings payload is too large for cloud sync. Please use smaller compressed photos for Hero/Showroom images.',
    );
  }

  const path = 'siteConfig/main';
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    return mergeSiteSettings(payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSiteSettingsToCloud(): Promise<SiteSettings> {
  return saveSiteSettingsToCloud(DEFAULT_SITE_SETTINGS);
}

export async function addGalleryPhotoToCloud(
  photo: Omit<HappyCustomerPhoto, 'id'>,
): Promise<string> {
  const docId = makeSafeId(`gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `galleryPhotos/${docId}`;
  const titleEn = String(photo.titleEn || 'Happy Showroom Customer Delivery').trim().slice(0, 120);
  const titleSi = String(photo.titleSi || titleEn).trim().slice(0, 120);
  const townEn = String(photo.townEn || 'Kantale Showroom').trim().slice(0, 80);
  const townSi = String(photo.townSi || townEn).trim().slice(0, 80);
  const model = String(photo.model || 'TVS Genuine Showroom Delivery').trim().slice(0, 120);
  const image = String(photo.image || '').trim().slice(0, 350000);

  if (!image) {
    throw new Error('Please choose a valid photo to upload.');
  }

  try {
    await setDoc(doc(db, 'galleryPhotos', docId), {
      id: docId,
      image,
      titleEn,
      titleSi,
      townEn,
      townSi,
      model,
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGalleryPhotoFromCloud(photoId: string): Promise<void> {
  const safeId = makeSafeId(photoId);
  const path = `galleryPhotos/${safeId}`;
  try {
    await deleteDoc(doc(db, 'galleryPhotos', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedGalleryPhotosToCloud(photos: HappyCustomerPhoto[]): Promise<void> {
  const path = 'galleryPhotos';
  try {
    const batch = writeBatch(db);
    for (const item of photos.slice(0, 20)) {
      const safeId = makeSafeId(item.id);
      batch.set(doc(db, 'galleryPhotos', safeId), {
        id: safeId,
        image: String(item.image || '').trim().slice(0, 350000),
        titleEn: String(item.titleEn || 'Happy Showroom Customer Delivery').trim().slice(0, 120),
        titleSi: String(item.titleSi || item.titleEn || 'සතුටුදායක පාරිභෝගික භාරදීම').trim().slice(0, 120),
        townEn: String(item.townEn || 'Kantale Showroom').trim().slice(0, 80),
        townSi: String(item.townSi || item.townEn || 'කන්තලේ ප්‍රදර්ශනාගාරය').trim().slice(0, 80),
        model: String(item.model || 'TVS Genuine Showroom Delivery').trim().slice(0, 120),
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInCloud(
  order: Omit<FirestoreOrderRecord, 'id' | 'customerUid' | 'status'>,
): Promise<string> {
  const docId = makeSafeId(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `orders/${docId}`;
  const customerUid = auth.currentUser?.uid || 'guest';
  try {
    await setDoc(doc(db, 'orders', docId), {
      orderNumber: order.orderNumber.slice(0, 30),
      customerUid,
      customerName: order.customerName.trim().slice(0, 120),
      phone: order.phone.trim().slice(0, 25),
      address: order.address.trim().slice(0, 240),
      town: order.town.trim().slice(0, 80),
      fulfillment: order.fulfillment,
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 20).map((item) => ({
        key: String(item.key).slice(0, 80),
        productId: String(item.productId).slice(0, 80),
        sku: String(item.sku).slice(0, 40),
        name: String(item.name).slice(0, 140),
        type: item.type,
        brand: item.brand,
        variant: String(item.variant).slice(0, 60),
        unitPrice: Number(item.unitPrice || 0),
        quantity: Number(item.quantity || 1),
        image: String(item.image || '').slice(0, 500),
        isVehicle: Boolean(item.isVehicle),
      })),
      subtotal: Number(order.subtotal || 0),
      shippingFee: Number(order.shippingFee || 0),
      total: Number(order.total || 0),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createServiceBookingInCloud(
  booking: Omit<ServiceBookingRecord, 'id' | 'customerUid' | 'status'>,
): Promise<string> {
  const docId = makeSafeId(`srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `serviceBookings/${docId}`;
  const customerUid = auth.currentUser?.uid || 'guest';
  try {
    await setDoc(doc(db, 'serviceBookings', docId), {
      bookingRef: booking.bookingRef.slice(0, 30),
      customerUid,
      customerName: booking.customerName.trim().slice(0, 120),
      phone: booking.phone.trim().slice(0, 25),
      vehicleCategory: booking.vehicleCategory,
      vehicleModel: booking.vehicleModel.trim().slice(0, 120),
      plateOrChassis: (booking.plateOrChassis || '').trim().slice(0, 60),
      serviceType: booking.serviceType.trim().slice(0, 120),
      preferredDate: booking.preferredDate.slice(0, 20),
      timeSlot: booking.timeSlot.slice(0, 30),
      notes: (booking.notes || '').trim().slice(0, 400),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createEnquiryInCloud(
  enquiry: Omit<QuoteEnquiryRecord, 'id' | 'customerUid' | 'status'>,
): Promise<string> {
  const docId = makeSafeId(`enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `enquiries/${docId}`;
  const customerUid = auth.currentUser?.uid || 'guest';
  try {
    await setDoc(doc(db, 'enquiries', docId), {
      refCode: enquiry.refCode.slice(0, 30),
      customerUid,
      customerName: enquiry.customerName.trim().slice(0, 120),
      phone: enquiry.phone.trim().slice(0, 25),
      area: enquiry.area.trim().slice(0, 100),
      selectedModel: enquiry.selectedModel.trim().slice(0, 140),
      enquiryType: enquiry.enquiryType,
      notes: (enquiry.notes || '').trim().slice(0, 400),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createReviewInCloud(
  review: Omit<CustomerReviewRecord, 'id' | 'authorUid' | 'verified'>,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google to submit a verified customer review.');
  }
  const docId = makeSafeId(`rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `reviews/${docId}`;
  try {
    await setDoc(doc(db, 'reviews', docId), {
      authorUid: uid,
      reviewerName: review.reviewerName.trim().slice(0, 80),
      town: review.town.trim().slice(0, 60),
      vehicleModel: review.vehicleModel.trim().slice(0, 120),
      rating: Math.max(1, Math.min(5, Math.round(review.rating))),
      comment: review.comment.trim().slice(0, 500),
      verified: true,
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReviewFromCloud(reviewId: string): Promise<void> {
  const safeId = makeSafeId(reviewId);
  const path = `reviews/${safeId}`;
  try {
    await deleteDoc(doc(db, 'reviews', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAdminOrders(): Promise<FirestoreOrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderNumber: String(data.orderNumber || d.id),
        customerUid: String(data.customerUid || 'guest'),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        address: String(data.address || ''),
        town: String(data.town || ''),
        fulfillment: data.fulfillment === 'delivery' ? 'delivery' : 'pickup',
        paymentMethod: data.paymentMethod || 'Cash on Delivery',
        items: Array.isArray(data.items) ? data.items : [],
        subtotal: Number(data.subtotal || 0),
        shippingFee: Number(data.shippingFee || 0),
        total: Number(data.total || 0),
        status: (data.status as OrderStatus) || 'Pending',
        createdAtLabel: data.createdAt?.toDate
          ? data.createdAt.toDate().toLocaleString('en-LK')
          : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminServiceBookings(): Promise<ServiceBookingRecord[]> {
  const path = 'serviceBookings';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        bookingRef: String(data.bookingRef || d.id),
        customerUid: String(data.customerUid || 'guest'),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        vehicleCategory: data.vehicleCategory || 'Bike',
        vehicleModel: String(data.vehicleModel || ''),
        plateOrChassis: data.plateOrChassis ? String(data.plateOrChassis) : undefined,
        serviceType: String(data.serviceType || ''),
        preferredDate: String(data.preferredDate || ''),
        timeSlot: String(data.timeSlot || ''),
        notes: data.notes ? String(data.notes) : undefined,
        status: (data.status as OrderStatus) || 'Pending',
        createdAtLabel: data.createdAt?.toDate
          ? data.createdAt.toDate().toLocaleString('en-LK')
          : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminEnquiries(): Promise<QuoteEnquiryRecord[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        refCode: String(data.refCode || d.id),
        customerUid: String(data.customerUid || 'guest'),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        area: String(data.area || ''),
        selectedModel: String(data.selectedModel || ''),
        enquiryType: data.enquiryType || 'Leasing Plan',
        notes: data.notes ? String(data.notes) : undefined,
        status: (data.status as EnquiryStatus) || 'Pending',
        createdAtLabel: data.createdAt?.toDate
          ? data.createdAt.toDate().toLocaleString('en-LK')
          : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusInCloud(id: string, status: OrderStatus): Promise<void> {
  const path = `orders/${id}`;
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateServiceBookingStatusInCloud(
  id: string,
  status: OrderStatus,
): Promise<void> {
  const path = `serviceBookings/${id}`;
  try {
    await updateDoc(doc(db, 'serviceBookings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEnquiryStatusInCloud(
  id: string,
  status: EnquiryStatus,
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function generateVehicleBookingRef(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-2);
  return `TM-VB-${stamp}${rand}`;
}

export async function createVehicleBookingInCloud(
  booking: Omit<VehicleBookingRecord, 'id' | 'customerUid' | 'status' | 'createdAtLabel'>,
): Promise<string> {
  const docId = makeSafeId(`vb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `vehicleBookings/${docId}`;
  const customerUid = auth.currentUser?.uid || 'guest';
  const priceNumeric = Math.max(0, Math.min(100_000_000, Math.round(Number(booking.priceNumeric || 0))));
  const cleanNotes = String(booking.notes || '').trim().slice(0, 400);

  try {
    await setDoc(doc(db, 'vehicleBookings', docId), {
      bookingRef: String(booking.bookingRef).trim().slice(0, 30),
      customerUid,
      vehicleId: makeSafeId(String(booking.vehicleId || 'vehicle')),
      vehicleName: String(booking.vehicleName || 'TVS Vehicle').trim().slice(0, 140),
      vehicleSku: String(booking.vehicleSku || 'TVS').trim().slice(0, 40),
      variant: String(booking.variant || 'Standard').trim().slice(0, 60),
      priceNumeric,
      availability: booking.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
      customerName: String(booking.customerName).trim().slice(0, 120),
      phone: String(booking.phone).trim().slice(0, 25),
      town: String(booking.town).trim().slice(0, 80),
      paymentType: booking.paymentType,
      preferredDate: String(booking.preferredDate).trim().slice(0, 20),
      timeSlot: String(booking.timeSlot).trim().slice(0, 30),
      ...(cleanNotes ? { notes: cleanNotes } : {}),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVehicleBookingStatusInCloud(
  id: string,
  status: VehicleBookingStatus,
): Promise<void> {
  const safeId = makeSafeId(id);
  const path = `vehicleBookings/${safeId}`;
  try {
    await updateDoc(doc(db, 'vehicleBookings', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVehicleBookingFromCloud(id: string): Promise<void> {
  const safeId = makeSafeId(id);
  const path = `vehicleBookings/${safeId}`;
  try {
    await deleteDoc(doc(db, 'vehicleBookings', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function notifyBookingAlertApi(
  booking: Omit<VehicleBookingRecord, 'id' | 'customerUid' | 'status' | 'createdAtLabel'>,
): Promise<{ sent: boolean; configured: boolean }> {
  try {
    const res = await fetch('/api/booking-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingRef: booking.bookingRef,
        vehicleName: booking.vehicleName,
        vehicleSku: booking.vehicleSku,
        variant: booking.variant,
        priceNumeric: booking.priceNumeric,
        availability: booking.availability,
        customerName: booking.customerName,
        phone: booking.phone,
        town: booking.town,
        paymentType: booking.paymentType,
        preferredDate: booking.preferredDate,
        timeSlot: booking.timeSlot,
        notes: booking.notes || '',
      }),
    });
    if (!res.ok) return { sent: false, configured: true };
    const data = (await res.json()) as { sent?: boolean; configured?: boolean };
    return {
      sent: Boolean(data.sent),
      configured: data.configured !== false,
    };
  } catch {
    return { sent: false, configured: false };
  }
}
