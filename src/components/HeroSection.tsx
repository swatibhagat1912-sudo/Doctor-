import { ArrowRight, Phone } from 'lucide-react';
import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';
import { HeroToothCanvas } from './HeroToothCanvas';

interface HeroSectionProps {
  onBookNow: () => void;
  onJumpToTab: (tab: ExplorerTabId) => void;
}

export function HeroSection({ onBookNow, onJumpToTab }: HeroSectionProps) {
  return (
    <section id="home" className="bg-white">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        {/* Balanced 2-column split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              {/* Quiet unboxed clinic identity line (zero pill boxes) */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-slate-600">
                <span className="font-semibold text-[#008B7C]">{CLINIC_INFO.division}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{CLINIC_INFO.name}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-devanagari text-slate-500">
                  {CLINIC_INFO.marathiName}
                </span>
              </div>

              <h1
                className="mt-5 font-display font-bold tracking-[-0.03em] text-[#0A2540] leading-[1.07]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)' }}
              >
                Precision Implantology &amp; Advanced Orthodontics
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.65] text-slate-600">
                {CLINIC_INFO.tagline} in Aurangabad (Chhatrapati Sambhaji Nagar). Led by{' '}
                <strong className="font-semibold text-[#0A2540]">Dr. Balaji R. Gimekar</strong>{' '}
                and{' '}
                <strong className="font-semibold text-[#0A2540]">Dr. Trupti B. Gimekar</strong>,
                delivering biocompatible Grade-5 titanium and monolithic zirconia care with transparent medico-legal standards.
              </p>

              {/* Primary & Secondary Action Pair */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A896] px-6 py-3 text-sm font-semibold text-white hover:bg-[#008B7C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0A2540] hover:border-[#0A2540] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4 text-[#00A896]" />
                  <span>Emergency Call</span>
                  <span className="font-mono tabular-nums text-[13px] text-slate-600">
                    {CLINIC_INFO.phoneDisplay}
                  </span>
                </a>
              </div>
            </div>

            {/* Key Specialty Shortcuts — clean unboxed hairline grid (zero pills) */}
            <div className="mt-12 pt-7 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <button
                type="button"
                onClick={() => onJumpToTab('rct')}
                className="group text-left cursor-pointer"
              >
                <p className="font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors">
                  Painless RCT
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Rotary NiTi shaping, apex location &amp; gutta-percha seal.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTab('ortho')}
                className="group text-left cursor-pointer"
              >
                <p className="font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors">
                  Invisible Aligners
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Orofit clear trays, ceramic &amp; precision metal braces.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTab('pediatric')}
                className="group text-left cursor-pointer"
              >
                <p className="font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors">
                  Pediatric Care
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Kids zirconia crowns, fluoride shields &amp; space guides.
                </p>
              </button>
            </div>
          </div>

          {/* Right Interactive 3D Viewport Column */}
          <div className="lg:col-span-6 flex">
            <HeroToothCanvas />
          </div>
        </div>
      </div>

      {/* Full-width 4-column clinic consultation strip placed below the hero split */}
      <div className="border-y border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 lg:divide-x lg:divide-slate-200">
          <div className="lg:pr-6">
            <p className="text-xs font-medium text-slate-500">Morning Session (Mon – Sat)</p>
            <p className="mt-1 font-mono tabular-nums text-sm sm:text-[15px] font-semibold text-[#0A2540]">
              {CLINIC_INFO.hours.morning}
            </p>
          </div>
          <div className="lg:px-6">
            <p className="text-xs font-medium text-slate-500">Evening Session (Mon – Sat)</p>
            <p className="mt-1 font-mono tabular-nums text-sm sm:text-[15px] font-semibold text-[#0A2540]">
              {CLINIC_INFO.hours.evening}
            </p>
          </div>
          <div className="lg:px-6">
            <p className="text-xs font-medium text-slate-500">Sunday &amp; Urgent Care</p>
            <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#0A2540]">
              {CLINIC_INFO.hours.sunday}
            </p>
          </div>
          <div className="lg:pl-6">
            <p className="text-xs font-medium text-slate-500">Aurangabad Centre</p>
            <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#0A2540] truncate">
              TV Centre, Hudco, N-11
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
