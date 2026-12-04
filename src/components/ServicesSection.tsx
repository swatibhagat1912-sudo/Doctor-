import { useState } from 'react';
import {
  ArrowUpRight,
  Crown,
  Scissors,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { CLINIC_INFO, SERVICE_CATEGORIES, type ExplorerTabId } from '../data/clinicData';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceName: string) => void;
  onJumpToExplorer: (tab: ExplorerTabId) => void;
}

const CATEGORY_ICONS = [ShieldCheck, Sun, Crown, Scissors];

const CATEGORY_BOOKING_MAP: Record<string, string> = {
  '01': 'Ultrasonic Scaling & Digital X-Ray',
  '02': 'Laser Teeth Whitening & Smile Design',
  '03': 'Crowns & Bridges (Monolithic Zirconia / Ceramic / PFM)',
  '04': 'Wisdom Tooth / Oral Surgery',
};

export function ServicesSection({
  onSelectServiceForBooking,
  onJumpToExplorer,
}: ServicesSectionProps) {
  const [suiteImgFailed, setSuiteImgFailed] = useState(false);

  return (
    <section id="services" className="bg-white py-20 lg:py-28 scroll-mt-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Editorial Heading Row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-10 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-[13px] font-semibold text-[#008B7C]">
              Complete Clinical Services
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
              Comprehensive care under one sterile roof
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600">
            From routine ultrasonic scaling and digital chairside X-rays to monolithic zirconia prosthetics, guided implants, and pediatric growth monitoring.
          </p>
        </div>

        {/* Asymmetric 12-Column Bento Grid (7 / 5 alternating with 5 / 7) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {SERVICE_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            const spanClass =
              idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            const surfaceClass =
              idx === 0 || idx === 3
                ? 'bg-[#F8FAFC] border-slate-200'
                : 'bg-white border-slate-200';

            return (
              <article
                key={category.number}
                className={`${spanClass} ${surfaceClass} rounded-2xl border p-7 sm:p-8 flex flex-col justify-between transition-colors hover:border-[#00A896]/60`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="font-mono tabular-nums font-semibold text-[#008B7C]">
                        {category.number}.
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        /
                      </span>
                      <span>{category.focus}</span>
                    </div>
                    <Icon className="h-5 w-5 text-[#0A2540]/75 shrink-0" strokeWidth={1.75} />
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#0A2540]">
                    {category.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 max-w-xl">
                    {category.description}
                  </p>

                  {/* Procedure list with clean hairline separators (no nested card boxes) */}
                  <ul className="mt-6 divide-y divide-slate-200/80 border-t border-slate-200/80">
                    {category.procedures.map((proc) => (
                      <li key={proc.name} className="py-3.5">
                        <p className="text-sm font-semibold text-[#0A2540]">{proc.name}</p>
                        <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                          {proc.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectServiceForBooking(
                        CATEGORY_BOOKING_MAP[category.number] ?? category.title
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Book consultation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  {category.number === '01' && (
                    <button
                      type="button"
                      onClick={() => onJumpToExplorer('rct')}
                      className="text-xs font-medium text-slate-500 hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Inspect 3D RCT cutaway
                    </button>
                  )}
                  {category.number === '04' && (
                    <button
                      type="button"
                      onClick={() => onJumpToExplorer('implants')}
                      className="text-xs font-medium text-slate-500 hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Inspect 3D Implant fixture
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Architectural Operatory Suite Rest & Proof Band */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
          <div className="lg:col-span-7 relative min-h-[260px] lg:min-h-[340px] bg-slate-200">
            {!suiteImgFailed ? (
              <img
                src={CLINIC_INFO.images.clinicSuite}
                alt="Minimalist sterile dental implant and orthodontic operatory suite with ergonomic navy chair"
                referrerPolicy="no-referrer"
                onError={() => setSuiteImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#0A2540] to-[#123354] flex flex-col items-center justify-center p-8 text-white text-center">
                <ShieldCheck className="h-10 w-10 text-[#00A896]" />
                <p className="mt-3 font-display text-lg font-semibold">
                  Modern Clinical Operatory
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Sterile surgical protocols &amp; low-radiation digital RVG imaging
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#008B7C]">
              Clinical Environment &amp; Safety Standards
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0A2540]">
              Calm, aseptic care built around patient comfort
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Every instrument follows multi-cycle pouch autoclave sterilization. Combined with digital radiography, rotary endodontics, and explicit written treatment plans, patients know exact steps, timelines, and material choices before sitting back.
            </p>
            <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <p className="font-mono tabular-nums text-lg font-bold text-[#0A2540]">100%</p>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                  Autoclave pouch tracked
                </p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-lg font-bold text-[#0A2540]">1,200</p>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                  MPa zirconia strength
                </p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-lg font-bold text-[#0A2540]">Digital</p>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                  Low-dose RVG X-rays
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
