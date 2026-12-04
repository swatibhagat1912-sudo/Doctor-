import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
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
import { DentalExplorerCanvas } from './DentalExplorerCanvas';

interface DentalExplorerSectionProps {
  activeTab: ExplorerTabId;
  onChangeTab: (tab: ExplorerTabId) => void;
  onConsultProcedure: (treatmentName: string) => void;
}

const TABS: { id: ExplorerTabId; code: string; label: string; bookingValue: string }[] = [
  {
    id: 'implants',
    code: '01',
    label: 'Dental Implants',
    bookingValue: 'Dental Implants (Titanium / Zirconia)',
  },
  {
    id: 'rct',
    code: '02',
    label: 'Root Canal (RCT)',
    bookingValue: 'Painless Root Canal Treatment (RCT)',
  },
  {
    id: 'pediatric',
    code: '03',
    label: 'Kids Dentistry',
    bookingValue: 'Kids Dentistry (Pediatric Crown / Fluoride / Space Maintainer)',
  },
  {
    id: 'ortho',
    code: '04',
    label: 'Braces & Aligners',
    bookingValue: 'Orofit Invisible Clear Aligners',
  },
];

export function DentalExplorerSection({
  activeTab,
  onChangeTab,
  onConsultProcedure,
}: DentalExplorerSectionProps) {
  const [implantMaterial, setImplantMaterial] = useState<ImplantMaterialType>('titanium');
  const [implantCutaway, setImplantCutaway] = useState<boolean>(true);
  const [rctStage, setRctStage] = useState<RctStageIndex>(0);
  const [pediatricMode, setPediatricMode] = useState<PediatricModeId>('ssc');
  const [orthoMode, setOrthoMode] = useState<OrthoModeId>('aligner');
  const [orthoAlignment, setOrthoAlignment] = useState<number>(0.85);

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const currentRct = RCT_STAGES[rctStage];
  const currentPediatric =
    PEDIATRIC_TREATMENTS.find((item) => item.id === pediatricMode) ?? PEDIATRIC_TREATMENTS[0];
  const currentOrtho = ORTHO_OPTIONS.find((item) => item.id === orthoMode) ?? ORTHO_OPTIONS[0];

  return (
    <section
      id="studio"
      className="bg-[#0A2540] text-white py-20 lg:py-28 scroll-mt-16"
    >
      {/* Secondary anchor alias for Pediatric Care links */}
      <div id="pediatric" className="sr-only" aria-hidden="true" />

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-10 border-b border-white/12">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-[13px] font-medium text-[#5EEAD4]">
              Interactive 3D Treatment Studio &amp; Material Science
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Inspect every layer before you begin treatment
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Informed consent starts with visual clarity. Rotate, explode, and compare our exact clinical assemblies in real time across implantology, endodontics, pediatric care, and orthodontics.
          </p>
        </div>

        {/* Interactive 4-Tab Bar (functional segmented button controls) */}
        <div
          role="tablist"
          aria-label="3D Dental Procedure Explorer"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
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
                className={`inline-flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#00A896] text-white'
                    : 'bg-[#103050] text-slate-300 hover:bg-[#173E66] hover:text-white'
                }`}
              >
                <span className="font-mono tabular-nums text-xs opacity-80">{tab.code}.</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main 12-Column Interactive Studio Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Unified WebGL 3D Viewport (7 cols) */}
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

          {/* Right: Clinical Specification & Interactive Controls (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#0F2D4B] border border-white/10 p-6 sm:p-8">
            {/* TAB A: DENTAL IMPLANTS */}
            {activeTab === 'implants' && (
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold text-white">
                    Titanium vs. Zirconia Implants
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Compare biocompatible surgical titanium fixtures with metal-free monolithic zirconia. Toggle the material below to observe surface reflectance and bone-collar anatomy in the 3D cross-section.
                </p>

                {/* Interactive Material Selector */}
                <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-lg bg-[#071C31] p-1">
                  <button
                    type="button"
                    onClick={() => setImplantMaterial('titanium')}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      implantMaterial === 'titanium'
                        ? 'bg-[#00A896] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Grade-5 Titanium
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
                    All-White Zirconia
                  </button>
                </div>

                {/* Material Science Comparison Table */}
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/15 text-slate-400">
                        <th className="py-2 pr-2 font-medium">Property</th>
                        <th
                          className={`py-2 px-2 font-semibold ${
                            implantMaterial === 'titanium' ? 'text-[#5EEAD4]' : 'text-slate-300'
                          }`}
                        >
                          Titanium
                        </th>
                        <th
                          className={`py-2 pl-2 font-semibold ${
                            implantMaterial === 'zirconia' ? 'text-[#5EEAD4]' : 'text-slate-300'
                          }`}
                        >
                          Zirconia
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {IMPLANT_COMPARISON.map((row) => (
                        <tr key={row.metric}>
                          <td className="py-2.5 pr-2 text-slate-300 font-medium align-top">
                            {row.metric}
                          </td>
                          <td
                            className={`py-2.5 px-2 font-mono tabular-nums text-[11px] leading-snug align-top ${
                              implantMaterial === 'titanium' ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {row.titanium}
                          </td>
                          <td
                            className={`py-2.5 pl-2 font-mono tabular-nums text-[11px] leading-snug align-top ${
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

                <p className="mt-4 text-xs text-slate-400">
                  Visible layers: Enamel-grade zirconia crown · Internal retention screw · Conical hex abutment · Gingival cuff · Trabecular jawbone crest.
                </p>
              </div>
            )}

            {/* TAB B: ROOT CANAL TREATMENT */}
            {activeTab === 'rct' && (
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Painless Root Canal Sequence
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Step through all four stages of rotary endodontic therapy inside a sagittal molar cutaway showing enamel, inner dentin, and dual curved root canals.
                </p>

                {/* 4-Stage Interactive Selector */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {RCT_STAGES.map((stage, idx) => {
                    const active = rctStage === idx;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        onClick={() => setRctStage(idx as RctStageIndex)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium border transition-colors cursor-pointer ${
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

                {/* Active Stage Clinical Detail */}
                <div className="mt-6 pt-5 border-t border-white/12">
                  <p className="text-xs font-mono tabular-nums text-[#5EEAD4]">
                    Stage 0{currentRct.step} of 04
                  </p>
                  <h4 className="mt-1 font-display text-lg font-semibold text-white">
                    {currentRct.label}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {currentRct.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10">
                    <p className="text-xs font-medium text-slate-400">
                      Highlighted anatomical structures
                    </p>
                    <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
                      {currentRct.layersActive.join('  ·  ')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB C: PEDIATRIC CARE (KIDS DENTISTRY) */}
            {activeTab === 'pediatric' && (
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Kids Dentistry &amp; Growth Guidance
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Gentle, child-friendly preventive and restorative care designed to protect primary teeth and guide adult teeth into natural alignment.
                </p>

                {/* 5-Treatment Switcher */}
                <div className="mt-5 flex flex-col gap-1.5">
                  {PEDIATRIC_TREATMENTS.map((item) => {
                    const active = pediatricMode === item.id;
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
                        <span className="truncate">{item.title}</span>
                        <span className="font-mono tabular-nums text-[11px] opacity-85 whitespace-nowrap shrink-0">
                          {item.ageRange}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Pediatric Detail */}
                <div className="mt-5 pt-4 border-t border-white/12">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5EEAD4]">
                    <span>{currentPediatric.material}</span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{currentPediatric.ageRange}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {currentPediatric.summary}
                  </p>
                  <p className="mt-3 text-xs font-medium text-white">
                    Clinical benefit: <span className="font-normal text-slate-300">{currentPediatric.benefit}</span>
                  </p>
                </div>
              </div>
            )}

            {/* TAB D: ORTHODONTICS (BRACES & CLEAR ALIGNERS) */}
            {activeTab === 'ortho' && (
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Braces &amp; Invisible Aligners
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Switch live across our three orthodontic systems on the 6-tooth maxillary arch, and drag the Arch Align slider inside the 3D viewport to preview crowding correction.
                </p>

                {/* 3-System Segmented Switch */}
                <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-lg bg-[#071C31] p-1">
                  {ORTHO_OPTIONS.map((opt) => {
                    const active = orthoMode === opt.id;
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
                        {opt.shortTitle}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Before / After Crowding Preview buttons */}
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Preview:</span>
                  <button
                    type="button"
                    onClick={() => setOrthoAlignment(0)}
                    className={`underline underline-offset-4 transition-colors cursor-pointer ${
                      orthoAlignment < 0.2 ? 'text-[#5EEAD4] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Before (Crowded)
                  </button>
                  <span className="text-white/25">/</span>
                  <button
                    type="button"
                    onClick={() => setOrthoAlignment(1)}
                    className={`underline underline-offset-4 transition-colors cursor-pointer ${
                      orthoAlignment > 0.8 ? 'text-[#5EEAD4] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    After (Aligned Arch)
                  </button>
                </div>

                {/* Key Metrics (tabular, unboxed) */}
                <div className="mt-5 pt-4 border-t border-white/12">
                  <h4 className="font-display text-lg font-semibold text-white">
                    {currentOrtho.title}
                  </h4>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                    <span>{currentOrtho.visibility}</span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-[#5EEAD4]">
                      {currentOrtho.typicalDuration}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {currentOrtho.summary}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-200">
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
            <div className="mt-7 pt-5 border-t border-white/12 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Includes personalized digital X-ray review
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
                <span>Book this treatment</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
