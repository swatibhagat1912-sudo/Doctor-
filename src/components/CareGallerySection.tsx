import { useState } from 'react';
import { ArrowRight, Stethoscope } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CARE_GALLERY_ITEMS,
  type CareGalleryItem,
  type ExplorerTabId,
} from '../data/clinicData';
import { CARE_GALLERY_ITEMS_MR } from '../data/marathiData';

interface CareGallerySectionProps {
  onConsultProcedure: (treatmentName: string) => void;
  onJumpToExplorer: (tab: ExplorerTabId) => void;
}

type GalleryFilter = 'all' | 'age' | 'service';

function CareGalleryCard({
  item,
  onConsultProcedure,
  onJumpToExplorer,
}: {
  item: CareGalleryItem;
  onConsultProcedure: (treatmentName: string) => void;
  onJumpToExplorer: (tab: ExplorerTabId) => void;
}) {
  const { isMarathi, tx } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const mr = CARE_GALLERY_ITEMS_MR[item.id];

  const kicker = isMarathi && mr ? mr.kicker : item.kicker;
  const title = isMarathi && mr ? mr.title : item.title;
  const subtitle = isMarathi && mr ? mr.subtitle : item.marathiTitle;
  const description = isMarathi && mr ? mr.description : item.description;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#00A896]/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {!imgFailed ? (
          <img
            src={item.image}
            alt={item.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${item.objectPosition ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0A2540] to-[#123354] flex flex-col items-center justify-center p-6 text-center text-white">
            <Stethoscope className="h-8 w-8 text-[#00A896]" />
            <p className="mt-2 font-display text-sm font-semibold">{title}</p>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col justify-between p-5 ${isMarathi ? 'font-devanagari' : ''}`}>
        <div>
          <p className="text-xs font-medium text-[#008B7C]">{kicker}</p>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-[#0A2540]">
            {title}
          </h3>
          <p className={`mt-0.5 text-xs font-medium text-slate-500 ${isMarathi ? '' : 'font-devanagari'}`}>
            {subtitle}
          </p>
          <p className="mt-2.5 text-sm leading-[1.55] text-slate-600">{description}</p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onConsultProcedure(item.bookingValue)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{tx('Book consultation', 'तपासणीसाठी बुक करा')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {item.explorerTab && (
            <button
              type="button"
              onClick={() => onJumpToExplorer(item.explorerTab!)}
              className="text-xs font-medium text-slate-500 hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
            >
              {tx('View in 3D', '३D मध्ये पहा')}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function CareGallerySection({
  onConsultProcedure,
  onJumpToExplorer,
}: CareGallerySectionProps) {
  const { isMarathi, tx } = useLanguage();
  const [filter, setFilter] = useState<GalleryFilter>('all');

  const filters: { id: GalleryFilter; label: string }[] = [
    { id: 'all', label: tx('All Highlights', 'सर्व सेवा') },
    { id: 'age', label: tx('Kids, Young & Adults', 'लहान, तरुण व प्रौढ') },
    { id: 'service', label: tx('Toothache, Bridge & Hygiene', 'दात दुखणे, ब्रिज व स्वच्छता') },
  ];

  const visibleItems =
    filter === 'all'
      ? CARE_GALLERY_ITEMS
      : CARE_GALLERY_ITEMS.filter((item) => item.group === filter);

  return (
    <section
      id="care-gallery"
      className="bg-[#F8FAFC] border-b border-slate-200 py-5 lg:py-6 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 pb-3 border-b border-slate-200">
          <div className={`max-w-2xl ${isMarathi ? 'font-devanagari' : ''}`}>
            <p className="text-xs font-semibold text-[#008B7C]">
              {tx('Every Generation & Everyday Dental Solutions', 'सर्व वयोगटांसाठी दंत उपचार')}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {tx('Care for kids, young adults, and families', 'लहान मुले, तरुण आणि कुटुंबासाठी विश्वासार्ह सेवा')}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter care gallery"
            className={`inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 self-start lg:self-auto ${
              isMarathi ? 'font-devanagari' : ''
            }`}
          >
            {filters.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0A2540] text-white'
                      : 'text-slate-600 hover:text-[#0A2540]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {visibleItems.map((item) => (
            <CareGalleryCard
              key={item.id}
              item={item}
              onConsultProcedure={onConsultProcedure}
              onJumpToExplorer={onJumpToExplorer}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
