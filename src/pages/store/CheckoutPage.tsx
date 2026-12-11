import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Layers,
  Loader2,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Tag,
  Truck,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  calculateProductLoyaltyPoints,
  LOYALTY_MIN_REDEEM_POINTS,
  LOYALTY_POINT_VALUE_YER,
  useClinic,
} from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { WalletBrandIcon } from '../../components/PaymentMethodIcons';
import { WizardStepper } from '../../components/WizardStepper';
import { OrderRecord } from '../../types/clinic';
import { CustomSelect } from '../../components/ui/select';
import { CitySelect } from '../../shared/components/forms';

type CheckoutStep = 1 | 2 | 3 | 4;

function extractAccountNumber(hint: string): string {
  const match = hint.match(/\d{6,}/);
  return match ? match[0] : hint;
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, isRTL, t, products, localizedConfig } = useLanguage();
  const {
    cart,
    cartSubtotalYER,
    appliedCoupon,
    couponDiscountYER,
    applyCoupon,
    clearCoupon,
    customerProfile,
    loyaltyPoints,
    redeemPointsEnabled,
    toggleRedeemPoints,
    pointsToRedeem,
    loyaltyDiscountYER,
    walletBalanceYER,
    useWalletEnabled,
    toggleUseWallet,
    completeOrderRewards,
    currencyCode,
    formatPrice,
    clearCart,
    setLastOrder,
  } = useClinic();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentStep, setCurrentStep] = useState<CheckoutStep>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<CheckoutStep>(1);

  // Step 1: Fulfillment
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');

  // Step 2: Recipient (prefilled from customer profile when saved)
  const [customerName, setCustomerName] = useState(customerProfile.fullName || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [city, setCity] = useState(customerProfile.governorate || '');
  const [address, setAddress] = useState(customerProfile.address || '');
  const [notes, setNotes] = useState('');

  // Step 3: Payment
  const networks = localizedConfig.payment.ePaymentNetworks;
  const [paymentMode, setPaymentMode] = useState<'cod' | 'epayment' | 'split'>('cod');
  const [selectedNetwork, setSelectedNetwork] = useState(networks[0]?.id || 'kuraimi');

  useEffect(() => {
    if (networks.length > 0 && !networks.some((n) => n.id === selectedNetwork)) {
      setSelectedNetwork(networks[0].id);
    }
  }, [networks, selectedNetwork]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentSenderName, setPaymentSenderName] = useState('');
  const [paymentReceiptName, setPaymentReceiptName] = useState('');
  const [confirmLaterViaWhatsapp, setConfirmLaterViaWhatsapp] = useState(false);

  const deliveryFee =
    deliveryMethod === 'pickup' || cartSubtotalYER >= localizedConfig.payment.freeDeliveryThresholdYER
      ? 0
      : localizedConfig.payment.deliveryFeeYER;

  const paymentFee =
    paymentMode === 'cod'
      ? localizedConfig.payment.codFeeYER
      : localizedConfig.payment.ePaymentFeeYER;

  const preWalletTotalYER =
    Math.max(0, cartSubtotalYER - couponDiscountYER - loyaltyDiscountYER) + deliveryFee + paymentFee;
  const walletDeductionYER = useWalletEnabled ? Math.min(walletBalanceYER, preWalletTotalYER) : 0;
  const totalYER = Math.max(0, preWalletTotalYER - walletDeductionYER);
  const earnedOrderPoints =
    cartSubtotalYER > 0
      ? calculateProductLoyaltyPoints(
          Math.max(0, cartSubtotalYER - couponDiscountYER - loyaltyDiscountYER)
        )
      : 0;

  const freeDeliveryThreshold = localizedConfig.payment.freeDeliveryThresholdYER;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotalYER);
  const freeDeliveryProgress = Math.min(100, Math.round((cartSubtotalYER / freeDeliveryThreshold) * 100));

  const [splitMethod1, setSplitMethod1] = useState(localizedConfig.payment.codLabel);
  const [splitAmount1, setSplitAmount1] = useState<string>(String(Math.floor(totalYER / 2)));
  const [splitMethod2, setSplitMethod2] = useState(networks[0]?.name || '');
  const [splitAmount2, setSplitAmount2] = useState<string>(
    String(totalYER - Math.floor(totalYER / 2))
  );

  // Sync split labels if language changes
  useEffect(() => {
    setSplitMethod1((prev) => {
      if (prev === 'نقدًا عند التسليم' || prev === 'Cash on Delivery') {
        return localizedConfig.payment.codLabel;
      }
      return prev;
    });
    if (networks[0] && !networks.some((n) => n.name === splitMethod2) && splitMethod2 !== localizedConfig.payment.codLabel) {
      setSplitMethod2(networks[0].name);
    }
  }, [localizedConfig.payment.codLabel, networks, splitMethod2]);

  // Keep split amounts balanced automatically when delivery fee / total changes
  useEffect(() => {
    const a1 = Number(splitAmount1) || 0;
    if (a1 >= 0 && a1 <= totalYER) {
      setSplitAmount2(String(totalYER - a1));
    } else {
      const half = Math.floor(totalYER / 2);
      setSplitAmount1(String(half));
      setSplitAmount2(String(totalYER - half));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalYER]);

  const [simulateFail, setSimulateFail] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#292933] dark:text-[#F8FAFC]">
          {t('store.cart.emptyTitle')}
        </h1>
        <Link
          to="/store"
          className="nodsec-btn-teal inline-flex px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap"
        >
          {t('store.cart.browseStore')}
        </Link>
      </div>
    );
  }

  const activeNetworkObj = networks.find((n) => n.id === selectedNetwork) || networks[0];
  const activeAccountNumber = activeNetworkObj ? extractAccountNumber(activeNetworkObj.accountHint) : '';

  const num1 = Number(splitAmount1) || 0;
  const num2 = Number(splitAmount2) || 0;
  const splitSum = num1 + num2;
  const splitRemaining = totalYER - splitSum;

  const splitElectronicNetwork =
    networks.find((n) => n.name === splitMethod2) ||
    networks.find((n) => n.name === splitMethod1) ||
    null;

  const splitHasElectronic =
    splitMethod1 !== localizedConfig.payment.codLabel ||
    splitMethod2 !== localizedConfig.payment.codLabel;

  // Live stock availability check control
  const stockIssues = cart.filter((item) => {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) return true;
    const available = prod.stockQty - (prod.reservedQty || 0);
    return !prod.inStock || available < item.quantity;
  });
  const isStockVerified = stockIssues.length === 0;

  const handleCopyAccount = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    }
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentReceiptName(file.name);
      setConfirmLaterViaWhatsapp(false);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.epaymentProof;
        return copy;
      });
    }
  };

  const handleAutoBalanceSplit = () => {
    const remaining = Math.max(0, totalYER - num1);
    setSplitAmount2(String(remaining));
  };

  const applySplitPreset = (firstAmount: number) => {
    const clamped = Math.min(totalYER, Math.max(0, firstAmount));
    setSplitAmount1(String(clamped));
    setSplitAmount2(String(totalYER - clamped));
  };

  const hasElectronicProof =
    paymentReference.trim().length >= 3 ||
    Boolean(paymentReceiptName) ||
    confirmLaterViaWhatsapp;

  const validateStep = (step: CheckoutStep): boolean => {
    const nextErrors: Record<string, string> = {};

    if (step === 2) {
      if (customerName.trim().length < 3) nextErrors.customerName = t('booking.errors.nameRequired');
      if (phone.replace(/\D/g, '').length < 7) nextErrors.phone = t('booking.errors.phoneRequired');
      if (deliveryMethod === 'delivery' && address.trim().length < 5) {
        nextErrors.address = t('store.checkout.errors.addressRequired');
      }
    } else if (step === 3) {
      if (paymentMode === 'epayment') {
        if (!hasElectronicProof) {
          nextErrors.epaymentProof = t('store.checkout.errors.epaymentProofRequired');
        }
      } else if (paymentMode === 'split') {
        if (splitMethod1 === splitMethod2) {
          nextErrors.split = t('store.checkout.errors.splitDuplicateMethod');
        } else if (num1 <= 0 || num2 <= 0) {
          nextErrors.split = t('store.checkout.errors.splitPositiveRequired');
        } else if (Math.abs(splitRemaining) > 0.01) {
          nextErrors.split = t('store.checkout.splitMismatch');
        }
        if (splitHasElectronic && !hasElectronicProof) {
          nextErrors.epaymentProof = t('store.checkout.errors.epaymentProofRequired');
        }
      }
    } else if (step === 4) {
      if (!isStockVerified) {
        nextErrors.stock = t('store.checkout.wizard.stockCheckFail');
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goToNextStep = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < 4) {
      const next = (currentStep + 1) as CheckoutStep;
      setCurrentStep(next);
      setMaxReachedStep((prev) => (next > prev ? next : prev));
      setErrors({});
      setSubmitError('');
    }
  };

  const goToPrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as CheckoutStep);
      setErrors({});
      setSubmitError('');
    }
  };

  const jumpToStep = (target: CheckoutStep) => {
    if (target <= maxReachedStep || target < currentStep) {
      setCurrentStep(target);
      setErrors({});
      setSubmitError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    for (const s of [1, 2, 3, 4] as CheckoutStep[]) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        return;
      }
    }

    setIsSubmitting(true);

    setTimeout(() => {
      if (simulateFail) {
        setIsSubmitting(false);
        setSubmitError(t('store.checkout.paymentFailedError'));
        return;
      }

      const order: OrderRecord = {
        orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        customerName: customerName.trim(),
        phone: phone.trim(),
        deliveryMethod,
        address:
          deliveryMethod === 'delivery'
            ? city && !address.includes(city)
              ? `${city} — ${address.trim()}`
              : address.trim()
            : undefined,
        notes: notes.trim() || undefined,
        paymentMode,
        paymentNetwork: paymentMode === 'epayment' ? activeNetworkObj?.name : undefined,
        paymentAccountHint:
          paymentMode === 'epayment'
            ? activeNetworkObj?.accountHint
            : paymentMode === 'split' && splitElectronicNetwork
              ? splitElectronicNetwork.accountHint
              : undefined,
        paymentReference:
          paymentMode !== 'cod' && paymentReference.trim()
            ? paymentReference.trim()
            : paymentMode !== 'cod' && confirmLaterViaWhatsapp
              ? lang === 'ar'
                ? 'سيتم التأكيد عبر واتساب'
                : 'Confirm via WhatsApp'
              : undefined,
        paymentSenderName: paymentMode !== 'cod' ? paymentSenderName.trim() || undefined : undefined,
        paymentReceiptName: paymentMode !== 'cod' ? paymentReceiptName || undefined : undefined,
        splitDetails:
          paymentMode === 'split'
            ? {
                method1: splitMethod1,
                amount1: num1,
                method2: splitMethod2,
                amount2: num2,
              }
            : undefined,
        items: cart
          .map((c) => {
            const p = products.find((item) => item.id === c.productId);
            if (!p) return null;
            return {
              productId: p.id,
              name: p.name,
              unit: p.unit,
              option: c.selectedOption,
              quantity: c.quantity,
              unitPrice: p.priceYER,
              categoryId: p.categoryId,
              mainSectionId: p.mainSectionId,
              supplier: p.supplier,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null),
        subtotal: cartSubtotalYER,
        discountYER: couponDiscountYER > 0 ? couponDiscountYER : undefined,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        deliveryFee,
        paymentFee,
        total: totalYER,
        earnedPoints: earnedOrderPoints,
        redeemedPoints: pointsToRedeem > 0 ? pointsToRedeem : undefined,
        loyaltyDiscountYER: loyaltyDiscountYER > 0 ? loyaltyDiscountYER : undefined,
        walletDeductionYER: walletDeductionYER > 0 ? walletDeductionYER : undefined,
        fulfillmentStatus: 'pending_review',
        stockReserved: false,
      };

      setLastOrder(order);
      completeOrderRewards({
        orderNumber: order.orderNumber,
        earnedPoints: earnedOrderPoints,
        redeemedPoints: pointsToRedeem,
        walletUsedYER: walletDeductionYER,
      });
      clearCart();
      setIsSubmitting(false);
      navigate('/store/order-result');
    }, 550);
  };

  const codLabel =
    deliveryMethod === 'pickup'
      ? lang === 'ar'
        ? 'الدفع نقدًا في صيدلية المركز'
        : 'Pay Cash at Clinic Pharmacy'
      : t('store.checkout.cod');

  const stepsMeta: { step: CheckoutStep; label: string }[] = [
    { step: 1, label: t('store.checkout.wizard.steps.delivery') },
    { step: 2, label: t('store.checkout.wizard.steps.recipient') },
    { step: 3, label: t('store.checkout.wizard.steps.payment') },
    { step: 4, label: t('store.checkout.wizard.steps.review') },
  ];

  const NextArrow = isRTL ? ArrowLeft : ArrowRight;
  const PrevArrow = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.store'), to: '/store' },
            { label: t('store.cart.title'), to: '/store/cart' },
            { label: t('store.checkout.title') },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC]">
            {t('store.checkout.title')}
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#475467] dark:text-[#CBD5E1] bg-[#ECF8F1] dark:bg-[#006464]/25 border border-[#6CBE45]/35 dark:border-[#6CBE45]/40 px-3 py-1.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-[#006464] dark:text-[#ACEC98]" />
            <span>
              {lang === 'ar'
                ? 'وسائل دفع محلية مرنة ومعتمدة لدى نوديسك كلينك'
                : 'Flexible local payment methods verified by NODISC Clinic'}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] shadow-xs overflow-hidden">
          {/* 4-Step Checkout Stepper Header */}
          <WizardStepper
            variant="store"
            steps={stepsMeta}
            currentStep={currentStep}
            maxReachedStep={maxReachedStep}
            isStepCompleted={(step) => step < currentStep}
            onStepClick={jumpToStep}
            counterLabel={t('store.checkout.wizard.stepCounter')
              .replace('{{current}}', String(currentStep))
              .replace('{{total}}', '4')}
          />

          <div className="p-5 sm:p-8 space-y-6">
            {submitError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-300 text-sm flex items-start gap-2.5"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* STEP 1: FULFILLMENT METHOD */}
              {currentStep === 1 && (
                <motion.div
                  key="chk-step-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h2 className="font-display font-bold text-xl text-[#292933] dark:text-[#F8FAFC]">
                      {t('store.checkout.wizard.step1Title')}
                    </h2>
                    <p className="text-sm text-[#475467] dark:text-[#CBD5E1] leading-relaxed">
                      {t('store.checkout.wizard.step1Subtitle')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('delivery')}
                      aria-pressed={deliveryMethod === 'delivery'}
                      className={`text-start p-5 sm:p-6 rounded-2xl border-2 transition-all flex flex-col gap-3 cursor-pointer ${
                        deliveryMethod === 'delivery'
                          ? 'border-[#006464] dark:border-[#6CBE45] bg-[#ECF8F1]/60 dark:bg-[#006464]/20 shadow-sm ring-2 ring-[#6CBE45]/25'
                          : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:border-[#6CBE45]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`w-12 h-12 rounded-xl inline-flex items-center justify-center ${
                            deliveryMethod === 'delivery'
                              ? 'bg-[#006464] text-white'
                              : 'bg-[#F7F8FA] dark:bg-[#1B202C] text-[#006464] dark:text-[#ACEC98]'
                          }`}
                        >
                          <Truck className="w-6 h-6" />
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 inline-flex items-center justify-center ${
                            deliveryMethod === 'delivery'
                              ? 'border-[#006464] dark:border-[#6CBE45] bg-[#006464] dark:bg-[#6CBE45] text-white'
                              : 'border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C]'
                          }`}
                        >
                          {deliveryMethod === 'delivery' && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="block font-display font-bold text-base sm:text-lg text-[#292933] dark:text-[#F8FAFC]">
                          {t('store.checkout.deliveryHome')}
                        </span>
                        <span className="block text-xs sm:text-sm text-[#475467] dark:text-[#CBD5E1] tabular-nums">
                          {cartSubtotalYER >= freeDeliveryThreshold
                            ? t('store.cart.freeDelivery')
                            : `${formatPrice(localizedConfig.payment.deliveryFeeYER)} (${
                                lang === 'ar' ? 'مجاني فوق' : 'Free over'
                              } ${formatPrice(freeDeliveryThreshold)})`}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('pickup')}
                      aria-pressed={deliveryMethod === 'pickup'}
                      className={`text-start p-5 sm:p-6 rounded-2xl border-2 transition-all flex flex-col gap-3 cursor-pointer ${
                        deliveryMethod === 'pickup'
                          ? 'border-[#006464] dark:border-[#6CBE45] bg-[#ECF8F1]/60 dark:bg-[#006464]/20 shadow-sm ring-2 ring-[#6CBE45]/25'
                          : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:border-[#6CBE45]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`w-12 h-12 rounded-xl inline-flex items-center justify-center ${
                            deliveryMethod === 'pickup'
                              ? 'bg-[#006464] text-white'
                              : 'bg-[#F7F8FA] dark:bg-[#1B202C] text-[#006464] dark:text-[#ACEC98]'
                          }`}
                        >
                          <Building2 className="w-6 h-6" />
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 inline-flex items-center justify-center ${
                            deliveryMethod === 'pickup'
                              ? 'border-[#006464] dark:border-[#6CBE45] bg-[#006464] dark:bg-[#6CBE45] text-white'
                              : 'border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C]'
                          }`}
                        >
                          {deliveryMethod === 'pickup' && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="block font-display font-bold text-base sm:text-lg text-[#292933] dark:text-[#F8FAFC]">
                          {t('store.checkout.deliveryPickup')}
                        </span>
                        <span className="block text-xs sm:text-sm font-semibold text-[#039D55] dark:text-[#ACEC98]">
                          {t('store.checkout.freeLabel')}
                        </span>
                      </div>
                    </button>
                  </div>

                  {deliveryMethod === 'pickup' && (
                    <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] text-xs sm:text-sm text-[#475467] dark:text-[#CBD5E1] flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#006464] dark:text-[#ACEC98] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <strong className="text-[#292933] dark:text-[#F8FAFC] block">
                          {lang === 'ar' ? 'موقع الاستلام المباشر:' : 'Clinic Pickup Location:'}
                        </strong>
                        <span>{localizedConfig.contact.address}</span>
                        <span className="block text-xs text-[#667085] dark:text-[#94A3B8]">
                          {localizedConfig.contact.landmark}
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: RECIPIENT & ADDRESS */}
              {currentStep === 2 && (
                <motion.div
                  key="chk-step-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h2 className="font-display font-bold text-xl text-[#292933] dark:text-[#F8FAFC]">
                      {t('store.checkout.wizard.step2Title')}
                    </h2>
                    <p className="text-sm text-[#475467] dark:text-[#CBD5E1]">
                      {t('store.checkout.wizard.step2Subtitle')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="chk-name" className="block text-sm font-semibold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                        {t('booking.fields.patientName')} *
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (errors.customerName) {
                            setErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.customerName;
                              return copy;
                            });
                          }
                        }}
                        placeholder={lang === 'ar' ? 'الاسم الكامل للمستلم' : 'Recipient full name'}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45] ${
                          errors.customerName ? 'border-red-500' : 'border-[#D0D5DD] dark:border-[#2C3344]'
                        }`}
                      />
                      {errors.customerName && (
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.customerName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="chk-phone" className="block text-sm font-semibold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                        {t('booking.fields.phone')} *
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.phone;
                              return copy;
                            });
                          }
                        }}
                        placeholder="+967 77..."
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm tabular-nums bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45] ${
                          errors.phone ? 'border-red-500' : 'border-[#D0D5DD] dark:border-[#2C3344]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {deliveryMethod === 'delivery' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-4">
                        <CitySelect
                          variant="store"
                          size="md"
                          label={lang === 'ar' ? 'المدينة (اختياري)' : 'City (Optional)'}
                          value={city}
                          onChange={setCity}
                          clearable
                        />
                      </div>
                      <div className="sm:col-span-8">
                        <label htmlFor="chk-address" className="block text-sm font-semibold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                          {t('store.checkout.address')} *
                        </label>
                        <input
                          id="chk-address"
                          type="text"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            if (errors.address) {
                              setErrors((prev) => {
                                const copy = { ...prev };
                                delete copy.address;
                                return copy;
                              });
                            }
                          }}
                          placeholder={
                            lang === 'ar'
                              ? 'مثال: شارع حدة – جوار...'
                              : 'e.g., Hadda St. – Near...'
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45] ${
                            errors.address ? 'border-red-500' : 'border-[#D0D5DD] dark:border-[#2C3344]'
                          }`}
                        />
                        {errors.address && (
                          <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.address}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] text-xs text-[#475467] dark:text-[#CBD5E1] flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#006464] dark:text-[#ACEC98] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-[#292933] dark:text-[#F8FAFC] block">
                          {lang === 'ar' ? 'عنوان الاستلام المباشر:' : 'Clinic Pickup Address:'}
                        </strong>
                        <span>{localizedConfig.contact.address}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="chk-notes" className="block text-sm font-semibold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                      {t('booking.fields.notes')}
                    </label>
                    <textarea
                      id="chk-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] text-sm bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45]"
                    />
                  </div>
                </motion.div>
              )}

              {/* STEP 3: PAYMENT METHOD & VERIFICATION */}
              {currentStep === 3 && (
                <motion.div
                  key="chk-step-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                      <h2 className="font-display font-bold text-xl text-[#292933] dark:text-[#F8FAFC]">
                        {t('store.checkout.wizard.step3Title')}
                      </h2>
                      <p className="text-sm text-[#475467] dark:text-[#CBD5E1]">
                        {t('store.checkout.wizard.step3Subtitle')}
                      </p>
                    </div>
                    <span className="text-xs text-[#475467] dark:text-[#CBD5E1] tabular-nums bg-[#ECF8F1] dark:bg-[#006464]/25 px-3 py-1.5 rounded-lg border border-[#6CBE45]/35 dark:border-[#6CBE45]/40">
                      {lang === 'ar' ? 'الإجمالي المستحق:' : 'Amount due:'}{' '}
                      <strong className="text-[#006464] dark:text-[#ACEC98]">{formatPrice(totalYER)}</strong>
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* Option A: Cash on Delivery / Pickup */}
                    <label
                      className={`block p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        paymentMode === 'cod'
                          ? 'border-[#006464] dark:border-[#6CBE45] bg-[#ECF8F1]/60 dark:bg-[#006464]/20'
                          : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:border-[#6CBE45]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paymentMode"
                            checked={paymentMode === 'cod'}
                            onChange={() => {
                              setPaymentMode('cod');
                              setErrors({});
                            }}
                            className="mt-1 accent-[#006464]"
                          />
                          <div className="space-y-1">
                            <span className="font-semibold text-sm text-[#292933] dark:text-[#F8FAFC] flex items-center gap-2">
                              <Banknote className="w-4 h-4 text-[#006464] dark:text-[#ACEC98]" />
                              <span>{codLabel}</span>
                            </span>
                            <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                              {deliveryMethod === 'pickup'
                                ? lang === 'ar'
                                  ? 'ادفع نقدًا عند استلام طلبك من صيدلية نوديسك كلينك.'
                                  : 'Pay in cash when picking up your order at NODISC Clinic Pharmacy.'
                                : lang === 'ar'
                                  ? 'ادفع نقدًا للمندوب بعد فحص الطلب والتأكد من استلامه.'
                                  : 'Pay in cash to the courier upon receiving your order.'}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#039D55] dark:text-[#ACEC98] shrink-0 tabular-nums">
                          {localizedConfig.payment.codFeeYER > 0
                            ? `+${formatPrice(localizedConfig.payment.codFeeYER)}`
                            : t('store.checkout.freeLabel')}
                        </span>
                      </div>
                    </label>

                    {/* Option B: Electronic Payment (Yemeni Wallets & Banks) */}
                    <div
                      className={`rounded-xl border-2 transition-colors ${
                        paymentMode === 'epayment'
                          ? 'border-[#006464] dark:border-[#6CBE45] bg-[#ECF8F1]/45 dark:bg-[#006464]/15'
                          : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:border-[#6CBE45]/60'
                      }`}
                    >
                      <label className="p-4 cursor-pointer flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paymentMode"
                            checked={paymentMode === 'epayment'}
                            onChange={() => {
                              setPaymentMode('epayment');
                              setErrors({});
                            }}
                            className="mt-1 accent-[#006464]"
                          />
                          <div className="space-y-1">
                            <span className="font-semibold text-sm text-[#292933] dark:text-[#F8FAFC] flex items-center gap-2">
                              <Wallet className="w-4 h-4 text-[#006464] dark:text-[#ACEC98]" />
                              <span>{t('store.checkout.epayment')}</span>
                            </span>
                            <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                              {lang === 'ar'
                                ? 'التحويل المباشر عبر الكريمي حاسب، محفظة جوالي، جيب، ون كاش، أو فلوسك.'
                                : 'Direct transfer via Al-Kuraimi Hasib, Jawali, Jeeb, OneCash, or Flousak.'}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#039D55] dark:text-[#ACEC98] shrink-0 tabular-nums">
                          {localizedConfig.payment.ePaymentFeeYER > 0
                            ? `+${formatPrice(localizedConfig.payment.ePaymentFeeYER)}`
                            : t('store.checkout.freeLabel')}
                        </span>
                      </label>

                      {paymentMode === 'epayment' && (
                        <div className="px-4 pb-5 pt-3 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-5">
                          {/* Sub-step 1: Select Wallet Card */}
                          <div className="space-y-2.5">
                            <span className="block text-xs font-semibold text-[#292933] dark:text-[#F8FAFC]">
                              1. {t('store.checkout.selectNetwork')}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {networks.map((net) => {
                                const acct = extractAccountNumber(net.accountHint);
                                const isSelected = selectedNetwork === net.id;
                                return (
                                  <button
                                    key={net.id}
                                    type="button"
                                    onClick={() => setSelectedNetwork(net.id)}
                                    className={`text-start p-3 rounded-lg border transition-all flex items-center justify-between gap-2.5 ${
                                      isSelected
                                        ? 'border-[#006464] dark:border-[#6CBE45] bg-white dark:bg-[#1B202C] ring-1 ring-[#6CBE45]/40'
                                        : 'border-[#EAECF0] dark:border-[#2C3344] bg-white/85 dark:bg-[#1B202C]/70 hover:border-[#6CBE45]/60'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <WalletBrandIcon
                                        id={net.id}
                                        size="sm"
                                        logoUrl={net.logoUrl}
                                        name={net.name}
                                      />
                                      <div className="min-w-0 space-y-0.5">
                                        <span className="text-xs font-bold text-[#292933] dark:text-[#F8FAFC] block truncate">
                                          {net.name}
                                        </span>
                                        <span
                                          className="text-[11px] font-mono text-[#006464] dark:text-[#ACEC98] block tabular-nums"
                                          dir="ltr"
                                        >
                                          {acct}
                                        </span>
                                      </div>
                                    </div>
                                    {isSelected && (
                                      <CheckCircle2 className="w-4 h-4 text-[#039D55] dark:text-[#6CBE45] shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Sub-step 2: Account & Transfer Amount Card */}
                          {activeNetworkObj && (
                            <div className="bg-white dark:bg-[#1B202C] rounded-xl border border-[#EAECF0] dark:border-[#2C3344] p-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAECF0] dark:border-[#2C3344]">
                                <div className="flex items-center gap-2.5">
                                  <WalletBrandIcon
                                    id={activeNetworkObj.id}
                                    size="md"
                                    logoUrl={activeNetworkObj.logoUrl}
                                    name={activeNetworkObj.name}
                                  />
                                  <div>
                                    <span className="text-[11px] text-[#667085] dark:text-[#94A3B8] block">
                                      2.{' '}
                                      {lang === 'ar'
                                        ? 'حوّل المبلغ إلى الحساب التالي:'
                                        : 'Transfer total amount to:'}
                                    </span>
                                    <strong className="text-sm text-[#292933] dark:text-[#F8FAFC]">
                                      {activeNetworkObj.name}
                                    </strong>
                                  </div>
                                </div>
                                <div className="text-end">
                                  <span className="text-[11px] text-[#667085] dark:text-[#94A3B8] block">
                                    {lang === 'ar' ? 'المبلغ المطلوب تحويله' : 'Transfer Amount'}
                                  </span>
                                  <span className="text-sm font-bold text-[#006464] dark:text-[#ACEC98] tabular-nums">
                                    {formatPrice(totalYER)}
                                    {currencyCode !== 'YER' && (
                                      <span className="text-xs text-[#667085] dark:text-[#94A3B8] ms-1.5">
                                        ({totalYER.toLocaleString('en-US')} ر.ي)
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F8FA] dark:bg-[#141720] rounded-lg p-3 border border-[#EAECF0] dark:border-[#2C3344]">
                                <div className="min-w-0">
                                  <span className="text-[11px] text-[#667085] dark:text-[#94A3B8] block">
                                    {activeNetworkObj.accountHint}
                                  </span>
                                  <span
                                    className="font-mono font-bold text-base text-[#292933] dark:text-[#F8FAFC] tabular-nums block mt-0.5"
                                    dir="ltr"
                                  >
                                    {activeAccountNumber}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyAccount(activeAccountNumber, activeNetworkObj.id)
                                  }
                                  className="px-3 py-1.5 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] hover:border-[#006464] dark:hover:border-[#6CBE45] text-xs font-semibold text-[#292933] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 transition-colors shrink-0"
                                >
                                  {copiedId === activeNetworkObj.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#039D55] dark:text-[#6CBE45]" />
                                      <span className="text-[#039D55] dark:text-[#ACEC98]">
                                        {t('store.checkout.copiedAccount')}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5 text-[#006464] dark:text-[#ACEC98]" />
                                      <span>{t('store.checkout.copyAccount')}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Sub-step 3: Verification Control */}
                          <div className="space-y-3 bg-white dark:bg-[#1B202C] rounded-xl border border-[#EAECF0] dark:border-[#2C3344] p-4">
                            <div className="space-y-0.5">
                              <span className="block text-xs font-bold text-[#292933] dark:text-[#F8FAFC]">
                                3. {t('store.checkout.wizard.verifyRequiredTitle')}
                              </span>
                              <p className="text-[11px] text-[#667085] dark:text-[#94A3B8]">
                                {t('store.checkout.wizard.verifyRequiredHint')}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label
                                  htmlFor="chk-ref"
                                  className="block text-xs font-medium text-[#475467] dark:text-[#CBD5E1] mb-1"
                                >
                                  {t('store.checkout.transferRefLabel')}
                                </label>
                                <input
                                  id="chk-ref"
                                  type="text"
                                  dir="ltr"
                                  value={paymentReference}
                                  onChange={(e) => {
                                    setPaymentReference(e.target.value);
                                    if (e.target.value.trim()) setConfirmLaterViaWhatsapp(false);
                                    if (errors.epaymentProof) {
                                      setErrors((prev) => {
                                        const copy = { ...prev };
                                        delete copy.epaymentProof;
                                        return copy;
                                      });
                                    }
                                  }}
                                  placeholder={t('store.checkout.transferRefPlaceholder')}
                                  className="w-full px-3 py-2 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-xs font-mono focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="chk-sender"
                                  className="block text-xs font-medium text-[#475467] dark:text-[#CBD5E1] mb-1"
                                >
                                  {t('store.checkout.transferSenderLabel')}
                                </label>
                                <input
                                  id="chk-sender"
                                  type="text"
                                  value={paymentSenderName}
                                  onChange={(e) => setPaymentSenderName(e.target.value)}
                                  placeholder={
                                    lang === 'ar'
                                      ? 'اسم صاحب الحساب أو رقمه'
                                      : 'Account holder or phone'
                                  }
                                  className="w-full px-3 py-2 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-xs focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45]"
                                />
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <div>
                                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#006464] dark:hover:border-[#6CBE45] bg-[#F7F8FA] dark:bg-[#141720] hover:bg-white dark:hover:bg-[#1B202C] text-xs font-medium text-[#292933] dark:text-[#CBD5E1] cursor-pointer transition-colors">
                                  <Upload className="w-3.5 h-3.5 text-[#006464] dark:text-[#ACEC98]" />
                                  <span>{t('store.checkout.transferReceiptLabel')}</span>
                                  <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    onChange={handleReceiptChange}
                                    className="sr-only"
                                  />
                                </label>
                                {paymentReceiptName && (
                                  <div className="inline-flex items-center gap-1.5 ms-2 text-xs text-[#039D55] dark:text-[#ACEC98] font-medium">
                                    <FileText className="w-3.5 h-3.5" />
                                    <span className="max-w-[160px] truncate">{paymentReceiptName}</span>
                                    <button
                                      type="button"
                                      onClick={() => setPaymentReceiptName('')}
                                      aria-label={t('common.cancel')}
                                      className="text-[#667085] hover:text-red-600"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <label className="inline-flex items-center gap-2 text-xs text-[#475467] dark:text-[#CBD5E1] cursor-pointer">
                                <input
                                  type="checkbox"
                                  className="accent-[#006464]"
                                  checked={confirmLaterViaWhatsapp}
                                  onChange={(e) => {
                                    setConfirmLaterViaWhatsapp(e.target.checked);
                                    if (e.target.checked && errors.epaymentProof) {
                                      setErrors((prev) => {
                                        const copy = { ...prev };
                                        delete copy.epaymentProof;
                                        return copy;
                                      });
                                    }
                                  }}
                                />
                                <span>
                                  {lang === 'ar'
                                    ? 'سأرسل إشعار التحويل عبر واتساب بعد تأكيد الطلب'
                                    : 'I will send receipt via WhatsApp after placing order'}
                                </span>
                              </label>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Option C: Split / Dual Payment */}
                    {localizedConfig.features.showDualPaymentPreview && (
                      <div
                        className={`rounded-xl border-2 transition-colors ${
                          paymentMode === 'split'
                            ? 'border-[#006464] dark:border-[#6CBE45] bg-[#ECF8F1]/45 dark:bg-[#006464]/15'
                            : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:border-[#6CBE45]/60'
                        }`}
                      >
                        <label className="p-4 cursor-pointer flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="paymentMode"
                              checked={paymentMode === 'split'}
                              onChange={() => {
                                setPaymentMode('split');
                                setErrors({});
                              }}
                              className="mt-1 accent-[#006464]"
                            />
                            <div className="space-y-1">
                              <span className="font-semibold text-sm text-[#292933] dark:text-[#F8FAFC] flex items-center gap-2">
                                <Layers className="w-4 h-4 text-[#006464] dark:text-[#ACEC98]" />
                                <span>{t('store.checkout.splitToggle')}</span>
                              </span>
                              <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                                {lang === 'ar'
                                  ? 'ادفع جزءًا مقدمًا عبر المحفظة الإلكترونية والباقي نقدًا عند الاستلام، أو قسّم المبلغ بين وسيلتين.'
                                  : 'Pay part via local wallet and the rest on delivery, or split across two wallets.'}
                              </p>
                            </div>
                          </div>
                        </label>

                        {paymentMode === 'split' && (
                          <div className="px-4 pb-5 pt-3 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-4">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-[#667085] dark:text-[#94A3B8]">
                                {lang === 'ar' ? 'توزيع سريع:' : 'Quick split:'}
                              </span>
                              <button
                                type="button"
                                onClick={() => applySplitPreset(Math.floor(totalYER / 2))}
                                className="px-2.5 py-1 rounded-md border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] hover:border-[#006464] dark:hover:border-[#6CBE45] text-[#292933] dark:text-[#CBD5E1] font-medium"
                              >
                                50% / 50%
                              </button>
                              {totalYER > 5000 && (
                                <button
                                  type="button"
                                  onClick={() => applySplitPreset(totalYER - 5000)}
                                  className="px-2.5 py-1 rounded-md border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] hover:border-[#006464] dark:hover:border-[#6CBE45] text-[#292933] dark:text-[#CBD5E1] font-medium tabular-nums"
                                >
                                  {lang === 'ar'
                                    ? 'عربون 5,000 ر.ي بالثانية'
                                    : '5,000 YER in second method'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={handleAutoBalanceSplit}
                                className="px-2.5 py-1 rounded-md bg-[#E9F5E3] dark:bg-[#006464]/35 hover:bg-[#6CBE45]/25 text-[#006464] dark:text-[#ACEC98] font-semibold"
                              >
                                {t('store.checkout.autoBalance')}
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="bg-white dark:bg-[#1B202C] p-3.5 rounded-lg border border-[#EAECF0] dark:border-[#2C3344] space-y-2">
                                <label className="block text-xs font-semibold text-[#292933] dark:text-[#F8FAFC]">
                                  {t('store.checkout.splitMethod1')} (YER)
                                </label>
                                <CustomSelect
                                  variant="store"
                                  ariaLabel={t('store.checkout.splitMethod1')}
                                  size="sm"
                                  mobileBottomSheet={false}
                                  value={splitMethod1}
                                  onChange={(val) => {
                                    setSplitMethod1(val);
                                    if (errors.split) {
                                      setErrors((prev) => {
                                        const copy = { ...prev };
                                        delete copy.split;
                                        return copy;
                                      });
                                    }
                                  }}
                                  options={[
                                    {
                                      value: localizedConfig.payment.codLabel,
                                      label: localizedConfig.payment.codLabel,
                                    },
                                    ...networks.map((n) => ({
                                      value: n.name,
                                      label: n.name,
                                    })),
                                  ]}
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={splitAmount1}
                                  onChange={(e) => setSplitAmount1(e.target.value)}
                                  className="w-full px-3 py-2 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] text-sm tabular-nums bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] font-semibold"
                                />
                              </div>

                              <div className="bg-white dark:bg-[#1B202C] p-3.5 rounded-lg border border-[#EAECF0] dark:border-[#2C3344] space-y-2">
                                <label className="block text-xs font-semibold text-[#292933] dark:text-[#F8FAFC]">
                                  {t('store.checkout.splitMethod2')} (YER)
                                </label>
                                <CustomSelect
                                  variant="store"
                                  ariaLabel={t('store.checkout.splitMethod2')}
                                  size="sm"
                                  mobileBottomSheet={false}
                                  value={splitMethod2}
                                  onChange={(val) => {
                                    setSplitMethod2(val);
                                    if (errors.split) {
                                      setErrors((prev) => {
                                        const copy = { ...prev };
                                        delete copy.split;
                                        return copy;
                                      });
                                    }
                                  }}
                                  options={[
                                    ...networks.map((n) => ({
                                      value: n.name,
                                      label: n.name,
                                    })),
                                    {
                                      value: localizedConfig.payment.codLabel,
                                      label: localizedConfig.payment.codLabel,
                                    },
                                  ]}
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={splitAmount2}
                                  onChange={(e) => setSplitAmount2(e.target.value)}
                                  className="w-full px-3 py-2 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] text-sm tabular-nums bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] font-semibold"
                                />
                              </div>
                            </div>

                            {splitElectronicNetwork && (
                              <div className="bg-white dark:bg-[#1B202C] rounded-lg border border-[#EAECF0] dark:border-[#2C3344] p-3.5 space-y-3 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div>
                                    <span className="text-[#667085] dark:text-[#94A3B8] block">
                                      {splitElectronicNetwork.name}
                                    </span>
                                    <span
                                      className="font-mono font-bold text-[#292933] dark:text-[#F8FAFC] tabular-nums"
                                      dir="ltr"
                                    >
                                      {extractAccountNumber(splitElectronicNetwork.accountHint)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                                    <input
                                      type="text"
                                      dir="ltr"
                                      value={paymentReference}
                                      onChange={(e) => {
                                        setPaymentReference(e.target.value);
                                        if (e.target.value.trim()) setConfirmLaterViaWhatsapp(false);
                                        if (errors.epaymentProof) {
                                          setErrors((prev) => {
                                            const copy = { ...prev };
                                            delete copy.epaymentProof;
                                            return copy;
                                          });
                                        }
                                      }}
                                      placeholder={t('store.checkout.transferRefPlaceholder')}
                                      className="px-2.5 py-1.5 rounded border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-xs font-mono w-full sm:w-44"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyAccount(
                                          extractAccountNumber(splitElectronicNetwork.accountHint),
                                          'split-acct'
                                        )
                                      }
                                      className="px-2.5 py-1.5 rounded border border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#006464] dark:hover:border-[#6CBE45] text-[#292933] dark:text-[#F8FAFC] text-xs font-semibold shrink-0"
                                    >
                                      {copiedId === 'split-acct'
                                        ? t('store.checkout.copiedAccount')
                                        : t('store.checkout.copyAccount')}
                                    </button>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAECF0] dark:border-[#2C3344]">
                                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#006464] dark:hover:border-[#6CBE45] bg-[#F7F8FA] dark:bg-[#141720] text-xs font-medium text-[#292933] dark:text-[#CBD5E1] cursor-pointer">
                                    <Upload className="w-3.5 h-3.5 text-[#006464] dark:text-[#ACEC98]" />
                                    <span>{paymentReceiptName || t('store.checkout.transferReceiptLabel')}</span>
                                    <input
                                      type="file"
                                      accept="image/*,.pdf"
                                      onChange={handleReceiptChange}
                                      className="sr-only"
                                    />
                                  </label>

                                  <label className="inline-flex items-center gap-1.5 text-xs text-[#475467] dark:text-[#CBD5E1] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      className="accent-[#006464]"
                                      checked={confirmLaterViaWhatsapp}
                                      onChange={(e) => {
                                        setConfirmLaterViaWhatsapp(e.target.checked);
                                        if (e.target.checked && errors.epaymentProof) {
                                          setErrors((prev) => {
                                            const copy = { ...prev };
                                            delete copy.epaymentProof;
                                            return copy;
                                          });
                                        }
                                      }}
                                    />
                                    <span>
                                      {lang === 'ar'
                                        ? 'إرسال الإشعار عبر واتساب'
                                        : 'Send receipt via WhatsApp'}
                                    </span>
                                  </label>
                                </div>
                              </div>
                            )}

                            <div className="p-3 rounded-lg bg-white dark:bg-[#1B202C] border border-[#EAECF0] dark:border-[#2C3344] text-xs flex flex-wrap justify-between items-center gap-2 tabular-nums">
                              <span className="text-[#475467] dark:text-[#CBD5E1]">
                                {t('store.checkout.splitSum')}:{' '}
                                <strong className="text-[#292933] dark:text-[#F8FAFC]">{formatPrice(splitSum)}</strong>
                              </span>
                              <span
                                className={
                                  Math.abs(splitRemaining) > 0.01
                                    ? 'text-red-600 dark:text-red-400 font-semibold'
                                    : 'text-[#039D55] dark:text-[#ACEC98] font-semibold'
                                }
                              >
                                {Math.abs(splitRemaining) <= 0.01
                                  ? lang === 'ar'
                                    ? 'المبلغ مطابق للإجمالي ✓'
                                    : 'Matched to order total ✓'
                                  : `${t('store.checkout.splitRemaining')}: ${formatPrice(splitRemaining)}`}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {errors.split && (
                    <p className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{errors.split}</span>
                    </p>
                  )}

                  {errors.epaymentProof && (
                    <p className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{errors.epaymentProof}</span>
                    </p>
                  )}
                </motion.div>
              )}

              {/* STEP 4: FINAL REVIEW & CONFIRM */}
              {currentStep === 4 && (
                <motion.div
                  key="chk-step-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h2 className="font-display font-bold text-xl text-[#292933] dark:text-[#F8FAFC]">
                      {t('store.checkout.wizard.step4Title')}
                    </h2>
                    <p className="text-sm text-[#475467] dark:text-[#CBD5E1]">
                      {t('store.checkout.wizard.step4Subtitle')}
                    </p>
                  </div>

                  {/* Stock Verification Control Banner */}
                  <div
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm flex items-center gap-2.5 ${
                      isStockVerified
                        ? 'bg-[#E9F5E3] dark:bg-[#006464]/25 border-[#6CBE45]/45 text-[#006464] dark:text-[#ACEC98]'
                        : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-300'
                    }`}
                  >
                    {isStockVerified ? (
                      <PackageCheck className="w-5 h-5 text-[#039D55] dark:text-[#6CBE45] shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                    <span className="font-medium">
                      {isStockVerified
                        ? t('store.checkout.wizard.stockCheckOk')
                        : t('store.checkout.wizard.stockCheckFail')}
                    </span>
                  </div>

                  {/* Structured Review Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Fulfillment & Recipient */}
                    <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] dark:border-[#2C3344] pb-2">
                        <span className="text-xs font-bold text-[#292933] dark:text-[#F8FAFC]">
                          {t('store.checkout.contactSection')}
                        </span>
                        <button
                          type="button"
                          onClick={() => jumpToStep(2)}
                          className="text-xs font-semibold text-[#006464] dark:text-[#ACEC98] hover:underline"
                        >
                          {t('store.checkout.wizard.editBtn')}
                        </button>
                      </div>
                      <dl className="space-y-1.5 text-xs">
                        <div>
                          <dt className="text-[#667085] dark:text-[#94A3B8]">{t('store.checkout.deliveryMethod')}</dt>
                          <dd className="font-semibold text-[#292933] dark:text-[#F8FAFC]">
                            {deliveryMethod === 'pickup'
                              ? t('store.checkout.deliveryPickup')
                              : t('store.checkout.deliveryHome')}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#667085] dark:text-[#94A3B8]">{t('booking.fields.patientName')}</dt>
                          <dd className="font-semibold text-[#292933] dark:text-[#F8FAFC]">{customerName}</dd>
                        </div>
                        <div>
                          <dt className="text-[#667085] dark:text-[#94A3B8]">{t('booking.fields.phone')}</dt>
                          <dd className="font-mono text-[#292933] dark:text-[#CBD5E1]" dir="ltr">
                            {phone}
                          </dd>
                        </div>
                        {deliveryMethod === 'delivery' && address && (
                          <div>
                            <dt className="text-[#667085] dark:text-[#94A3B8]">{t('store.checkout.address')}</dt>
                            <dd className="text-[#292933] dark:text-[#CBD5E1]">{address}</dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* Payment Recap */}
                    <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] dark:border-[#2C3344] pb-2">
                        <span className="text-xs font-bold text-[#292933] dark:text-[#F8FAFC]">
                          {t('store.checkout.paymentSection')}
                        </span>
                        <button
                          type="button"
                          onClick={() => jumpToStep(3)}
                          className="text-xs font-semibold text-[#006464] dark:text-[#ACEC98] hover:underline"
                        >
                          {t('store.checkout.wizard.editBtn')}
                        </button>
                      </div>
                      <dl className="space-y-1.5 text-xs">
                        <div>
                          <dt className="text-[#667085] dark:text-[#94A3B8]">{t('store.checkout.paymentSection')}</dt>
                          <dd className="font-semibold text-[#292933] dark:text-[#F8FAFC]">
                            {paymentMode === 'cod'
                              ? codLabel
                              : paymentMode === 'epayment'
                                ? activeNetworkObj?.name || t('store.checkout.epayment')
                                : t('store.checkout.splitToggle')}
                          </dd>
                        </div>
                        {paymentMode === 'split' && (
                          <div className="space-y-0.5 text-[#475467] dark:text-[#CBD5E1] tabular-nums">
                            <div>
                              {splitMethod1}: <strong>{formatPrice(num1)}</strong>
                            </div>
                            <div>
                              {splitMethod2}: <strong>{formatPrice(num2)}</strong>
                            </div>
                          </div>
                        )}
                        {paymentMode !== 'cod' && (
                          <div>
                            <dt className="text-[#667085] dark:text-[#94A3B8]">{t('store.checkout.transferRefLabel')}</dt>
                            <dd className="font-mono font-semibold text-[#006464] dark:text-[#ACEC98]">
                              {paymentReference.trim() ||
                                (paymentReceiptName
                                  ? paymentReceiptName
                                  : confirmLaterViaWhatsapp
                                    ? lang === 'ar'
                                      ? 'سيتم الإرسال عبر واتساب'
                                      : 'Confirm via WhatsApp'
                                    : '—')}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>

                  {/* Collection note & fail toggle */}
                  <div className="pt-2 border-t border-[#EAECF0] dark:border-[#2C3344] flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085] dark:text-[#94A3B8]">
                    <span>{localizedConfig.payment.collectionNote}</span>
                    <label className="inline-flex items-center gap-1.5 text-[#667085] dark:text-[#94A3B8] hover:text-red-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simulateFail}
                        onChange={(e) => setSimulateFail(e.target.checked)}
                      />
                      <span>{t('store.checkout.simulateFailToggle')}</span>
                    </label>
                  </div>

                  {/* Quick Policy Links Notice */}
                  <div className="rounded-xl bg-[#ECF8F1] dark:bg-[#006464]/20 border border-[#6CBE45]/35 dark:border-[#6CBE45]/40 px-4 py-3 text-xs text-[#475467] dark:text-[#CBD5E1] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>
                      {lang === 'ar'
                        ? 'بإتمام الطلب فإنك توافق على:'
                        : 'By placing this order, you agree to our:'}
                    </span>
                    <Link
                      to="/store/policies/shipping"
                      className="font-bold text-[#006464] dark:text-[#ACEC98] hover:underline underline"
                    >
                      {lang === 'ar' ? 'الشحن والتوصيل' : 'Shipping & Delivery'}
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link
                      to="/store/policies/returns"
                      className="font-bold text-[#006464] dark:text-[#ACEC98] hover:underline underline"
                    >
                      {lang === 'ar' ? 'الاستبدال والاسترجاع' : 'Returns & Exchanges'}
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link
                      to="/store/policies/privacy"
                      className="font-bold text-[#006464] dark:text-[#ACEC98] hover:underline underline"
                    >
                      {lang === 'ar' ? 'الخصوصية' : 'Privacy'}
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link
                      to="/store/policies/terms"
                      className="font-bold text-[#006464] dark:text-[#ACEC98] hover:underline underline"
                    >
                      {lang === 'ar' ? 'الشروط والأحكام' : 'Terms'}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step Footer Controls */}
            <div className="pt-4 border-t border-[#EAECF0] dark:border-[#2C3344] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <div className="w-full sm:w-auto">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={goToPrevStep}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] hover:bg-[#F7F8FA] dark:hover:bg-[#1B202C] text-[#292933] dark:text-[#CBD5E1] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <PrevArrow className="w-4 h-4" />
                    <span>{t('store.checkout.wizard.prevBtn')}</span>
                  </button>
                )}
              </div>

              <div className="w-full sm:w-auto">
                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={goToNextStep}
                    className="nodsec-btn-teal w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-xs whitespace-nowrap"
                  >
                    <span>{t('store.checkout.wizard.nextBtn')}</span>
                    <NextArrow className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting || !isStockVerified}
                    className="nodsec-btn-primary w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl disabled:opacity-60 text-sm font-bold shadow-xs whitespace-nowrap"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{t('store.checkout.placeOrder')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Live Order Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-6 space-y-5 lg:sticky lg:top-24 shadow-xs">
          <h2 className="font-display font-bold text-lg text-[#292933] dark:text-[#F8FAFC] border-b border-[#EAECF0] dark:border-[#2C3344] pb-3">
            {t('booking.summaryTitle')}
          </h2>

          {deliveryMethod === 'delivery' && (
            <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#292933] dark:text-[#CBD5E1]">
                  {remainingForFreeDelivery === 0
                    ? lang === 'ar'
                      ? 'تم تفعيل التوصيل المجاني'
                      : 'Free delivery unlocked'
                    : lang === 'ar'
                      ? `أضف ${formatPrice(remainingForFreeDelivery)} للتوصيل المجاني`
                      : `Add ${formatPrice(remainingForFreeDelivery)} for free delivery`}
                </span>
                <span className="font-mono text-[#006464] dark:text-[#ACEC98] font-semibold tabular-nums">
                  {freeDeliveryProgress}%
                </span>
              </div>
              <div className="h-1.5 bg-[#EAECF0] dark:bg-[#2C3344] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    remainingForFreeDelivery === 0 ? 'bg-[#039D55]' : 'bg-[#006464]'
                  }`}
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}

          <ul className="space-y-2.5 text-xs divide-y divide-[#EAECF0] dark:divide-[#2C3344]">
            {cart.map((item) => {
              const p = products.find((x) => x.id === item.productId);
              if (!p) return null;
              return (
                <li
                  key={`${item.productId}-${item.selectedOption || ''}`}
                  className="pt-2 flex justify-between gap-2"
                >
                  <span className="text-[#475467] dark:text-[#CBD5E1]">
                    {p.name} × <strong className="tabular-nums text-[#292933] dark:text-[#F8FAFC]">{item.quantity}</strong>
                  </span>
                  <span className="font-semibold text-[#292933] dark:text-[#F8FAFC] tabular-nums shrink-0">
                    {formatPrice(p.priceYER * item.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="pt-3 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#667085] dark:text-[#94A3B8]">{t('store.cart.subtotal')}</span>
              <span className="tabular-nums text-[#292933] dark:text-[#F8FAFC]">{formatPrice(cartSubtotalYER)}</span>
            </div>
            {appliedCoupon && couponDiscountYER > 0 && (
              <div className="flex justify-between text-[#039D55] dark:text-[#ACEC98] font-medium">
                <span>
                  {lang === 'ar'
                    ? `خصم الكوبون (${appliedCoupon.code})`
                    : `Coupon (${appliedCoupon.code})`}
                </span>
                <span className="tabular-nums">-{formatPrice(couponDiscountYER)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#667085] dark:text-[#94A3B8]">{t('store.cart.deliveryFee')}</span>
              <span className="tabular-nums text-[#292933] dark:text-[#F8FAFC]">
                {deliveryFee === 0 ? t('store.cart.freeDelivery') : formatPrice(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085] dark:text-[#94A3B8]">{t('store.checkout.paymentFeeLabel')}</span>
              <span className="tabular-nums text-[#292933] dark:text-[#F8FAFC]">
                {paymentFee === 0 ? t('store.checkout.freeLabel') : formatPrice(paymentFee)}
              </span>
            </div>

            {/* Compact Coupon Control inside Checkout Sidebar */}
            <div className="pt-2 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-1.5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#E9F5E3] dark:bg-[#006464]/30 border border-[#6CBE45]/45 text-xs text-[#006464] dark:text-[#ACEC98]">
                  <span className="font-mono font-bold inline-flex items-center gap-1" dir="ltr">
                    <Tag className="w-3 h-3" />
                    {appliedCoupon.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearCoupon();
                      setCouponMsg(null);
                    }}
                    className="text-[#006464] dark:text-[#ACEC98] hover:text-red-600"
                    aria-label={t('common.cancel')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponMsg) setCouponMsg(null);
                    }}
                    placeholder={lang === 'ar' ? 'كوبون (مثال: NODISC20)' : 'Promo code'}
                    className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-lg border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = applyCoupon(couponInput);
                      setCouponMsg({ ok: res.ok, text: res.message });
                      if (res.ok) setCouponInput('');
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-semibold shrink-0 whitespace-nowrap"
                  >
                    {lang === 'ar' ? 'تطبيق' : 'Apply'}
                  </button>
                </div>
              )}
              {couponMsg && !appliedCoupon && (
                <p className={`text-[11px] ${couponMsg.ok ? 'text-[#039D55] dark:text-[#ACEC98]' : 'text-red-600 dark:text-red-400'}`}>
                  {couponMsg.text}
                </p>
              )}
            </div>

            {/* Loyalty Points & Wallet Credits Controls */}
            <div className="pt-2 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-2 text-xs">
              {loyaltyPoints >= LOYALTY_MIN_REDEEM_POINTS && (
                <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#E9F5E3]/80 dark:bg-[#006464]/25 border border-[#6CBE45]/40 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 text-[#006464] dark:text-[#ACEC98] font-semibold">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `استخدام نقاط الولاء (${loyaltyPoints} = ${formatPrice(
                            loyaltyPoints * LOYALTY_POINT_VALUE_YER
                          )})`
                        : `Redeem ${loyaltyPoints} pts`}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    className="accent-[#006464]"
                    checked={redeemPointsEnabled}
                    onChange={toggleRedeemPoints}
                  />
                </label>
              )}

              {walletBalanceYER > 0 && (
                <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#ECF8F1] dark:bg-[#006464]/20 border border-[#6CBE45]/35 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 text-[#006464] dark:text-[#ACEC98] font-semibold">
                    <Wallet className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `الخصم من رصيد المحفظة (${formatPrice(walletBalanceYER)})`
                        : `Pay with Wallet (${formatPrice(walletBalanceYER)})`}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    className="accent-[#006464]"
                    checked={useWalletEnabled}
                    onChange={toggleUseWallet}
                  />
                </label>
              )}
            </div>

            {loyaltyDiscountYER > 0 && (
              <div className="flex justify-between text-[#039D55] dark:text-[#ACEC98] font-medium">
                <span>
                  {lang === 'ar'
                    ? `خصم نقاط الولاء (${pointsToRedeem})`
                    : `Loyalty (${pointsToRedeem} pts)`}
                </span>
                <span className="tabular-nums">-{formatPrice(loyaltyDiscountYER)}</span>
              </div>
            )}

            {walletDeductionYER > 0 && (
              <div className="flex justify-between text-[#006464] dark:text-[#ACEC98] font-medium">
                <span>{lang === 'ar' ? 'المخصوم من المحفظة' : 'Wallet Deduction'}</span>
                <span className="tabular-nums">-{formatPrice(walletDeductionYER)}</span>
              </div>
            )}

            <div className="flex justify-between font-bold text-base text-[#292933] dark:text-[#F8FAFC] pt-2 border-t border-[#EAECF0] dark:border-[#2C3344]">
              <span>{t('store.cart.total')}</span>
              <span className="text-[#006464] dark:text-[#ACEC98] tabular-nums">{formatPrice(totalYER)}</span>
            </div>
            <p className="text-[11px] font-semibold text-[#039D55] dark:text-[#ACEC98] text-end">
              +{earnedOrderPoints}{' '}
              {lang === 'ar' ? 'نقطة ولاء ستُضاف لحسابك' : 'loyalty points will be added'}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#667085] dark:text-[#94A3B8] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#006464] dark:text-[#ACEC98]" />
                <span>{t('store.checkout.paymentSection')}:</span>
              </span>
              {maxReachedStep >= 3 && currentStep !== 3 && (
                <button
                  type="button"
                  onClick={() => jumpToStep(3)}
                  className="text-[11px] font-semibold text-[#006464] dark:text-[#ACEC98] hover:underline"
                >
                  {t('store.checkout.wizard.editBtn')}
                </button>
              )}
            </div>
            <strong className="text-[#292933] dark:text-[#F8FAFC] block">
              {paymentMode === 'cod'
                ? codLabel
                : paymentMode === 'epayment'
                  ? activeNetworkObj?.name || t('store.checkout.epayment')
                  : t('store.checkout.splitToggle')}
            </strong>
            {paymentMode !== 'cod' && paymentReference.trim() && (
              <span className="text-[#006464] dark:text-[#ACEC98] font-mono block" dir="ltr">
                Ref: {paymentReference.trim()}
              </span>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
};
