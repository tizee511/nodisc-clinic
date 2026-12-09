import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppointmentSubmission,
  CampaignBookingRecord,
  CartItem,
  CustomerProfile,
  DepartmentId,
  LoyaltyTransaction,
  MedicationReminder,
  OrderRecord,
  PrescriptionSubmission,
  StoryComment,
} from '../types/clinic';
import { useLanguage } from './LanguageContext';
import { useDataStore } from './DataStoreContext';

const CART_STORAGE_KEY = 'nodisc_cart_v1';
const WISHLIST_STORAGE_KEY = 'nodisc_wishlist_v1';
const CURRENCY_STORAGE_KEY = 'nodisc_currency_v1';
const PROFILE_STORAGE_KEY = 'nodisc_customer_profile_v1';
const LOYALTY_STORAGE_KEY = 'nodisc_loyalty_v1';
const WALLET_STORAGE_KEY = 'nodisc_wallet_v1';
const REMINDERS_STORAGE_KEY = 'nodisc_med_reminders_v1';

export const LOYALTY_POINT_EARN_DIVISOR_YER = 500;
export const LOYALTY_POINT_VALUE_YER = 15;
export const LOYALTY_MIN_REDEEM_POINTS = 50;

export function calculateProductLoyaltyPoints(priceYER: number): number {
  return Math.max(1, Math.floor(priceYER / LOYALTY_POINT_EARN_DIVISOR_YER));
}

interface BookingPrefill {
  departmentId?: DepartmentId | '';
  specializationId?: string;
  branchId?: string;
  serviceId?: string;
  doctorId?: string;
  fromSourceLabel?: string;
}

export interface StoreCoupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotalYER: number;
  titleAr: string;
  titleEn: string;
}

export const STORE_COUPONS: StoreCoupon[] = [
  {
    code: 'NODISC20',
    type: 'percent',
    value: 20,
    minSubtotalYER: 10000,
    titleAr: 'خصم 20% على المستلزمات والمشدات الطبية',
    titleEn: '20% off orthopedic supports & store items',
  },
  {
    code: 'SPINE5000',
    type: 'fixed',
    value: 5000,
    minSubtotalYER: 20000,
    titleAr: 'خصم 5,000 ر.ي لأجهزة التأهيل والطلبات الكبيرة',
    titleEn: '5,000 YER off rehabilitation devices & orders',
  },
  {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotalYER: 0,
    titleAr: 'خصم 10% للطلبات من متجر صيدلية نوديسك',
    titleEn: '10% welcome discount at NODISC Pharmacy',
  },
];

const DEFAULT_LOYALTY_HISTORY: LoyaltyTransaction[] = [
  {
    id: 'LOY-WELCOME',
    type: 'bonus',
    points: 120,
    descriptionAr: 'نقاط ترحيبية للانضمام إلى برنامج ولاء صيدلية نوديسك',
    descriptionEn: 'Welcome bonus for joining NODISC Pharmacy Loyalty',
    timestamp: '2026-11-01 09:00',
  },
];

const DEFAULT_REMINDERS: MedicationReminder[] = [
  {
    id: 'REM-DEFAULT-1',
    medicationName: 'فيتامين الأعصاب المركب B1-B6-B12',
    dosageNote: 'قرص واحد بعد وجبة الإفطار',
    times: ['09:00'],
    active: true,
    createdAt: '2026-11-15',
  },
];

