import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';

interface FooterProps {
  onSelectExplorerTab: (tab: ExplorerTabId) => void;
  onOpenAdmin: () => void;
}

export function Footer({ onSelectExplorerTab, onOpenAdmin }: FooterProps) {
  const scrollTo = (selector: string, tab?: ExplorerTabId) => {
    if (tab) onSelectExplorerTab(tab);
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="bg-[#0A2540] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand & Identity */}
          <div className="lg:col-span-4">
            <p className="font-display text-lg font-bold tracking-tight text-white">
              {CLINIC_INFO.name}
            </p>
            <p className="mt-1 font-devanagari text-sm text-[#5EEAD4]">
              {CLINIC_INFO.marathiName} · {CLINIC_INFO.division}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400 max-w-sm">
              {CLINIC_INFO.tagline}. Directed by Dr. Balaji R. Gimekar (B.D.S., D. Ortho. T. Mumbai, LL.B., LL.M.) and Dr. Trupti B. Gimekar (B.D.S., D. Ortho.).
            </p>
            <p className="mt-4 font-mono text-xs text-slate-400">{CLINIC_INFO.website}</p>
          </div>

          {/* Navigation Mirror */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-white">Explore</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#home');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#studio', 'implants');
                  }}
                  className="hover:text-white transition-colors"
                >
                  3D Treatment Studio
                </a>
              </li>
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#studio', 'pediatric');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Pediatric Care
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#services');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Clinical Services
                </a>
              </li>
              <li>
                <a
                  href="#doctors"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#doctors');
                  }}
                  className="hover:text-white transition-colors"
                >
                  About Doctors
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#faq');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Pricing &amp; FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Consultation Timings */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-white">Consultation Timings</p>
            <dl className="mt-3 space-y-2 text-xs">
              <div>
                <dt className="text-slate-400">Morning (Mon – Sat)</dt>
                <dd className="font-mono tabular-nums text-white">{CLINIC_INFO.hours.morning}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Evening (Mon – Sat)</dt>
                <dd className="font-mono tabular-nums text-white">{CLINIC_INFO.hours.evening}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Sunday</dt>
                <dd className="text-[#5EEAD4]">{CLINIC_INFO.hours.sunday}</dd>
              </div>
            </dl>
          </div>

          {/* Address & Emergency Contact */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-white">Address &amp; Emergency</p>
            <address className="mt-3 not-italic text-xs leading-relaxed text-slate-300">
              {CLINIC_INFO.addressLine1},<br />
              {CLINIC_INFO.addressLine2},<br />
              {CLINIC_INFO.cityLine}
            </address>
            <div className="mt-3 space-y-1 text-xs">
              <p>
                <span className="text-slate-400">Emergency: </span>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="font-mono tabular-nums font-semibold text-white hover:text-[#5EEAD4] transition-colors"
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${CLINIC_INFO.email}`}
                  className="text-slate-300 hover:text-white transition-colors break-all"
                >
                  {CLINIC_INFO.email}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-[11px] leading-relaxed text-slate-400">
          <p className="max-w-3xl">
            Clinical Disclaimer: Interactive 3D models and material comparisons displayed on this website are educational visualizations designed to aid patient understanding. Individual diagnosis, implant candidacy, orthodontic timelines, and treatment costs are confirmed only after an in-person examination and radiograph by a licensed dentist.
          </p>
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0 text-slate-400">
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenAdmin();
              }}
              className="hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              Doctor Admin
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <p>© {new Date().getFullYear()} {CLINIC_INFO.name}. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
