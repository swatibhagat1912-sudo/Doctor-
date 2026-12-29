import { useState } from 'react';
import { ArrowRight, Phone, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';
import { CLINIC_INFO_MR } from '../data/marathiData';
import { HeroToothCanvas } from './HeroToothCanvas';

interface HeroSectionProps {
  onBookNow: () => void;
  onJumpToTab: (tab: ExplorerTabId) => void;
}

export function HeroSection({ onBookNow, onJumpToTab }: HeroSectionProps) {
  const { isMarathi, tx } = useLanguage();
  const [suiteImgFailed, setSuiteImgFailed] = useState(false);

  return (
    <section id="home" className="bg-white">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pt-4 pb-5 lg:pt-5 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              {/* Enlarged Bharti Dental Clinic Brand Line */}
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <p
                  className={`font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-[#0A2540] leading-tight ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {isMarathi ? CLINIC_INFO_MR.name : CLINIC_INFO.name}
                </p>
                <span className="font-devanagari text-sm sm:text-base font-semibold text-[#008B7C]">
                  {isMarathi ? CLINIC_INFO_MR.division : CLINIC_INFO.marathiName}
                </span>
              </div>
              {!isMarathi && (
                <p className="mt-0.5 text-xs font-semibold text-[#008B7C]">
                  {CLINIC_INFO.division}
                </p>
              )}

              <h1
                className={`mt-3 font-display font-bold tracking-[-0.025em] text-[#0A2540] leading-[1.1] ${
                  isMarathi ? 'font-devanagari' : ''
                }`}
                style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.85rem)' }}
              >
                {tx(
                  'Precision Implantology & Advanced Orthodontics',
                  'अचूक डेंटल इम्प्लांट आणि आधुनिक ऑर्थोडॉन्टिक उपचार'
                )}
              </h1>

              <p
                className={`mt-3 max-w-xl text-sm sm:text-[15px] leading-[1.6] text-slate-600 ${
                  isMarathi ? 'font-devanagari' : ''
                }`}
              >
                {tx(
                  'Super Speciality Dental Implant & Orthodontic Centre in Aurangabad (Chhatrapati Sambhaji Nagar). Led by Dr. Balaji R. Gimekar and Dr. Trupti B. Gimekar for biocompatible Titanium & Zirconia implants, painless RCT, braces, and gentle pediatric care.',
                  'औरंगाबाद (छत्रपती संभाजीनगर) येथील सुपर स्पेशालिटी डेंटल इम्प्लांट आणि ऑर्थोडॉन्टिक सेंटर. डॉ. बालाजी आर. गिमेकर व डॉ. तृप्ती बी. गिमेकर यांच्या मार्गदर्शनाखाली सुरक्षित टायटॅनियम/झिरकोनिया इम्प्लांट, वेदनारहित रूट कॅनाल, ब्रेसेस आणि बालदंत उपचार.'
                )}
              </p>

              {/* Primary & Secondary Action Pair */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBookNow}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A896] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#008B7C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  <span>{tx('Book Appointment', 'अपॉइंटमेंट घ्या')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2540] hover:border-[#0A2540] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4 text-[#00A896]" />
                  <span className={isMarathi ? 'font-devanagari' : ''}>
                    {tx('Emergency Call', 'तातडीचा कॉल')}
                  </span>
                  <span className="font-mono tabular-nums text-[13px] text-slate-600">
                    {CLINIC_INFO.phoneDisplay}
                  </span>
                </a>
              </div>
            </div>

            {/* Key Specialty Shortcuts */}
            <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <button
                type="button"
                onClick={() => onJumpToTab('rct')}
                className="group text-left cursor-pointer"
              >
                <p
                  className={`font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Painless RCT', 'वेदनारहित रूट कॅनाल')}
                </p>
                <p
                  className={`mt-0.5 text-xs leading-snug text-slate-500 ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Rotary cleaning & biocompatible seal.', 'रोटरी साफसफाई व सुरक्षित फिलिंग.')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTab('ortho')}
                className="group text-left cursor-pointer"
              >
                <p
                  className={`font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Invisible Aligners', 'क्लियर अलायनर्स')}
                </p>
                <p
                  className={`mt-0.5 text-xs leading-snug text-slate-500 ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Orofit clear trays & braces.', 'ओरोफिट अदृश्य ट्रे आणि ब्रेसेस.')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTab('pediatric')}
                className="group text-left cursor-pointer"
              >
                <p
                  className={`font-display text-sm font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Pediatric Care', 'बालदंत सेवा')}
                </p>
                <p
                  className={`mt-0.5 text-xs leading-snug text-slate-500 ${
                    isMarathi ? 'font-devanagari' : ''
                  }`}
                >
                  {tx('Kids crowns, fluoride & space guides.', 'मुलांच्या कॅप्स, फ्लोराइड व काळजी.')}
                </p>
              </button>
            </div>
          </div>

          {/* Right Column: Compact Titanium Implant 3D Box + Safety & Sterilization Image side-by-side */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
            <div className="sm:col-span-7 flex">
              <HeroToothCanvas />
            </div>

            <div className="sm:col-span-5 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]">
              <div className="relative flex-1 min-h-[190px] sm:min-h-[210px] bg-slate-200 overflow-hidden">
                {!suiteImgFailed ? (
                  <img
                    src={CLINIC_INFO.images.clinicSuite}
                    alt={tx(
                      'Sterile dental operatory suite with autoclave safety standards',
                      'निर्जंतुक आधुनिक दंत उपचार कक्ष व सुरक्षा मानके'
                    )}
                    referrerPolicy="no-referrer"
                    onError={() => setSuiteImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-[#0A2540] flex flex-col items-center justify-center p-4 text-center text-white">
                    <ShieldCheck className="h-8 w-8 text-[#00A896]" />
                  </div>
                )}
              </div>

              <div className={`p-3.5 bg-white border-t border-slate-200 ${isMarathi ? 'font-devanagari' : ''}`}>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#008B7C]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{tx('Safety & Sterilization', 'सुरक्षा व निर्जंतुकीकरण')}</span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-[#0A2540] leading-snug">
                  {tx('Autoclave-tracked sterile care', '१००% ऑटोक्लेव्ह निर्जंतुक उपचार')}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">
                  {tx(
                    'Sealed-pouch tools, low-dose RVG X-rays & clear written pricing.',
                    'सीलबंद पाऊच उपकरणे, डिजिटल RVG एक्स-रे आणि स्पष्ट लेखी दर.'
                  )}
                </p>
                <div className="mt-2.5 pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <div>
                    <p className="font-mono tabular-nums text-xs font-bold text-[#0A2540]">100%</p>
                    <p className="text-[10px] text-slate-500">{tx('Autoclaved', 'निर्जंतुक')}</p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xs font-bold text-[#0A2540]">RVG</p>
                    <p className="text-[10px] text-slate-500">{tx('Digital X-ray', 'डिजिटल एक्स-रे')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column clinic consultation strip */}
      <div className="border-y border-slate-200 bg-[#F8FAFC]">
        <div
          className={`mx-auto max-w-[1280px] px-5 sm:px-8 py-3.5 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 lg:divide-x lg:divide-slate-200 ${
            isMarathi ? 'font-devanagari' : ''
          }`}
        >
          <div className="lg:pr-6">
            <p className="text-xs font-medium text-slate-500">
              {tx('Morning Session (Mon – Sat)', 'सकाळची वेळ (सोम – शनि)')}
            </p>
            <p className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-[#0A2540]">
              {isMarathi ? CLINIC_INFO_MR.hours.morning : CLINIC_INFO.hours.morning}
            </p>
          </div>
          <div className="lg:px-6">
            <p className="text-xs font-medium text-slate-500">
              {tx('Evening Session (Mon – Sat)', 'सायंकाळची वेळ (सोम – शनि)')}
            </p>
            <p className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-[#0A2540]">
              {isMarathi ? CLINIC_INFO_MR.hours.evening : CLINIC_INFO.hours.evening}
            </p>
          </div>
          <div className="lg:px-6">
            <p className="text-xs font-medium text-slate-500">
              {tx('Sunday & Urgent Care', 'रविवार व तातडीची सेवा')}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#0A2540]">
              {isMarathi ? CLINIC_INFO_MR.hours.sunday : CLINIC_INFO.hours.sunday}
            </p>
          </div>
          <div className="lg:pl-6">
            <p className="text-xs font-medium text-slate-500">
              {tx('Aurangabad Centre', 'औरंगाबाद केंद्र')}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#0A2540] truncate">
              {tx('TV Centre, Hudco, N-11', 'टी.व्ही. सेंटर, हडको, एन-११')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
