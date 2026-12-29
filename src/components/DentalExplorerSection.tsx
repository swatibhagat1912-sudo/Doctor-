import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  IMPLANT_COMPARISON,
  ORTHO_OPTIONS,
  PEDIATRIC_TREATMENTS,
  RCT_STAGES,
  type ExplorerTabId,
  type ImplantMaterialType,
  type OrthoModeId,
  type PediatricModeId,
  type RctStageIndex,
} from '../data/clinicData';
import {
  IMPLANT_COMPARISON_MR,
  ORTHO_OPTIONS_MR,
  PEDIATRIC_TREATMENTS_MR,
  RCT_STAGES_MR,
} from '../data/marathiData';
import { DentalExplorerCanvas } from './DentalExplorerCanvas';

interface DentalExplorerSectionProps {
  activeTab: ExplorerTabId;
  onChangeTab: (tab: ExplorerTabId) => void;
  onConsultProcedure: (treatmentName: string) => void;
}

const TABS: {
  id: ExplorerTabId;
  code: string;
  label: string;
  labelMr: string;
  bookingValue: string;
}[] = [
  {
    id: 'implants',
    code: '01',
    label: 'Dental Implants',
    labelMr: 'डेंटल इम्प्लांट्स',
    bookingValue: 'Dental Implants (Titanium / Zirconia)',
  },
  {
    id: 'rct',
    code: '02',
    label: 'Root Canal (RCT)',
    labelMr: 'रूट कॅनाल (RCT)',
    bookingValue: 'Painless Root Canal Treatment (RCT)',
  },
  {
    id: 'pediatric',
    code: '03',
    label: 'Kids Dentistry',
    labelMr: 'लहान मुलांचे दात',
    bookingValue: 'Kids Dentistry (Pediatric Crown / Fluoride / Space Maintainer)',
  },
  {
    id: 'ortho',
    code: '04',
    label: 'Braces & Aligners',
    labelMr: 'ब्रेसेस व अलायनर्स',
    bookingValue: 'Orofit Invisible Clear Aligners',
  },
];

