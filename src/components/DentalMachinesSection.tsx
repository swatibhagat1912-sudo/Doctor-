import { useState } from 'react';
import { MonitorCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DENTAL_MACHINES, type DentalMachineItem } from '../data/clinicData';
import { DENTAL_MACHINES_MR } from '../data/marathiData';

function MachineCard({ item }: { item: DentalMachineItem }) {
  const { isMarathi } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const mr = DENTAL_MACHINES_MR[item.id];

  const label = isMarathi && mr ? mr.label : item.label;
  const title = isMarathi && mr ? mr.title : item.title;
  const subtitle = isMarathi && mr ? mr.subtitle : item.marathiTitle;
  const description = isMarathi && mr ? mr.description : item.description;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-[#00A896]/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {!imgFailed ? (
          <img
            src={item.image}
            alt={item.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${item.objectPosition ?? 'object-top'}`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0A2540] to-[#123354] flex flex-col items-center justify-center p-4 text-center text-white">
            <MonitorCheck className="h-7 w-7 text-[#00A896]" />
            <p className="mt-2 font-display text-xs font-semibold">{title}</p>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col p-4 ${isMarathi ? 'font-devanagari' : ''}`}>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#008B7C]">
          <span className="font-mono tabular-nums font-semibold">{item.number}.</span>
          <span aria-hidden="true" className="text-slate-300">
            /
          </span>
          <span className="truncate">{label}</span>
        </div>

        <h3 className="mt-1.5 font-display text-[15px] font-bold leading-snug text-[#0A2540]">
          {title}
        </h3>
        <p className={`mt-0.5 text-[11px] font-medium text-slate-500 ${isMarathi ? '' : 'font-devanagari'}`}>
          {subtitle}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-slate-600">{description}</p>
      </div>
    </article>
  );
}

export function DentalMachinesSection() {
  const { isMarathi, tx } = useLanguage();

  return (
    <section
      id="machines"
      className="bg-white border-b border-slate-200 py-5 lg:py-6 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 pb-3 border-b border-slate-200">
          <div className={isMarathi ? 'font-devanagari' : ''}>
            <p className="text-xs font-semibold text-[#008B7C]">
              {tx('Advanced Dental Equipment', 'आधुनिक दंत यंत्रणा')}
            </p>
            <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {tx(
                'Precision machines built for every patient’s comfort',
                'प्रत्येक रुग्णाच्या आरामासाठी अचूक आधुनिक मशीन'
              )}
            </h2>
          </div>
          <p className={`max-w-sm text-xs leading-relaxed text-slate-600 ${isMarathi ? 'font-devanagari' : ''}`}>
            {tx(
              'Gentle pediatric LED handpieces, 3D digital scanners for youth, senior rotary units, and Class-B vacuum sterilization.',
              'लहान मुलांसाठी LED हँडपीस, तरुणांसाठी ३D स्कॅनर, ज्येष्ठांसाठी शांत रोटरी मशीन आणि क्लास-बी निर्जंतुकीकरण.'
            )}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {DENTAL_MACHINES.map((machine) => (
            <MachineCard key={machine.id} item={machine} />
          ))}
        </div>
      </div>
    </section>
  );
}
