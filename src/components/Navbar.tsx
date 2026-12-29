import { useEffect, useState } from 'react';
import { Languages, MapPin, Menu, Phone, Pointer, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';
import { CLINIC_INFO_MR } from '../data/marathiData';

interface NavbarProps {
  onSelectExplorerTab: (tab: ExplorerTabId) => void;
}

export function Navbar({ onSelectExplorerTab }: NavbarProps) {
  const { isMarathi, toggleLang, tx } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string, tab?: ExplorerTabId) => {
    setMobileOpen(false);
    if (tab) {
      onSelectExplorerTab(tab);
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/92 backdrop-blur-md border-b border-slate-200/90'
          : 'bg-white/85 backdrop-blur-sm border-b border-slate-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 lg:gap-6 px-5 sm:px-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
          className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold tracking-tight text-[#0A2540] whitespace-nowrap shrink-0"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#0A2540" />
            <path
              d="M11.2 8.5C9.2 8.5 7.8 10.2 7.8 12.6C7.8 16.5 9.8 20.6 11.4 23.2C12 24.1 13.1 24 13.5 23L15.1 18.8C15.4 18 16.6 18 16.9 18.8L18.5 23C18.9 24 20 24.1 20.6 23.2C22.2 20.6 24.2 16.5 24.2 12.6C24.2 10.2 22.8 8.5 20.8 8.5C19.1 8.5 17.8 9.6 16 9.6C14.2 9.6 12.9 8.5 11.2 8.5Z"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 13.5H19.5"
              stroke="#00A896"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span className={isMarathi ? 'font-devanagari' : ''}>
            {isMarathi ? CLINIC_INFO_MR.brandShort : CLINIC_INFO.brandShort}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-600 ${
            isMarathi ? 'font-devanagari' : ''
          }`}
        >
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#studio', 'implants');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            {tx('3D Studio', '३D स्टुडिओ')}
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#studio', 'pediatric');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            {tx('Pediatric Care', 'बालदंत सेवा')}
          </a>
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#services');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            {tx('Services', 'सेवा')}
          </a>
          <a
            href="#doctors"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#doctors');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            {tx('About Doctors', 'डॉक्टर माहिती')}
          </a>
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#faq');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            {tx('Pricing & FAQ', 'माहिती व प्रश्न')}
          </a>
          <a
            href={CLINIC_INFO.mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tx('Open clinic location on Google Maps', 'गूगल मॅपवर दवाखान्याचा पत्ता पहा')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0A2540] px-2.5 py-1 text-xs font-bold text-sky-400 hover:bg-[#06182B] hover:text-sky-300 border border-sky-400/40 transition-colors whitespace-nowrap shrink-0"
          >
            <Pointer className="h-3.5 w-3.5 rotate-90 text-sky-300 shrink-0" />
            <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span>{tx('Map', 'नकाशा')}</span>
          </a>
        </nav>

        {/* Zone 3: Language toggle (Marathi / English) + Book CTA + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={isMarathi ? 'Switch website to English' : 'वेबसाईट मराठीत पहा'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isMarathi
                ? 'border-[#00A896] bg-[#00A896]/10 text-[#006D61] hover:bg-[#00A896] hover:text-white'
                : 'border-slate-300 bg-white text-[#0A2540] hover:border-[#00A896] hover:text-[#008B7C]'
            }`}
          >
            <Languages className="h-3.5 w-3.5 shrink-0" />
            <span className={isMarathi ? '' : 'font-devanagari'}>
              {isMarathi ? 'English' : 'मराठी'}
            </span>
          </button>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className={`hidden md:inline-flex items-center justify-center rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00A896] transition-colors whitespace-nowrap shrink-0 ${
              isMarathi ? 'font-devanagari' : ''
            }`}
          >
            {tx('Book Appointment', 'अपॉइंटमेंट घ्या')}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0A2540] hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-5 pb-5 pt-3">
          <nav
            aria-label="Mobile navigation"
            className={`flex flex-col divide-y divide-slate-100 ${isMarathi ? 'font-devanagari' : ''}`}
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('Home', 'मुख्यपृष्ठ')}
            </a>
            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#studio', 'implants');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('3D Treatment Studio', '३D उपचार स्टुडिओ')}
            </a>
            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#studio', 'pediatric');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('Pediatric Care', 'लहान मुलांची दंत सेवा')}
            </a>
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#services');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('Services', 'दंत सेवा')}
            </a>
            <a
              href="#doctors"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#doctors');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('About Doctors', 'डॉक्टर माहिती')}
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#faq');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('Pricing & FAQ', 'शुल्क व प्रश्नोत्तरे')}
            </a>
            <a
              href={CLINIC_INFO.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="my-2 inline-flex w-fit items-center gap-1.5 rounded-md bg-[#0A2540] px-3 py-1.5 text-xs font-bold text-sky-400 border border-sky-400/40"
            >
              <Pointer className="h-3.5 w-3.5 rotate-90 text-sky-300 shrink-0" />
              <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>{tx('Map', 'नकाशा')}</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              {tx('Contact & Directions', 'संपर्क व पत्ता')}
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className={`inline-flex h-11 items-center justify-center rounded-lg bg-[#0A2540] px-5 text-sm font-semibold text-white ${
                isMarathi ? 'font-devanagari' : ''
              }`}
            >
              {tx('Book Appointment', 'अपॉइंटमेंट घ्या')}
            </a>
            <a
              href={CLINIC_INFO.phoneHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 text-sm font-semibold text-[#0A2540] font-mono tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#00A896]" />
              {tx('Emergency', 'तातडीचा कॉल')} {CLINIC_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