export function DentalExplorerSection({
  activeTab,
  onChangeTab,
  onConsultProcedure,
}: DentalExplorerSectionProps) {
  const { isMarathi, tx } = useLanguage();
  const [implantMaterial, setImplantMaterial] = useState<ImplantMaterialType>('titanium');
  const [implantCutaway, setImplantCutaway] = useState<boolean>(true);
  const [rctStage, setRctStage] = useState<RctStageIndex>(0);
  const [pediatricMode, setPediatricMode] = useState<PediatricModeId>('ssc');
  const [orthoMode, setOrthoMode] = useState<OrthoModeId>('aligner');
  const [orthoAlignment, setOrthoAlignment] = useState<number>(0.85);

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const currentRct = isMarathi ? RCT_STAGES_MR[rctStage] : RCT_STAGES[rctStage];
  const basePediatric =
    PEDIATRIC_TREATMENTS.find((item) => item.id === pediatricMode) ?? PEDIATRIC_TREATMENTS[0];
  const currentPediatric = isMarathi
    ? PEDIATRIC_TREATMENTS_MR[pediatricMode]
    : basePediatric;
  const baseOrtho = ORTHO_OPTIONS.find((item) => item.id === orthoMode) ?? ORTHO_OPTIONS[0];
  const currentOrtho = isMarathi ? ORTHO_OPTIONS_MR[orthoMode] : baseOrtho;
  const implantRows = isMarathi ? IMPLANT_COMPARISON_MR : IMPLANT_COMPARISON;

  return (
    <section
      id="studio"
      className="bg-[#0A2540] text-white py-5 lg:py-7 scroll-mt-16"
    >
      <div id="pediatric" className="sr-only" aria-hidden="true" />

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-2 pb-3 border-b border-white/12">
          <div className={`max-w-2xl ${isMarathi ? 'font-devanagari' : ''}`}>
            <p className="text-xs sm:text-[13px] font-medium text-[#5EEAD4]">
              {tx(
                'Interactive 3D Treatment Studio & Material Science',
                '३D उपचार स्टुडिओ आणि मटेरियल तुलना'
              )}
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {tx(
                'Inspect every layer before you begin treatment',
                'उपचार सुरू करण्यापूर्वी दातांची प्रत्येक बाजू ३D मध्ये पहा'
              )}
            </h2>
          </div>
          <p className={`max-w-md text-xs sm:text-sm leading-relaxed text-slate-300 ${isMarathi ? 'font-devanagari' : ''}`}>
            {tx(
              'Rotate, explode, and compare our clinical procedures in real time.',
              'मॉडेल फिरवून पहा, उघडून तपासा आणि विविध मटेरियल्सची थेट तुलना करा.'
            )}
          </p>
        </div>

        {/* Interactive 4-Tab Bar */}
        <div
          role="tablist"
          aria-label="3D Dental Procedure Explorer"
          className={`mt-4 flex items-center gap-2 overflow-x-auto pb-1 ${isMarathi ? 'font-devanagari' : ''}`}
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#00A896] text-white'
                    : 'bg-[#103050] text-slate-300 hover:bg-[#173E66] hover:text-white'
                }`}
              >
                <span className="font-mono tabular-nums text-xs opacity-80">{tab.code}.</span>
                <span>{isMarathi ? tab.labelMr : tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main 12-Column Interactive Studio Grid */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Unified WebGL 3D Viewport */}
          <div className="lg:col-span-7 flex">
            <DentalExplorerCanvas
              activeTab={activeTab}
              implantMaterial={implantMaterial}
              implantCutaway={implantCutaway}
              onToggleImplantCutaway={() => setImplantCutaway((v) => !v)}
              rctStage={rctStage}
              pediatricMode={pediatricMode}
              orthoMode={orthoMode}
              orthoAlignment={orthoAlignment}
              onChangeOrthoAlignment={setOrthoAlignment}
            />
          </div>

          {/* Right: Clinical Specification & Controls */}
          <div className={`lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#0F2D4B] border border-white/10 p-5 sm:p-6 ${isMarathi ? 'font-devanagari' : ''}`}>
            {/* TAB A: DENTAL IMPLANTS */}
            {activeTab === 'implants' && (
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {tx('Titanium vs. Zirconia Implants', 'टायटॅनियम आणि झिरकोनिया इम्प्लांट तुलना')}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {tx(
                    'Toggle material below to inspect surface sheen and bone-collar anatomy in the 3D cross-section.',
                    'खालील पर्याय निवडून ३D मॉडेलमध्ये टायटॅनियम व झिरकोनियाचा फरक पहा.'
                  )}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg bg-[#071C31] p-1">
                  <button
                    type="button"
                    onClick={() => setImplantMaterial('titanium')}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      implantMaterial === 'titanium'
                        ? 'bg-[#00A896] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tx('Grade-5 Titanium', 'ग्रेड-५ टायटॅनियम')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setImplantMaterial('zirconia')}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      implantMaterial === 'zirconia'
                        ? 'bg-[#00A896] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tx('All-White Zirconia', 'पांढरा झिरकोनिया')}
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/15 text-slate-400">
                        <th className="py-2 pr-2 font-medium">{tx('Property', 'गुणधर्म')}</th>
                        <th
                          className={`py-2 px-2 font-semibold ${
                            implantMaterial === 'titanium' ? 'text-[#5EEAD4]' : 'text-slate-300'
                          }`}
                        >
                          {tx('Titanium', 'टायटॅनियम')}
                        </th>
                        <th
                          className={`py-2 pl-2 font-semibold ${
                            implantMaterial === 'zirconia' ? 'text-[#5EEAD4]' : 'text-slate-300'
                          }`}
                        >
                          {tx('Zirconia', 'झिरकोनिया')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {implantRows.map((row) => (
                        <tr key={row.metric}>
                          <td className="py-2 pr-2 text-slate-300 font-medium align-top">
                            {row.metric}
                          </td>
                          <td
                            className={`py-2 px-2 text-[11px] leading-snug align-top ${
                              implantMaterial === 'titanium' ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {row.titanium}
                          </td>
                          <td
                            className={`py-2 pl-2 text-[11px] leading-snug align-top ${
                              implantMaterial === 'zirconia' ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {row.zirconia}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB B: ROOT CANAL TREATMENT */}
            {activeTab === 'rct' && (
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {tx('Painless Root Canal Sequence', 'वेदनारहित रूट कॅनालचे ४ टप्पे')}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {tx(
                    'Step through all four stages showing enamel, dentin, and dual root canals.',
                    'इनॅमल, डेंटिन आणि दातांच्या मुळांच्या साफसफाईचे चारही टप्पे येथे पहा.'
                  )}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {(isMarathi ? RCT_STAGES_MR : RCT_STAGES).map((stage, idx) => {
                    const active = rctStage === idx;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        onClick={() => setRctStage(idx as RctStageIndex)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00A896] border-[#00A896] text-white'
                            : 'bg-[#071C31] border-white/10 text-slate-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <span className="font-mono tabular-nums text-[11px] opacity-80">
                          0{stage.step}
                        </span>
                        <span className="truncate">{stage.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-white/12">
                  <p className="text-xs font-mono tabular-nums text-[#5EEAD4]">
                    {isMarathi ? `टप्पा ०${currentRct.step} / ०४` : `Stage 0${currentRct.step} of 04`}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-semibold text-white">
                    {currentRct.label}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {currentRct.summary}
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <p className="text-xs font-medium text-slate-400">
                      {tx('Highlighted structures', 'दाखवलेले भाग')}
                    </p>
                    <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                      {currentRct.layersActive.join('  ·  ')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB C: PEDIATRIC CARE */}
            {activeTab === 'pediatric' && (
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {tx('Kids Dentistry & Growth Guidance', 'लहान मुलांची दंत सेवा')}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {tx(
                    'Gentle care protecting baby teeth and guiding healthy adult alignment.',
                    'दुधाच्या दातांचे रक्षण आणि कायमच्या दातांच्या योग्य वाढीसाठी सुरक्षित उपचार.'
                  )}
                </p>

                <div className="mt-4 flex flex-col gap-1.5">
                  {PEDIATRIC_TREATMENTS.map((item) => {
                    const active = pediatricMode === item.id;
                    const mrItem = PEDIATRIC_TREATMENTS_MR[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPediatricMode(item.id)}
                        className={`flex items-center justify-between gap-3 rounded-lg px-3.5 py-2 text-left text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00A896] border-[#00A896] text-white'
                            : 'bg-[#071C31] border-white/10 text-slate-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{isMarathi ? mrItem.title : item.title}</span>
                        <span className="font-mono tabular-nums text-[11px] opacity-85 whitespace-nowrap shrink-0">
                          {isMarathi ? mrItem.ageRange : item.ageRange}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-4 border-t border-white/12">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5EEAD4]">
                    <span>{currentPediatric.material}</span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{currentPediatric.ageRange}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {currentPediatric.summary}
                  </p>
                  <p className="mt-2.5 text-xs font-medium text-white">
                    {tx('Clinical benefit: ', 'मुख्य फायदा: ')}
                    <span className="font-normal text-slate-300">{currentPediatric.benefit}</span>
                  </p>
                </div>
              </div>
            )}

            {/* TAB D: ORTHODONTICS */}
            {activeTab === 'ortho' && (
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {tx('Braces & Invisible Aligners', 'ब्रेसेस आणि क्लियर अलायनर्स')}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {tx(
                    'Switch between all three systems and preview crowding correction in 3D.',
                    'तिन्ही प्रकार बदलून पहा आणि ३D मध्ये दात सरळ कसे होतात ते तपासा.'
                  )}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-lg bg-[#071C31] p-1">
                  {ORTHO_OPTIONS.map((opt) => {
                    const active = orthoMode === opt.id;
                    const mrOpt = ORTHO_OPTIONS_MR[opt.id];
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOrthoMode(opt.id)}
                        className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#00A896] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {isMarathi ? mrOpt.shortTitle : opt.shortTitle}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="text-slate-400">{tx('Preview:', 'पहा:')}</span>
                  <button
                    type="button"
                    onClick={() => setOrthoAlignment(0)}
                    className={`underline underline-offset-4 transition-colors cursor-pointer ${
                      orthoAlignment < 0.2 ? 'text-[#5EEAD4] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tx('Before (Crowded)', 'आधी (वाकडे दात)')}
                  </button>
                  <span className="text-white/25">/</span>
                  <button
                    type="button"
                    onClick={() => setOrthoAlignment(1)}
                    className={`underline underline-offset-4 transition-colors cursor-pointer ${
                      orthoAlignment > 0.8 ? 'text-[#5EEAD4] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tx('After (Aligned Arch)', 'नंतर (सरळ दात)')}
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t border-white/12">
                  <h4 className="font-display text-lg font-semibold text-white">
                    {currentOrtho.title}
                  </h4>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                    <span>{currentOrtho.visibility}</span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-[#5EEAD4]">
                      {currentOrtho.typicalDuration}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {currentOrtho.summary}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                    {currentOrtho.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-[#00A896] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Contextual Consultation Link */}
            <div className="mt-5 pt-4 border-t border-white/12 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                {tx('Includes digital X-ray review', 'डिजिटल एक्स-रे तपासणीसह')}
              </span>
              <button
                type="button"
                onClick={() =>
                  onConsultProcedure(
                    activeTab === 'ortho' && orthoMode !== 'aligner'
                      ? 'Metal / Ceramic Orthodontic Braces'
                      : currentTabMeta.bookingValue
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{tx('Book this treatment', 'हा उपचार बुक करा')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
