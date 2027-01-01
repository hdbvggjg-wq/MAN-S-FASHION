import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  DELIVERY_FEES,
  buildWhatsAppOrderUrl,
  formatBdt,
} from '../data/products';
import type { CartItem, CodCustomerInfo, CodOrder, DeliveryArea } from '../types/store';
import { HoldToConfirmButton } from './HoldToConfirmButton';
import { StudioGarmentPlate } from './StudioGarmentPlate';
import { WhatsAppIcon } from './WhatsAppIcon';

export type DrawerStep = 'bag' | 'checkout' | 'orders';

interface CartDrawerProps {
  isOpen: boolean;
  initialStep: DrawerStep;
  initialArea?: DeliveryArea;
  items: CartItem[];
  orders: CodOrder[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: CartItem['size'], delta: number) => void;
  onRemoveItem: (productId: string, size: CartItem['size']) => void;
  onSubmitOrder: (customer: CodCustomerInfo) => Promise<void>;
  onViewOrder: (order: CodOrder) => void;
  onDeleteOrder: (orderId: string) => void;
}

function toEnglishDigits(input: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return input.replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

function formatOrderTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('bn-BD', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function CartDrawer({
  isOpen,
  initialStep,
  initialArea,
  items,
  orders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
  onViewOrder,
  onDeleteOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>('dhaka');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    phone?: string;
    address?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitPhase, setSubmitPhase] = useState<'idle' | 'progress' | 'done'>('idle');
  const submitTimerRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    if (initialStep === 'checkout' && items.length > 0) {
      setStep('checkout');
    } else if (initialStep === 'orders' || (items.length === 0 && orders.length > 0)) {
      setStep('orders');
    } else {
      setStep('bag');
    }
    if (initialArea) setDeliveryArea(initialArea);
    setErrorMsg('');
    setFieldErrors({});
  }, [isOpen, initialStep, initialArea, items.length, orders.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const bagCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = items.length > 0 ? DELIVERY_FEES[deliveryArea].fee : 0;
  const grandTotal = subtotal + deliveryFee;

  const submitOrder = () => {
    if (isSubmitting) return;
    if (items.length === 0) {
      setErrorMsg('অর্ডার কনফার্ম করার আগে অন্তত একটি পণ্য নির্বাচন করুন।');
      return;
    }

    setErrorMsg('');
    const cleanName = fullName.trim();
    const cleanPhone = toEnglishDigits(phone).replace(/[\s\-()]/g, '');
    const cleanAddress = address.trim();

    const nextErrors: { fullName?: string; phone?: string; address?: string } = {};
    if (cleanName.length < 2) {
      nextErrors.fullName = 'আপনার পুরো নাম লিখুন।';
    }
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone)) {
      nextErrors.phone = 'সঠিক মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX)।';
    }
    if (cleanAddress.length < 4) {
      nextErrors.address = 'সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMsg(
        nextErrors.fullName && nextErrors.phone && nextErrors.address
          ? 'অর্ডার কনফার্ম করতে আপনার নাম, মোবাইল নম্বর এবং ঠিকানা অবশ্যই লিখতে হবে।'
          : nextErrors.fullName || nextErrors.phone || nextErrors.address || 'সব প্রয়োজনীয় তথ্য পূরণ করুন।',
      );
      if (nextErrors.fullName) {
        nameInputRef.current?.focus();
        nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (nextErrors.phone) {
        phoneInputRef.current?.focus();
        phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        addressInputRef.current?.focus();
        addressInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    setSubmitPhase('progress');

    submitTimerRef.current = window.setTimeout(() => {
      setSubmitPhase('done');
      submitTimerRef.current = window.setTimeout(() => {
        try {
          const result = onSubmitOrder({
            fullName: cleanName,
            phone: cleanPhone,
            deliveryArea,
            address: cleanAddress,
            note: note.trim() || undefined,
          });
          setFullName('');
          setPhone('');
          setAddress('');
          setNote('');
          setFieldErrors({});
          setStep('orders');

          if (result && typeof (result as Promise<void>).catch === 'function') {
            void (result as Promise<void>).catch(() => {
              setErrorMsg('এই মুহূর্তে অর্ডার পাঠানো যায়নি। আবার চেষ্টা করুন।');
            });
          }
        } catch {
          setErrorMsg('এই মুহূর্তে অর্ডার পাঠানো যায়নি। আবার চেষ্টা করুন।');
        } finally {
          setIsSubmitting(false);
          setSubmitPhase('idle');
        }
      }, 280);
    }, 520);
  };

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    submitOrder();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="অর্ডার, ব্যাগ ও ক্যাশ অন ডেলিভারি চেকআউট"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 310, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white/95 backdrop-blur-2xl shadow-[-24px_0_70px_-15px_rgba(15,23,42,0.28)] dark:border-white/15 dark:bg-[#070D1D]/95 dark:shadow-[-24px_0_70px_-15px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      aria-label="ব্যাগে ফিরে যান"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
                      অর্ডার পেজ · ক্যাশ অন ডেলিভারি
                    </h3>
                  </>
                ) : (
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-white/5">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        step === 'bag'
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {step === 'bag' && (
                        <motion.span
                          layoutId="drawerTabPill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-[#0052CC]"
                        />
                      )}
                      <span className="relative z-10">ব্যাগ ({bagCount})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('orders')}
                      className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        step === 'orders'
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {step === 'orders' && (
                        <motion.span
                          layoutId="drawerTabPill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-emerald-600"
                        />
                      )}
                      <span className="relative z-10">অর্ডার ({orders.length})</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="অর্ডার প্যানেল বন্ধ করুন"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {step === 'orders' ? (
                orders.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <ReceiptText className="h-11 w-11 text-slate-300 dark:text-slate-600" />
                    <p className="mt-4 font-display text-base font-semibold text-[#0F172A] dark:text-slate-100">
                      এখনো কোনো অর্ডার করা হয়নি
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                      অর্ডার করলে এখানে জমা থাকবে, পরে যেকোনো সময় দেখতে পারবেন।
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-6 royal-btn inline-flex h-10 items-center rounded-xl px-5 text-sm font-semibold text-white cursor-pointer"
                    >
                      কালেকশন দেখুন
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const waUrl = buildWhatsAppOrderUrl(order);
                      return (
                        <div
                          key={order.orderId}
                          className="rounded-2xl border border-emerald-500/25 bg-slate-50 p-4 dark:border-emerald-400/20 dark:bg-white/[0.03]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                কনফার্মড · ক্যাশ অন ডেলিভারি
                              </span>
                              <p className="mt-1.5 font-mono text-xs font-semibold text-[#0F172A] dark:text-white tabular-nums">
                                {order.orderId}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {formatOrderTime(order.createdAt)}
                              </p>
                            </div>

                            <HoldToConfirmButton
                              onConfirm={() => onDeleteOrder(order.orderId)}
                              ariaLabel={`অর্ডার ${order.orderId} চেপে ধরে মুছুন`}
                              label="মুছুন"
                              confirmingLabel="ধরে রাখুন"
                            />
                          </div>

                          {/* Ordered Items */}
                          <div className="mt-3 space-y-2 border-y border-slate-200 py-3 dark:border-white/10">
                            {order.items.map((item) => (
                              <div
                                key={`${order.orderId}-${item.productId}-${item.size}`}
                                className="flex items-center gap-3"
                              >
                                <StudioGarmentPlate
                                  src={item.image}
                                  alt={item.name}
                                  variant={item.plateVariant}
                                  className="h-12 w-14 shrink-0 rounded-lg"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    সাইজ {item.size} &times; {item.quantity}
                                  </p>
                                </div>
                                <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100 tabular-nums shrink-0">
                                  {formatBdt(item.unitPrice * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Customer Details */}
                          <div className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                            <p className="font-semibold text-[#0F172A] dark:text-white">
                              {order.customer.fullName}
                            </p>
                            <div className="flex items-center gap-1.5 tabular-nums">
                              <Phone className="h-3 w-3 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                              <span>{order.customer.phone}</span>
                            </div>
                            <div className="flex items-start gap-1.5">
                              <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                              <span>
                                {order.customer.address} (
                                {DELIVERY_FEES[order.customer.deliveryArea].label})
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between text-xs font-bold text-[#0F172A] dark:text-white">
                            <span>সর্বমোট (ক্যাশ অন ডেলিভারি)</span>
                            <span className="font-display text-sm text-[#0052CC] dark:text-[#7DD3FC] tabular-nums">
                              {formatBdt(order.totalAmount)}
                            </span>
                          </div>

                          <div className="mt-3 flex gap-2">
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[11px] font-semibold text-white transition-colors"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                              WhatsApp-এ পাঠান
                            </a>
                            <button
                              type="button"
                              onClick={() => onViewOrder(order)}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                            >
                              রিসিট
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-11 w-11 text-slate-300 dark:text-slate-600" />
                  <p className="mt-4 font-display text-base font-semibold text-[#0F172A] dark:text-slate-100">
                    আপনার ব্যাগ খালি
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                    যেকোনো পোশাকের &ldquo;অর্ডার করুন&rdquo; বাটনে চাপলেই অর্ডার পেজ খুলে যাবে।
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 royal-btn inline-flex h-10 items-center rounded-xl px-5 text-sm font-semibold text-white cursor-pointer"
                  >
                    কালেকশন দেখুন
                  </button>
                </div>
              ) : step === 'bag' ? (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <StudioGarmentPlate
                        src={item.image}
                        alt={item.name}
                        variant={item.plateVariant}
                        className="h-20 w-22 shrink-0 rounded-lg"
                      />

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              সাইজ:{' '}
                              <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                                {item.size}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.productId, item.size)}
                            aria-label={`${item.name} সরান`}
                            className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white dark:border-white/15 dark:bg-[#060B19]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, -1)}
                              aria-label="পরিমাণ কমান"
                              className="inline-flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[26px] text-center text-xs font-semibold text-[#0F172A] dark:text-white tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, 1)}
                              aria-label="পরিমাণ বাড়ান"
                              className="inline-flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                            {formatBdt(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form
                  id="cod-checkout-form"
                  noValidate
                  onSubmit={handlePlaceOrder}
                  className="space-y-4"
                >
                  {/* Inline Selected Product Summary with Quantity Controls */}
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      অর্ডার করা পণ্য ({bagCount})
                    </p>
                    {items.map((item) => (
                      <div
                        key={`checkout-${item.productId}-${item.size}`}
                        className="flex items-center gap-3"
                      >
                        <StudioGarmentPlate
                          src={item.image}
                          alt={item.name}
                          variant={item.plateVariant}
                          className="h-12 w-14 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            সাইজ {item.size} · {formatBdt(item.unitPrice)}
                          </p>
                        </div>
                        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white dark:border-white/15 dark:bg-[#060B19]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, item.size, -1)}
                            aria-label="পরিমাণ কমান"
                            className="inline-flex h-7 w-6 items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[20px] text-center text-xs font-semibold text-[#0F172A] dark:text-white tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, item.size, 1)}
                            aria-label="পরিমাণ বাড়ান"
                            className="inline-flex h-7 w-6 items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Explicit COD Trust Note */}
                  <div className="flex items-start gap-3 rounded-xl border border-[#0052CC]/30 bg-[#0052CC]/8 p-3.5 dark:border-[#00A3FF]/35 dark:bg-[#0052CC]/18">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                    <p className="text-xs font-semibold leading-relaxed text-[#0F172A] dark:text-slate-100">
                      আগে কোনো টাকা লাগবে না — পার্সেল হাতে পেয়ে দেখে তারপর দাম দিন।
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="cod-name"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                    >
                      আপনার নাম *
                    </label>
                    <input
                      ref={nameInputRef}
                      id="cod-name"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="যেমন: রফিকুল ইসলাম"
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 ${
                        fieldErrors.fullName
                          ? 'border-rose-500 ring-1 ring-rose-500/40 focus:border-rose-500 dark:border-rose-400 dark:focus:border-rose-400'
                          : 'border-slate-300 focus:border-[#0052CC] dark:border-white/15 dark:focus:border-[#00A3FF]'
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-300">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cod-phone"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                    >
                      মোবাইল নম্বর *
                    </label>
                    <input
                      ref={phoneInputRef}
                      id="cod-phone"
                      type="tel"
                      required
                      aria-invalid={Boolean(fieldErrors.phone)}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="01XXXXXXXXX"
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 tabular-nums ${
                        fieldErrors.phone
                          ? 'border-rose-500 ring-1 ring-rose-500/40 focus:border-rose-500 dark:border-rose-400 dark:focus:border-rose-400'
                          : 'border-slate-300 focus:border-[#0052CC] dark:border-white/15 dark:focus:border-[#00A3FF]'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-300">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                      ডেলিভারি এলাকা *
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                      {(['dhaka', 'outside'] as DeliveryArea[]).map((areaKey) => {
                        const info = DELIVERY_FEES[areaKey];
                        const active = deliveryArea === areaKey;
                        return (
                          <button
                            key={areaKey}
                            type="button"
                            onClick={() => setDeliveryArea(areaKey)}
                            className={`relative overflow-hidden rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0052CC] text-[#0F172A] dark:border-[#00A3FF] dark:text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/12 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/30'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="checkoutAreaPill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-[#0052CC]/10 dark:bg-[#0052CC]/30"
                              />
                            )}
                            <div className="relative z-10 flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold">
                                {areaKey === 'dhaka' ? 'ঈশ্বরগঞ্জের ভেতরে' : 'ঈশ্বরগঞ্জের বাইরে'}
                              </span>
                              <span className="text-xs font-bold text-[#0052CC] dark:text-[#7DD3FC] tabular-nums">
                                {areaKey === 'outside' ? `~${formatBdt(info.fee)}` : formatBdt(info.fee)}
                              </span>
                            </div>
                            <p className="relative z-10 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              {info.sublabel}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cod-address"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                    >
                      সম্পূর্ণ ডেলিভারি ঠিকানা *
                    </label>
                    <textarea
                      ref={addressInputRef}
                      id="cod-address"
                      rows={3}
                      required
                      aria-invalid={Boolean(fieldErrors.address)}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (fieldErrors.address) {
                          setFieldErrors((prev) => ({ ...prev, address: undefined }));
                        }
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="বাড়ি, রোড, গ্রাম/এলাকা, থানা, জেলা..."
                      className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 resize-none ${
                        fieldErrors.address
                          ? 'border-rose-500 ring-1 ring-rose-500/40 focus:border-rose-500 dark:border-rose-400 dark:focus:border-rose-400'
                          : 'border-slate-300 focus:border-[#0052CC] dark:border-white/15 dark:focus:border-[#00A3FF]'
                      }`}
                    />
                    {fieldErrors.address && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-300">
                        {fieldErrors.address}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cod-note"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                    >
                      নোট (ঐচ্ছিক)
                    </label>
                    <input
                      id="cod-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="কোনো কথা থাকলে বা কখন কল করব লিখুন"
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00A3FF]"
                    />
                  </div>
                </form>
              )}
            </div>

            {/* Footer Totals */}
            {step !== 'orders' && items.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50/90 px-5 py-4 space-y-3 dark:border-white/10 dark:bg-[#050A16]/90">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>মোট মূল্য</span>
                    <span className="font-medium text-[#0F172A] dark:text-slate-200 tabular-nums">
                      {formatBdt(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>
                      ডেলিভারি চার্জ ({deliveryArea === 'dhaka' ? 'ঈশ্বরগঞ্জের ভেতরে' : 'ঈশ্বরগঞ্জের বাইরে'})
                    </span>
                    <span className="font-medium text-[#0F172A] dark:text-slate-200 tabular-nums">
                      {deliveryArea === 'outside' ? `~${formatBdt(deliveryFee)}` : formatBdt(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#0F172A] dark:border-white/10 dark:text-white">
                    <span>মোট দিতে হবে (হাতে পেয়ে)</span>
                    <span className="font-display text-base tabular-nums">
                      {formatBdt(grandTotal)}
                    </span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep('checkout')}
                    className="royal-btn flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                  >
                    চেকআউট (ক্যাশ অন ডেলিভারি)
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                ) : (
                  <div className="space-y-2.5">
                    {errorMsg && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-400/60 bg-rose-500/12 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200"
                      >
                        {errorMsg}
                      </p>
                    )}
                    <motion.button
                      type="button"
                      disabled={isSubmitting}
                      whileTap={{ scale: 0.98 }}
                      onClick={submitOrder}
                      className={`relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold text-white cursor-pointer transition-colors ${
                        submitPhase === 'done'
                          ? 'bg-emerald-600 shadow-[0_10px_28px_-10px_rgba(16,185,129,0.7)]'
                          : 'royal-btn'
                      }`}
                    >
                      {/* Button to Progress live fill bar */}
                      <AnimatePresence>
                        {submitPhase === 'progress' && (
                          <motion.span
                            key="submit-progress-fill"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                            className="pointer-events-none absolute inset-0 origin-left bg-emerald-500/85"
                          />
                        )}
                      </AnimatePresence>

                      <AnimatePresence mode="wait" initial={false}>
                        {submitPhase === 'done' ? (
                          <motion.span
                            key="btn-done"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                            className="relative z-10 inline-flex items-center gap-2"
                          >
                            <Check className="h-4 w-4 stroke-[2.5]" />
                            অর্ডার নিশ্চিত হয়েছে!
                          </motion.span>
                        ) : submitPhase === 'progress' ? (
                          <motion.span
                            key="btn-progress"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="relative z-10 inline-flex items-center gap-2"
                          >
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                            অর্ডার কনফার্ম হচ্ছে...
                          </motion.span>
                        ) : (
                          <motion.span
                            key="btn-idle"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="relative z-10 inline-flex items-center gap-2"
                          >
                            <WhatsAppIcon className="h-4 w-4" />
                            {`অর্ডার কনফার্ম করুন · ${formatBdt(grandTotal)}`}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                    <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                      অর্ডারটা সেভ হবে আর WhatsApp (01919350961)-এ রিসিট চলে যাবে।
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
