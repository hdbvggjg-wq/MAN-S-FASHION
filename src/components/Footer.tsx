import { Clock, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { HELPLINE_DISPLAY, WHATSAPP_HELP_URL } from '../data/products';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

const DEV_CONTACT_DISPLAY = '01965291171';
const DEV_WHATSAPP_URL =
  'https://wa.me/8801965291171?text=' +
  encodeURIComponent("Assalamu Alaikum, I saw MAN'S FASHION website and would like to build a similar website.");
const DEV_WATERMARK_PHOTO = '/assets/aistudio/profile_03dd4a23.jpg';

interface FooterProps {
  onJumpCollection: () => void;
  onJumpShowroom: () => void;
  onOpenSizeGuide?: () => void;
}

export function Footer({
  onJumpCollection,
  onJumpShowroom,
  onOpenSizeGuide,
}: FooterProps) {
  return (
    <footer
      id="visit-us"
      className="border-t border-slate-200 bg-white transition-colors duration-300 dark:border-white/10 dark:bg-[#040812]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Delivery & Payment Strip */}
        <div className="grid grid-cols-1 gap-6 rounded-2xl glass-panel p-6 sm:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                ক্যাশ অন ডেলিভারি
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                আগে কোনো টাকা দিতে হবে না। পার্সেল হাতে পেয়ে দেখে তারপর দাম দেবেন।
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                ডেলিভারি চার্জ
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 tabular-nums">
                ঈশ্বরগঞ্জের ভেতরে: ৳80 (১–২ দিনে)। ঈশ্বরগঞ্জের বাইরে: ~৳150 (কুরিয়ার চার্জ অনুযায়ী, ২–৪ দিনে)।
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                দোকান খোলার সময়
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                প্রতিদিন সকাল ১১টা থেকে রাত ১০টা। সাইজ বা অর্ডার নিয়ে কিছু জানতে সরাসরি কল করুন।
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark showFullBadge />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              ঈশ্বরগঞ্জ, তারুন্দিয়া, ময়মনসিংহের বিশ্বস্ত ছেলেদের পোশাকের দোকান। পাঞ্জাবি, শার্ট, জিন্স, জ্যাকেট থেকে শুরু করে মানিব্যাগ ও ঘড়ি — সারা দেশে পৌঁছে দিই।
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.facebook.com/share/1FYsGgcVM3/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#0052CC]/60 hover:bg-[#0052CC]/10 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:border-[#00A3FF]/60 dark:hover:bg-[#0052CC]/30"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current text-[#0052CC] dark:text-[#00A3FF]" aria-hidden="true">
                  <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13c-.29-.04-1.3-.13-2.47-.13-2.45 0-4.12 1.49-4.12 4.24v2.36H7.44v3.2h2.76V22h3.3z" />
                </svg>
                ফেসবুক পেজ
              </a>
              <a
                href="https://www.tiktok.com/@mans.fashion5?_r=1&_t=ZS-9CfLgDhGNLG"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#0052CC]/60 hover:bg-[#0052CC]/10 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:border-[#00A3FF]/60 dark:hover:bg-[#0052CC]/30"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current text-[#0F172A] dark:text-[#7DD3FC]" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.34 6.34 0 0 0-.86-.06A6.33 6.33 0 0 0 3.15 15.67 6.33 6.33 0 0 0 9.48 22a6.33 6.33 0 0 0 6.34-6.33V8.73a8.18 8.18 0 0 0 4.77 1.52V6.8a4.79 4.79 0 0 1-1-.11z" />
                </svg>
                টিকটক (@mans.fashion5)
              </a>
              <a
                href={WHATSAPP_HELP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/12 px-3.5 text-xs font-semibold text-[#15803d] transition-colors hover:bg-[#25D366]/20 dark:text-[#4ade80]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                WhatsApp সাপোর্ট
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-display text-xs font-semibold text-[#0F172A] dark:text-slate-200">
              কেনাকাটা
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={onJumpCollection}
                  className="hover:text-[#0052CC] dark:hover:text-white transition-colors cursor-pointer"
                >
                  সব পোশাক
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onJumpShowroom}
                  className="hover:text-[#0052CC] dark:hover:text-white transition-colors cursor-pointer"
                >
                  আমাদের শোরুম
                </button>
              </li>
              <li>
                {onOpenSizeGuide ? (
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="hover:text-[#0052CC] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    সাইজ চার্ট (M – XXL)
                  </button>
                ) : (
                  <span>সাইজ চার্ট (M – XXL)</span>
                )}
              </li>
              <li>
                <span>৭ দিনে সাইজ পরিবর্তন</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="font-display text-xs font-semibold text-[#0F172A] dark:text-slate-200">
              ঠিকানা
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                <span>
                  ঈশ্বরগঞ্জ, তারুন্দিয়া, ময়মনসিংহ
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Ishwarganj, Tarundia, Mymensingh
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone className="h-4 w-4 shrink-0 text-[#0052CC] dark:text-[#00A3FF]" />
                <a
                  href={`tel:+88${HELPLINE_DISPLAY}`}
                  className="font-medium hover:text-[#0052CC] dark:hover:text-white transition-colors"
                >
                  হেল্পলাইন: {HELPLINE_DISPLAY}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} MAN&apos;S FASHION · ঈশ্বরগঞ্জ, তারুন্দিয়া, ময়মনসিংহ।</p>
          <p>সারা দেশে ডেলিভারি</p>
        </div>

        {/* Refined Developer Signature Bar */}
        <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-5 py-4 sm:px-6 sm:py-5 shadow-[0_12px_36px_-22px_rgba(15,23,42,0.22)] dark:border-white/10 dark:from-[#070E1F] dark:via-[#0B152C] dark:to-[#070E1F] dark:shadow-[0_18px_42px_-24px_rgba(0,0,0,0.85)]">
          {/* Ultra-subtle metallic top hairline accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#0052CC]/45 to-transparent dark:via-[#00A3FF]/55"
          />
          {/* Tasteful whisper-light watermark texture */}
          <img
            src={DEV_WATERMARK_PHOTO}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full object-cover object-top opacity-[0.05] dark:opacity-[0.07] grayscale contrast-125 select-none"
          />

          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-full border border-slate-300/80 ring-2 ring-[#0052CC]/15 shadow-sm dark:border-white/20 dark:ring-[#00A3FF]/25">
                <img
                  src={DEV_WATERMARK_PHOTO}
                  alt="ডিজাইন ও ডেভেলপমেন্ট"
                  className="h-full w-full object-cover object-top contrast-[1.06]"
                />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 dark:text-[#7DD3FC]/90">
                  ডিজিটাল ডিজাইন ও ডেভেলপমেন্ট
                </p>
                <p className="mt-0.5 font-display text-sm sm:text-base font-bold leading-[1.35] text-[#0F172A] dark:text-white">
                  RJ JIHAD <span aria-hidden="true">🥰🧑‍💻</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  আপনার স্বপ্নের বা ব্যবসার জন্য আধুনিক ওয়েবসাইট চাইলে এখনই যোগাযোগ করুন।
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`tel:+88${DEV_CONTACT_DISPLAY}`}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-all hover:border-[#0052CC]/50 hover:text-[#0052CC] dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:border-[#00A3FF]/50 dark:hover:text-[#7DD3FC] tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 opacity-80" />
                {DEV_CONTACT_DISPLAY}
              </a>
              <a
                href={DEV_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 text-xs font-semibold text-white transition-all hover:bg-[#0052CC] dark:bg-white dark:text-[#060B19] dark:hover:bg-[#7DD3FC]"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366] dark:text-[#15803d]" />
                যোগাযোগ করুন
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
