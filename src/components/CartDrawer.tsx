import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { buildWhatsAppUrl, formatLkr } from '../data/showroomData';
import { createOrderInCloud } from '../services/firestoreService';
import { CartItem, ContactConfig, Language, SiteSettings } from '../types/showroom';
import { VehicleImage } from './VehicleImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  contact: ContactConfig;
  siteSettings?: SiteSettings;
  language: Language;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';
type FulfillmentMethod = 'pickup' | 'delivery';
type PaymentMethod = 'Cash on Delivery' | 'Bank Transfer' | 'Vehicle Leasing Plan';

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  town: string;
  fulfillment: FulfillmentMethod;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  contact,
  siteSettings = DEFAULT_SITE_SETTINGS,
  language,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('pickup');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [town, setTown] = useState('Kantale');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && items.length > 0) {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const hasVehicles = items.some((item) => item.isVehicle);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeDeliveryThreshold = siteSettings.commerce.freeDeliveryThreshold ?? 15000;
  const standardFee = siteSettings.commerce.courierFee ?? 450;
  const showroomAddress = language === 'si' ? siteSettings.brand.addressSi : siteSettings.brand.addressEn;
  const shippingFee =
    fulfillment === 'pickup' || hasVehicles || subtotal >= freeDeliveryThreshold || subtotal === 0
      ? 0
      : standardFee;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanTown = town.trim();

    if (cleanName.length < 2) {
      setError(
        language === 'si' ? 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.' : 'Please enter your full name.',
      );
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setError(
        language === 'si'
          ? 'කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.'
          : 'Please enter a valid Sri Lankan mobile number.',
      );
      return;
    }
    if (fulfillment === 'delivery' && cleanAddress.length < 5) {
      setError(
        language === 'si'
          ? 'කරුණාකර බෙදාහැරීමේ ලිපිනය ඇතුළත් කරන්න.'
          : 'Please enter your delivery address.',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    const orderNumber = `TTM-${String(Date.now()).slice(-4)}`;
    const snapshotItems = [...items];

    try {
      await createOrderInCloud({
        orderNumber,
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress || showroomAddress,
        town: cleanTown || 'Kantale',
        fulfillment,
        paymentMethod,
        items: snapshotItems,
        subtotal,
        shippingFee,
        total,
      });

      setConfirmedOrder({
        orderNumber,
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress || showroomAddress,
        town: cleanTown || 'Kantale',
        fulfillment,
        paymentMethod,
        items: snapshotItems,
        subtotal,
        shippingFee,
        total,
      });
      onClearCart();
      setStep('confirmed');
    } catch {
      setError(
        language === 'si'
          ? 'ඇණවුම සුරැකීමේ දෝෂයක් ඇතිවිය. කරුණාකර නැවත උත්සාහ කරන්න.'
          : 'Could not save order right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const buildOrderWhatsApp = (order: ConfirmedOrder) => {
    const lines = order.items
      .map(
        (item) =>
          `- ${item.name} (${item.variant}) x${item.quantity} = ${formatLkr(
            item.unitPrice * item.quantity,
          )}`,
      )
      .join('\n');

    return buildWhatsAppUrl(
      contact.wa,
      `New Order #${order.orderNumber} - THARANGA TVS MOTORS\nCustomer: ${order.customerName}\nPhone: ${order.phone}\nFulfillment: ${
        order.fulfillment === 'pickup' ? 'Kantale Showroom Pickup' : 'Islandwide Delivery'
      }\nAddress: ${order.address}, ${order.town}\nPayment: ${order.paymentMethod}\n\nItems:\n${lines}\n\nTotal: ${formatLkr(
        order.total,
      )}`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#061c42]/65 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white border-l border-blue-200 text-[#0b2545] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="p-1.5 -ml-1.5 text-[#33557a] hover:text-[#0052cc] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#0052cc]" />
            <h2 className="font-sans text-lg font-bold text-[#0b2545] tracking-tight">
              {step === 'cart'
                ? language === 'si'
                  ? 'ඔබේ බෑගය'
                  : 'Your Shopping Bag'
                : step === 'checkout'
                  ? language === 'si'
                    ? 'ඇණවුම් විස්තර'
                    : 'Checkout Details'
                  : language === 'si'
                    ? 'ඇණවුම තහවුරුයි'
                    : 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0b2545] grid place-items-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-5">
              <div className="bg-[#eff6ff] border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0052cc] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0052cc]">
                    Order #{confirmedOrder.orderNumber} Saved
                  </p>
                  <p className="text-xs text-[#33557a] mt-1 leading-relaxed">
                    {language === 'si'
                      ? 'ඔබේ ඇණවුම කන්තලේ ශෝරූම් පද්ධතියට සුරැකිණි. පහතින් WhatsApp මගින්ද රිසිට්පත යවන්න.'
                      : 'Saved to our Kantale Showroom system. Send your receipt to our WhatsApp desk for fast dispatch or vehicle reservation confirmation.'}
                  </p>
                </div>
              </div>

              <div className="bg-[#f8fbff] border border-blue-100 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#47688c]">Customer</span>
                  <span className="font-bold text-[#0b2545]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#47688c]">Mobile</span>
                  <span className="font-bold text-[#0b2545] tabular-nums">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#47688c]">Fulfillment</span>
                  <span className="font-bold text-[#0b2545]">
                    {confirmedOrder.fulfillment === 'pickup'
                      ? 'Kantale Showroom Pickup'
                      : 'Islandwide Delivery'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#47688c]">Payment Method</span>
                  <span className="font-bold text-[#0b2545]">{confirmedOrder.paymentMethod}</span>
                </div>

                <div className="border-t border-blue-100 pt-3 space-y-2">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between gap-3">
                      <span className="text-[#33557a]">
                        {item.name} ({item.variant}) × {item.quantity}
                      </span>
                      <span className="font-bold text-[#0b2545] tabular-nums shrink-0">
                        {formatLkr(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-blue-200 pt-3 flex justify-between text-sm font-extrabold text-[#0052cc] tabular-nums">
                  <span>Order Total</span>
                  <span>{formatLkr(confirmedOrder.total)}</span>
                </div>
              </div>

              <a
                href={buildOrderWhatsApp(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(37,211,102,0.3)] transition-all hover:-translate-y-0.5"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                Send Order Receipt on WhatsApp
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 px-4 border border-blue-200 hover:border-[#0052cc] text-[#0b2545] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 text-[#0052cc] grid place-items-center mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-[#0b2545]">
                {language === 'si' ? 'ඔබේ බෑගය හිස්ය' : 'Your Bag is Empty'}
              </h3>
              <p className="text-xs text-[#47688c] max-w-xs mt-1.5 mb-6 leading-relaxed">
                {language === 'si'
                  ? 'TVS බයික්, ස්කූටර්, TAFE ට්‍රැක්ටර් හෝ නියම අමතර කොටස් බෑගයට එක් කරන්න.'
                  : 'Add TVS motorbikes, scooters, TAFE tractors, or genuine maintenance kits to reserve stock or order with Cash on Delivery.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#0052cc] hover:bg-[#003d99] text-white px-6 py-3 text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer"
              >
                {language === 'si' ? 'කාණ්ඩ බලන්න' : 'Browse Categories'}
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => {
                const isCutout = item.imageStyle === 'cutout';
                return (
                  <div
                    key={item.key}
                    className="flex gap-3.5 pb-4 border-b border-blue-100 items-start"
                  >
                    <div
                      className={`w-20 h-20 rounded-lg shrink-0 flex items-center justify-center overflow-hidden border border-blue-100 ${
                        isCutout ? 'bg-white p-1.5' : 'bg-[#eff6ff]'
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

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#0b2545] leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-[#47688c] mt-0.5">
                            {item.variant} · {item.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#47688c] hover:text-[#0052cc] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-3">
                        <div className="inline-flex items-center bg-[#f3f7fc] border border-blue-200 rounded-full">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 grid place-items-center text-[#33557a] hover:text-[#0052cc] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums text-[#0b2545]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 grid place-items-center text-[#33557a] hover:text-[#0052cc] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-[#0052cc] tabular-nums">
                          {formatLkr(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[#0b2545] mb-2">
                  Fulfillment Option
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                      fulfillment === 'pickup'
                        ? 'border-[#0052cc] bg-[#eff6ff] text-[#0b2545]'
                        : 'border-blue-200 bg-white text-[#47688c]'
                    }`}
                  >
                    <span className="font-bold block">Showroom Pickup</span>
                    <span className="text-[11px] text-[#47688c]">Kantale (Free)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                      fulfillment === 'delivery'
                        ? 'border-[#0052cc] bg-[#eff6ff] text-[#0b2545]'
                        : 'border-blue-200 bg-white text-[#47688c]'
                    }`}
                  >
                    <span className="font-bold block">Islandwide Delivery</span>
                    <span className="text-[11px] text-[#47688c]">
                      {shippingFee === 0 ? 'Free Shipping' : `${formatLkr(standardFee)} Courier`}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="co-payment" className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                  Payment Method
                </label>
                <select
                  id="co-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                >
                  <option value="Cash on Delivery">Cash on Delivery / Showroom Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Vehicle Leasing Plan">Vehicle Leasing Plan</option>
                </select>
              </div>

              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                />
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                  Mobile Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+94 7X XXX XXXX"
                  className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="co-address" className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                  {fulfillment === 'pickup' ? 'Residential Address (For Invoice)' : 'Delivery Address'}
                </label>
                <input
                  id="co-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                  className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                />
              </div>

              <div>
                <label htmlFor="co-town" className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                  Town / Postal Area
                </label>
                <input
                  id="co-town"
                  type="text"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  placeholder="Kantale"
                  className="w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-sm text-[#0b2545]"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-blue-100 bg-[#f3f7fc] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#47688c] tabular-nums">
                <span>Subtotal</span>
                <span>{formatLkr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#47688c] tabular-nums">
                <span>{fulfillment === 'pickup' ? 'Showroom Pickup' : 'Delivery'}</span>
                <span>{shippingFee === 0 ? 'Free' : formatLkr(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#0b2545] pt-2 border-t border-blue-200 tabular-nums">
                <span>Estimated Total</span>
                <span className="text-[#0052cc]">{formatLkr(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 px-4 bg-[#0052cc] hover:bg-[#003d99] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
              >
                {language === 'si' ? 'ඇණවුම සම්පූර්ණ කරන්න' : 'Proceed to Checkout'}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full py-3.5 px-4 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Confirm Order · {formatLkr(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
