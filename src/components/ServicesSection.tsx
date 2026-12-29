import {
  ArrowUpRight,
  Crown,
  Scissors,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SERVICE_CATEGORIES, type ExplorerTabId } from '../data/clinicData';
import { SERVICE_CATEGORIES_MR } from '../data/marathiData';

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
  const { isMarathi, tx } = useLanguage();

  return (
    <section id="services" className="bg-white py-5 lg:py-6 scroll-mt-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Compact Heading Row */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-3 border-b border-slate-200">
          <div className={isMarathi ? 'font-devanagari' : ''}>
            <p className="text-xs font-semibold text-[#008B7C]">
              {tx('Clinical Services', 'दंत सेवा')}
            </p>
            <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {tx('Our Dental Services', 'आमच्या दंत उपचार सेवा')}
            </h2>
          </div>
          <p className={`text-xs sm:text-sm text-slate-600 ${isMarathi ? 'font-devanagari' : ''}`}>
            {tx(
              'Scaling, X-ray, crowns, implants & oral surgery.',
              'स्वच्छता, एक्स-रे, कॅप्स, इम्प्लांट व ओरल सर्जरी.'
            )}
          </p>
        </div>

        {/* Clean Single-Row 4-Column Grid */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {SERVICE_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            const mrCat = SERVICE_CATEGORIES_MR[category.number];
            const catTitle = isMarathi && mrCat ? mrCat.title : category.title;

            return (
              <article
                key={category.number}
                className={`bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex flex-col justify-between transition-colors hover:border-[#00A896]/60 ${
                  isMarathi ? 'font-devanagari' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-[#008B7C]">
                        {category.number}.
                      </span>
                      <h3 className="mt-0.5 font-display text-[15px] font-bold leading-snug tracking-tight text-[#0A2540]">
                        {catTitle}
                      </h3>
                    </div>
                    <Icon className="h-4 w-4 text-[#0A2540]/70 shrink-0 mt-0.5" strokeWidth={1.75} />
                  </div>

                  {/* Concise stacked procedure list tailored for 4-column row */}
                  <ul className="mt-3 divide-y divide-slate-200/80 border-t border-slate-200/80">
                    {category.procedures.map((proc) => {
                      const mrProc = mrCat?.procedures[proc.name];
                      return (
                        <li key={proc.name} className="py-1.5">
                          <p className="text-[13px] font-semibold text-[#0A2540] leading-snug">
                            {isMarathi && mrProc ? mrProc.name : proc.name}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-snug">
                            {isMarathi && mrProc ? mrProc.detail : proc.detail}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectServiceForBooking(
                        CATEGORY_BOOKING_MAP[category.number] ?? category.title
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{tx('Book', 'बुक करा')}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>

                  {category.number === '01' && (
                    <button
                      type="button"
                      onClick={() => onJumpToExplorer('rct')}
                      className="text-[11px] font-medium text-slate-500 hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {tx('3D RCT', '३D RCT')}
                    </button>
                  )}
                  {category.number === '04' && (
                    <button
                      type="button"
                      onClick={() => onJumpToExplorer('implants')}
                      className="text-[11px] font-medium text-slate-500 hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {tx('3D Implant', '३D इम्प्लांट')}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
