import { useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { CLINIC_INFO, FAQ_ITEMS } from '../data/clinicData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="bg-white py-20 lg:py-28 scroll-mt-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading & Consultation Transparency Note */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs sm:text-[13px] font-semibold text-[#008B7C]">
              Pricing &amp; Patient FAQ
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
              Clear answers before every procedure
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Treatment costs depend on tooth anatomy, bone density, and chosen prosthetic material (PFM, Full Ceramic, or Monolithic Zirconia). Every patient receives an itemized written plan and material comparison prior to treatment.
            </p>

            {/* Transparent Hours & Emergency Block (hairline border, NO thick left bar) */}
            <div className="mt-8 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
              <p className="text-xs font-semibold text-[#0A2540]">
                Need an immediate answer or urgent care?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Routine consultations run Monday – Saturday ({CLINIC_INFO.hours.morning} and{' '}
                {CLINIC_INFO.hours.evening}). On Sundays we provide emergency on-call care for acute dental pain or trauma.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center gap-2 font-mono tabular-nums text-sm font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#00A896]" />
                  {CLINIC_INFO.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <a
                  href={CLINIC_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#008B7C] hover:underline underline-offset-4"
                >
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible Accordion */}
          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const btnId = `faq-btn-${item.id}`;

              return (
                <div key={item.id} className="py-5 sm:py-6">
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      className="flex w-full items-start justify-between gap-6 text-left cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                          <span className="font-mono tabular-nums text-[#008B7C]">
                            0{idx + 1}.
                          </span>
                          <span>{item.category}</span>
                        </div>
                        <span className="mt-1.5 block font-display text-lg font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#00A896]' : ''
                        }`}
                      />
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    hidden={!isOpen}
                    className="pt-3.5 pr-4 sm:pr-10"
                  >
                    <p className="text-sm sm:text-[15px] leading-[1.7] text-slate-600">
                      {item.answer}
                    </p>
                    <p className="mt-3 font-mono text-xs text-[#008B7C]">{item.keyFact}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
