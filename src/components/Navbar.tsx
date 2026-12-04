import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';

interface NavbarProps {
  onSelectExplorerTab: (tab: ExplorerTabId) => void;
}

export function Navbar({ onSelectExplorerTab }: NavbarProps) {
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
      {/* Strict 3-zone Top Bar Contract: Brand wordmark — 5 nav links — 1 primary CTA */}
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand wordmark (single line, no adjacent subtitle/tags) */}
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
          <span>{CLINIC_INFO.brandShort}</span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#studio', 'implants');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            3D Studio
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#studio', 'pediatric');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Pediatric Care
          </a>
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#services');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#doctors"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#doctors');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            About Doctors
          </a>
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#faq');
            }}
            className="py-1 hover:text-[#0A2540] hover:underline underline-offset-8 decoration-[#00A896] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Pricing &amp; FAQ
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA (desktop) + mobile menu toggle */}
        <div className="flex items-center shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00A896] transition-colors whitespace-nowrap shrink-0"
          >
            Book Appointment
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#0A2540] hover:bg-slate-50 transition-colors cursor-pointer"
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
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-slate-100">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              Home
            </a>
            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#studio', 'implants');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              3D Treatment Studio
            </a>
            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#studio', 'pediatric');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              Pediatric Care
            </a>
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#services');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              Services
            </a>
            <a
              href="#doctors"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#doctors');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              About Doctors
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#faq');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              Pricing &amp; FAQ
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className="py-3 text-sm font-medium text-[#0A2540]"
            >
              Contact &amp; Directions
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0A2540] px-5 text-sm font-semibold text-white"
            >
              Book Appointment
            </a>
            <a
              href={CLINIC_INFO.phoneHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 text-sm font-semibold text-[#0A2540] font-mono tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#00A896]" />
              Emergency {CLINIC_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