interface ClinicContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotalYER: number;
  appliedCoupon: StoreCoupon | null;
  couponDiscountYER: number;
  applyCoupon: (rawCode: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  addToCart: (productId: string, quantity: number, selectedOption?: string) => { ok: boolean; message?: string };
  updateCartQuantity: (productId: string, selectedOption: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, selectedOption?: string) => void;
  clearCart: () => void;

  wishlist: string[];
  wishlistCount: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;

  currencyCode: string;
  setCurrencyCode: (code: string) => void;
  formatPrice: (amountYER: number) => string;

  // Smart Pharmacy Store Features: Profile, Loyalty Points, Wallet, Reminders, Order Tracking
  customerProfile: CustomerProfile;
  updateCustomerProfile: (next: CustomerProfile) => void;
  clearCustomerProfile: () => void;

  loyaltyPoints: number;
  loyaltyHistory: LoyaltyTransaction[];
  redeemPointsEnabled: boolean;
  toggleRedeemPoints: () => void;
  pointsToRedeem: number;
  loyaltyDiscountYER: number;
  cartEarnablePoints: number;

  walletBalanceYER: number;
  useWalletEnabled: boolean;
  toggleUseWallet: () => void;
  topUpWallet: (amountYER: number) => void;

  medicationReminders: MedicationReminder[];
  addMedicationReminder: (input: {
    medicationName: string;
    dosageNote: string;
    times: string[];
    productId?: string;
  }) => void;
  toggleReminderActive: (id: string) => void;
  markReminderTakenToday: (id: string) => void;
  deleteMedicationReminder: (id: string) => void;

  allOrders: OrderRecord[];
  reorderFromOrder: (order: OrderRecord) => number;
  completeOrderRewards: (args: {
    orderNumber: string;
    earnedPoints: number;
    redeemedPoints: number;
    walletUsedYER: number;
  }) => void;

  bookingPrefill: BookingPrefill;
  setBookingPrefill: (prefill: BookingPrefill) => void;
  clearBookingPrefill: () => void;

  lastAppointment: AppointmentSubmission | null;
  setLastAppointment: (app: AppointmentSubmission | null) => void;

  campaignExtraBookings: Record<string, number>;
  registerCampaignBooking: (record: Omit<CampaignBookingRecord, 'status'>) => { ok: boolean; error?: string };
  campaignBookings: CampaignBookingRecord[];

  pendingStoryComments: Record<string, StoryComment[]>;
  addStoryCommentForReview: (storyId: string, comment: StoryComment) => void;

  lastOrder: OrderRecord | null;
  setLastOrder: (order: OrderRecord | null) => void;

  lastPrescription: PrescriptionSubmission | null;
  setLastPrescription: (sub: PrescriptionSubmission | null) => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const store = useDataStore();
  const liveConfig = store.siteConfigState;
  const liveProducts = store.products;

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === 'string');
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  const [currencyCode, setCurrencyCodeState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved && saved in liveConfig.currency.exchangeRatesFromYER) {
        return saved;
      }
    } catch {
      // ignore
    }
    return liveConfig.currency.code;
  });

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            fullName: String(parsed.fullName || ''),
            phone: String(parsed.phone || ''),
            governorate: String(parsed.governorate || 'صنعاء'),
            address: String(parsed.address || ''),
            email: String(parsed.email || ''),
          };
        }
      }
    } catch {
      // ignore
    }
    return {
      fullName: '',
      phone: '',
      governorate: 'صنعاء',
      address: '',
      email: '',
    };
  });

  const [loyaltyState, setLoyaltyState] = useState<{
    points: number;
    history: LoyaltyTransaction[];
  }>(() => {
    try {
      const raw = localStorage.getItem(LOYALTY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.points === 'number' && Array.isArray(parsed.history)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return {
      points: 120,
      history: DEFAULT_LOYALTY_HISTORY,
    };
  });

  const [walletBalanceYER, setWalletBalanceYER] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(WALLET_STORAGE_KEY);
      if (raw !== null) {
        const num = Number(raw);
        if (!Number.isNaN(num) && num >= 0) return num;
      }
    } catch {
      // ignore
    }
    return 2500;
  });

  const [medicationReminders, setMedicationReminders] = useState<MedicationReminder[]>(() => {
    try {
      const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_REMINDERS;
  });

  const [redeemPointsEnabled, setRedeemPointsEnabled] = useState(false);
  const [useWalletEnabled, setUseWalletEnabled] = useState(false);

  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});
  const [lastAppointment, setLastAppointmentState] = useState<AppointmentSubmission | null>(null);
  const [pendingStoryComments, setPendingStoryComments] = useState<Record<string, StoryComment[]>>({});
  const [lastOrder, setLastOrderState] = useState<OrderRecord | null>(null);
  const [lastPrescription, setLastPrescriptionState] = useState<PrescriptionSubmission | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(customerProfile));
    } catch {
      // ignore
    }
  }, [customerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(LOYALTY_STORAGE_KEY, JSON.stringify(loyaltyState));
    } catch {
      // ignore
    }
  }, [loyaltyState]);

  useEffect(() => {
    try {
      localStorage.setItem(WALLET_STORAGE_KEY, String(walletBalanceYER));
    } catch {
      // ignore
    }
  }, [walletBalanceYER]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(medicationReminders));
    } catch {
      // ignore
    }
  }, [medicationReminders]);

  const setCurrencyCode = (code: string) => {
    if (code in liveConfig.currency.exchangeRatesFromYER) {
      setCurrencyCodeState(code);
      try {
        localStorage.setItem(CURRENCY_STORAGE_KEY, code);
      } catch {
        // ignore
      }
    }
  };

  const formatPrice = (amountYER: number): string => {
    const rateInfo = liveConfig.currency.exchangeRatesFromYER[currencyCode] || {
      symbol: liveConfig.currency.symbolAr,
      rate: 1,
    };
    const converted = amountYER * rateInfo.rate;
    const formatted =
      currencyCode === 'YER'
        ? Math.round(converted).toLocaleString('en-US')
        : converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const symbol = currencyCode === 'YER' && lang === 'en' ? 'YER' : rateInfo.symbol;
    return `${formatted} ${symbol}`;
  };

  const getAvailableQty = (productId: string) => {
    const p = liveProducts.find((x) => x.id === productId);
    if (!p || !p.inStock || p.visible === false) return 0;
    return Math.max(0, p.stockQty - (p.reservedQty || 0));
  };

  const addToCart = (
    productId: string,
    quantity: number,
    selectedOption?: string
  ): { ok: boolean; message?: string } => {
    const avail = getAvailableQty(productId);
    if (avail <= 0) {
      return {
        ok: false,
        message:
          lang === 'ar'
            ? 'هذا المنتج غير متوفر حاليًا في بيانات المخزون.'
            : 'This product is currently out of stock.',
      };
    }

    const existing = cart.find(
      (item) => item.productId === productId && item.selectedOption === selectedOption
    );
    const currentQty = existing ? existing.quantity : 0;
    const targetQty = currentQty + quantity;

    if (targetQty > avail) {
      return {
        ok: false,
        message:
          lang === 'ar'
            ? `الحد المتاح حاليًا لهذا المنتج هو ${avail} وحدة فقط.`
            : `Only ${avail} available units in demo stock.`,
      };
    }

    setCart((prev) => {
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.selectedOption === selectedOption
            ? { ...item, quantity: targetQty }
            : item
        );
      }
      return [...prev, { productId, selectedOption, quantity }];
    });

    return { ok: true };
  };

  const updateCartQuantity = (
    productId: string,
    selectedOption: string | undefined,
    quantity: number
  ) => {
    const avail = getAvailableQty(productId);
    if (quantity <= 0 || avail <= 0) {
      removeFromCart(productId, selectedOption);
      return;
    }

    const clampedQty = Math.min(quantity, avail);
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.selectedOption === selectedOption
          ? { ...item, quantity: clampedQty }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, selectedOption?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.selectedOption === selectedOption)
      )
    );
  };

  const clearCart = () => setCart([]);

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const toggleWishlist = (productId: string): boolean => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [productId, ...prev]
    );
    return !exists;
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
  };

  const clearWishlist = () => setWishlist([]);

  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  const wishlistCount = wishlist.filter((id) =>
    liveProducts.some((p) => p.id === id && p.visible !== false)
  ).length;

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalYER = cart.reduce((acc, item) => {
    const prod = liveProducts.find((p) => p.id === item.productId);
    return acc + (prod ? prod.priceYER * item.quantity : 0);
  }, 0);

  const matchedCoupon = appliedCouponCode
    ? STORE_COUPONS.find((c) => c.code === appliedCouponCode) || null
    : null;

  const appliedCoupon =
    matchedCoupon && cartSubtotalYER >= matchedCoupon.minSubtotalYER ? matchedCoupon : null;

  const couponDiscountYER = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((cartSubtotalYER * appliedCoupon.value) / 100)
      : Math.min(cartSubtotalYER, appliedCoupon.value)
    : 0;

  const subtotalAfterCoupon = Math.max(0, cartSubtotalYER - couponDiscountYER);
  const canRedeemLoyalty =
    loyaltyState.points >= LOYALTY_MIN_REDEEM_POINTS && subtotalAfterCoupon > 0;
  const maxRedeemablePointsBySubtotal = Math.floor(subtotalAfterCoupon / LOYALTY_POINT_VALUE_YER);
  const pointsToRedeem =
    redeemPointsEnabled && canRedeemLoyalty
      ? Math.min(loyaltyState.points, maxRedeemablePointsBySubtotal)
      : 0;
  const loyaltyDiscountYER = pointsToRedeem * LOYALTY_POINT_VALUE_YER;

  const cartEarnablePoints =
    cartSubtotalYER > 0 ? calculateProductLoyaltyPoints(Math.max(0, subtotalAfterCoupon - loyaltyDiscountYER)) : 0;

  const toggleRedeemPoints = () => {
    setRedeemPointsEnabled((prev) => !prev);
  };

  const toggleUseWallet = () => {
    setUseWalletEnabled((prev) => !prev);
  };

  const topUpWallet = (amountYER: number) => {
    if (amountYER <= 0) return;
    setWalletBalanceYER((prev) => prev + amountYER);
  };

  const updateCustomerProfile = (next: CustomerProfile) => {
    setCustomerProfile(next);
  };

  const clearCustomerProfile = () => {
    setCustomerProfile({
      fullName: '',
      phone: '',
      governorate: 'صنعاء',
      address: '',
      email: '',
    });
  };

  const addMedicationReminder = (input: {
    medicationName: string;
    dosageNote: string;
    times: string[];
    productId?: string;
  }) => {
    const cleanTimes = input.times.map((x) => x.trim()).filter(Boolean);
    const nextItem: MedicationReminder = {
      id: `REM-${Date.now().toString().slice(-6)}`,
      medicationName: input.medicationName.trim(),
      dosageNote: input.dosageNote.trim(),
      times: cleanTimes.length > 0 ? cleanTimes : ['09:00'],
      productId: input.productId,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setMedicationReminders((prev) => [nextItem, ...prev]);
  };

  const toggleReminderActive = (id: string) => {
    setMedicationReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const markReminderTakenToday = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setMedicationReminders((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, lastTakenDate: r.lastTakenDate === today ? undefined : today } : r
      )
    );
  };

  const deleteMedicationReminder = (id: string) => {
    setMedicationReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const completeOrderRewards = ({
    orderNumber,
    earnedPoints,
    redeemedPoints,
    walletUsedYER,
  }: {
    orderNumber: string;
    earnedPoints: number;
    redeemedPoints: number;
    walletUsedYER: number;
  }) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setLoyaltyState((prev) => {
      let nextPoints = prev.points;
      const nextHistory = [...prev.history];
      if (redeemedPoints > 0) {
        nextPoints = Math.max(0, nextPoints - redeemedPoints);
        nextHistory.unshift({
          id: `LOY-RED-${Date.now().toString().slice(-5)}`,
          type: 'redeem',
          points: -redeemedPoints,
          descriptionAr: `استبدال نقاط خصم للطلب ${orderNumber}`,
          descriptionEn: `Redeemed points on order ${orderNumber}`,
          orderNumber,
          timestamp: nowStr,
        });
      }
      if (earnedPoints > 0) {
        nextPoints += earnedPoints;
        nextHistory.unshift({
          id: `LOY-EARN-${Date.now().toString().slice(-5)}`,
          type: 'earn',
          points: earnedPoints,
          descriptionAr: `نقاط مكتسبة من الطلب ${orderNumber}`,
          descriptionEn: `Earned loyalty points from order ${orderNumber}`,
          orderNumber,
          timestamp: nowStr,
        });
      }
      return {
        points: nextPoints,
        history: nextHistory.slice(0, 30),
      };
    });

    if (walletUsedYER > 0) {
      setWalletBalanceYER((prev) => Math.max(0, prev - walletUsedYER));
    }

    setRedeemPointsEnabled(false);
    setUseWalletEnabled(false);
  };

  const reorderFromOrder = (order: OrderRecord): number => {
    let addedCount = 0;
    order.items.forEach((item) => {
      const res = addToCart(item.productId, item.quantity, item.option);
      if (res.ok) addedCount += 1;
    });
    return addedCount;
  };

  const applyCoupon = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return {
        ok: false,
        message: lang === 'ar' ? 'يرجى إدخال رمز الكوبون.' : 'Please enter a coupon code.',
      };
    }
    const found = STORE_COUPONS.find((c) => c.code === code);
    if (!found) {
      return {
        ok: false,
        message:
          lang === 'ar'
            ? 'كود الخصم غير صحيح أو منتهي الصلاحية.'
            : 'Invalid or expired coupon code.',
      };
    }
    if (cartSubtotalYER < found.minSubtotalYER) {
      return {
        ok: false,
        message:
          lang === 'ar'
            ? `يتطلب هذا الكوبون حدًا أدنى للطلب بقيمة ${formatPrice(found.minSubtotalYER)}.`
            : `This coupon requires a minimum order of ${formatPrice(found.minSubtotalYER)}.`,
      };
    }
    setAppliedCouponCode(found.code);
    return {
      ok: true,
      message: lang === 'ar' ? `تم تفعيل الكوبون: ${found.titleAr}` : `Applied: ${found.titleEn}`,
    };
  };

  const clearCoupon = () => setAppliedCouponCode(null);

  const clearCartWithCoupon = () => {
    clearCart();
    setAppliedCouponCode(null);
    setRedeemPointsEnabled(false);
    setUseWalletEnabled(false);
  };

  const setLastAppointment = (app: AppointmentSubmission | null) => {
    setLastAppointmentState(app);
    if (app) {
      const exists = store.appointments.some((a) => a.referenceId === app.referenceId);
      if (!exists) {
        store.addAppointment(app);
      }
    }
  };

  const registerCampaignBooking = (record: Omit<CampaignBookingRecord, 'status'>) => {
    return store.addCampaignBooking({ ...record, status: 'confirmed' });
  };

  const addStoryCommentForReview = (storyId: string, comment: StoryComment) => {
    store.addStoryComment(storyId, comment);
    setPendingStoryComments((prev) => ({
      ...prev,
      [storyId]: [comment, ...(prev[storyId] || [])],
    }));
  };

  const setLastOrder = (order: OrderRecord | null) => {
    setLastOrderState(order);
    if (order) {
      const exists = store.orders.some((o) => o.orderNumber === order.orderNumber);
      if (!exists) {
        store.addOrder(order);
      }
    }
  };

  const setLastPrescription = (sub: PrescriptionSubmission | null) => {
    setLastPrescriptionState(sub);
    if (sub) {
      const exists = store.prescriptions.some((r) => r.referenceId === sub.referenceId);
      if (!exists) {
        store.addPrescription(sub);
      }
    }
  };

  return (
    <ClinicContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotalYER,
        appliedCoupon,
        couponDiscountYER,
        applyCoupon,
        clearCoupon,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart: clearCartWithCoupon,
        wishlist,
        wishlistCount,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        currencyCode,
        setCurrencyCode,
        formatPrice,
        customerProfile,
        updateCustomerProfile,
        clearCustomerProfile,
        loyaltyPoints: loyaltyState.points,
        loyaltyHistory: loyaltyState.history,
        redeemPointsEnabled,
        toggleRedeemPoints,
        pointsToRedeem,
        loyaltyDiscountYER,
        cartEarnablePoints,
        walletBalanceYER,
        useWalletEnabled,
        toggleUseWallet,
        topUpWallet,
        medicationReminders,
        addMedicationReminder,
        toggleReminderActive,
        markReminderTakenToday,
        deleteMedicationReminder,
        allOrders: store.orders,
        reorderFromOrder,
        completeOrderRewards,
        bookingPrefill,
        setBookingPrefill,
        clearBookingPrefill: () => setBookingPrefill({}),
        lastAppointment,
        setLastAppointment,
        campaignExtraBookings: {},
        registerCampaignBooking,
        campaignBookings: store.campaignBookings,
        pendingStoryComments,
        addStoryCommentForReview,
        lastOrder,
        setLastOrder,
        lastPrescription,
        setLastPrescription,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
};
