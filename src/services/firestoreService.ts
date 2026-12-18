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
import { formatLkr } from '../data/showroomData';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  ContactConfig,
  CustomerReviewRecord,
  EnquiryStatus,
  FirestoreOrderRecord,
  OrderStatus,
  QuoteEnquiryRecord,
  ServiceBookingRecord,
  ShowroomCategoryRecord,
  Vehicle,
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

  return {
    id: safeId,
    sku: String(vehicle.sku || `TTM-${Date.now().toString().slice(-4)}`).trim().slice(0, 40),
    name: String(vehicle.name || 'Showroom Model').trim().slice(0, 140),
    type: String(vehicle.type || 'Bike').trim().slice(0, 60),
    brand: String(vehicle.brand || 'TVS').trim().slice(0, 60),
    price: formatLkr(priceNumeric),
    priceNumeric,
    availability: vehicle.availability === 'Pre-Order' ? 'Pre-Order' : 'In Stock',
    isVehicle: Boolean(vehicle.isVehicle),
    variants: cleanVariants.length > 0 ? cleanVariants : ['Standard'],
    image: String(vehicle.image || '').trim().slice(0, 300000),
    imageStyle: vehicle.imageStyle === 'cutout' ? 'cutout' : 'scene',
    summary: String(vehicle.summary || 'Available at Tharanga TVS Motors, Kantale.')
      .trim()
      .slice(0, 600),
    highlights: Array.isArray(vehicle.highlights)
      ? vehicle.highlights.slice(0, 10).map((h) => String(h).trim().slice(0, 140)).filter(Boolean)
      : [],
    specs: {
      engine: String(vehicle.specs?.engine || 'Standard Spec').trim().slice(0, 100),
      transmission: String(vehicle.specs?.transmission || 'Standard').trim().slice(0, 100),
      keyFeature: String(vehicle.specs?.keyFeature || 'Authorized Stock').trim().slice(0, 120),
      warranty: String(vehicle.specs?.warranty || 'Manufacturer Warranty').trim().slice(0, 100),
    },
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
  const safeId = makeSafeId(vehicleId);
  const path = `catalog/${safeId}`;
  try {
    await deleteDoc(doc(db, 'catalog', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCatalogToCloud(starterVehicles: Vehicle[]): Promise<void> {
  const path = 'catalog';
  try {
    const batch = writeBatch(db);
    for (const vehicle of starterVehicles.slice(0, 50)) {
      const payload = sanitizeCatalogDoc(vehicle);
      batch.set(doc(db, 'catalog', payload.id), payload);
    }
    await batch.commit();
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
