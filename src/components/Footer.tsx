import { useLanguage } from '../context/LanguageContext';
import { CLINIC_INFO, type ExplorerTabId } from '../data/clinicData';
import { CLINIC_INFO_MR } from '../data/marathiData';

interface FooterProps {
  onSelectExplorerTab: (tab: ExplorerTabId) => void;
  onOpenAdmin: () => void;
}

export function Footer({ onSelectExplorerTab, onOpenAdmin }: FooterProps) {
  const { isMarathi, tx } = useLanguage();

  const scrollTo = (selector: string, tab?: ExplorerTabId) => {
    if (tab) onSelectExplorerTab(tab);
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="bg-[#0A2540] text-slate-300 border-t border-white/10">
      <div className={`mx-auto max-w-[1280px] px-5 sm:px-8 py-6 lg:py-8 ${isMarathi ? 'font-devanagari' : ''}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Brand & Identity */}
          <div className="lg:col-span-4">
            <p className="font-display text-lg font-bold tracking-tight text-white">
              {isMarathi ? CLINIC_INFO_MR.name : CLINIC_INFO.name}
            </p>
            <p className="mt-1 font-devanagari text-sm text-[#5EEAD4]">
              {isMarathi
                ? CLINIC_INFO_MR.division
                : `${CLINIC_INFO.marathiName} · ${CLINIC_INFO.division}`}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400 max-w-sm">
              {isMarathi
                ? `${CLINIC_INFO_MR.tagline}. संचालक: डॉ. बालाजी आर. गिमेकर (B.D.S., D. Ortho. T. मुंबई, LL.B., LL.M.) आणि डॉ. तृप्ती बी. गिमेकर (B.D.S., D. Ortho.).`
                : `${CLINIC_INFO.tagline}. Directed by Dr. Balaji R. Gimekar (B.D.S., D. Ortho. T. Mumbai, LL.B., LL.M.) and Dr. Trupti B. Gimekar (B.D.S., D. Ortho.).`}
            </p>
            <p className="mt-3 font-mono text-xs text-slate-400">{CLINIC_INFO.website}</p>
          </div>

          {/* Navigation Mirror */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-white">{tx('Explore', 'विभाग')}</p>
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
                  {tx('Home', 'मुख्यपृष्ठ')}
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
                  {tx('3D Treatment Studio', '३D उपचार स्टुडिओ')}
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
                  {tx('Pediatric Care', 'बालदंत सेवा')}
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
                  {tx('Clinical Services', 'दंत सेवा')}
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
                  {tx('About Doctors', 'डॉक्टर माहिती')}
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
                  {tx('Pricing & FAQ', 'शुल्क व प्रश्नोत्तरे')}
                </a>
              </li>
            </ul>
          </div>

          {/* Consultation Timings */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-white">
              {tx('Consultation Timings', 'दवाखान्याच्या वेळा')}
            </p>
            <dl className="mt-3 space-y-2 text-xs">
              <div>
                <dt className="text-slate-400">{tx('Morning (Mon – Sat)', 'सकाळी (सोम – शनि)')}</dt>
                <dd className="font-mono tabular-nums text-white">
                  {isMarathi ? CLINIC_INFO_MR.hours.morning : CLINIC_INFO.hours.morning}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">{tx('Evening (Mon – Sat)', 'सायंकाळी (सोम – शनि)')}</dt>
                <dd className="font-mono tabular-nums text-white">
                  {isMarathi ? CLINIC_INFO_MR.hours.evening : CLINIC_INFO.hours.evening}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">{tx('Sunday', 'रविवार')}</dt>
                <dd className="text-[#5EEAD4]">
                  {isMarathi ? CLINIC_INFO_MR.hours.sunday : CLINIC_INFO.hours.sunday}
                </dd>
              </div>
            </dl>
          </div>

          {/* Address & Emergency Contact */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-white">
              {tx('Address & Emergency', 'पत्ता व तातडीचा संपर्क')}
            </p>
            <address className="mt-3 not-italic text-xs leading-relaxed text-slate-300">
              {isMarathi ? CLINIC_INFO_MR.addressLine1 : CLINIC_INFO.addressLine1},<br />
              {isMarathi ? CLINIC_INFO_MR.addressLine2 : CLINIC_INFO.addressLine2},<br />
              {isMarathi ? CLINIC_INFO_MR.cityLine : CLINIC_INFO.cityLine}
            </address>
            <div className="mt-3 space-y-1 text-xs">
              <p>
                <span className="text-slate-400">{tx('Emergency: ', 'तातडीचा कॉल: ')}</span>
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
        <div className="mt-5 border-t border-white/10 pt-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-[11px] leading-relaxed text-slate-400">
          <p className="max-w-3xl">
            {tx(
              'Clinical Disclaimer: Interactive 3D models and material comparisons displayed on this website are educational visualizations designed to aid patient understanding. Individual diagnosis, implant candidacy, orthodontic timelines, and treatment costs are confirmed only after an in-person examination and radiograph by a licensed dentist.',
              'सूचना: या वेबसाईटवरील ३D मॉडेल्स आणि माहिती केवळ रुग्णांच्या समजुतीसाठी आहे. प्रत्यक्ष तपासणी व एक्स-रेनंतरच योग्य निदान, उपचार कालावधी आणि खर्च निश्चित केला जातो.'
            )}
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
              {tx('Doctor Admin', 'डॉक्टर अ‍ॅडमिन')}
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <p>
              © {new Date().getFullYear()}{' '}
              {isMarathi ? CLINIC_INFO_MR.name : CLINIC_INFO.name}.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
