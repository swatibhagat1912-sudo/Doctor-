import { useEffect, useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CLINIC_INFO, FAQ_ITEMS } from '../data/clinicData';
import { CLINIC_INFO_MR, FAQ_ITEMS_MR } from '../data/marathiData';

type FaqLang = 'en' | 'mr' | 'hi';

const FAQ_ITEMS_HI: Record<
  string,
  { category: string; question: string; answer: string; keyFact: string }
> = {
  'implant-longevity': {
    category: 'इम्प्लांट्स',
    question: 'डेंटल इम्प्लांट कितने साल चलता है?',
    answer:
      'नियमित ब्रशिंग, साफ-सफाई और हर 6 महीने में जांच कराने पर सर्जिकल ग्रेड टाइटेनियम या जिरकोनिया इम्प्लांट जबड़े की हड्डी से मजबूती से जुड़ जाता है और आमतौर पर 20 से 25+ साल (कई बार जीवन भर) चलता है। इसके ऊपर लगा सिरेमिक क्राउन 12 से 18+ साल तक सुरक्षित रहता है।',
    keyFact: 'सही देखभाल के साथ 20–25+ साल की उम्र',
  },
  'titanium-vs-zirconia': {
    category: 'मटेरियल',
    question: 'क्राउन और इम्प्लांट के लिए कौन-सा धातु सबसे सुरक्षित है (टाइटेनियम या जिरकोनिया)?',
    answer:
      'ग्रेड-5 सर्जिकल टाइटेनियम और मोनोलिथिक जिरकोनिया दोनों अंतरराष्ट्रीय स्तर पर सुरक्षित और बायो-कम्पैटिबल हैं। मजबूती के लिए टाइटेनियम सबसे अच्छा है, जबकि जिरकोनिया 100% मेटल-फ्री, सफेद होता है और मसूड़ों के पास काली रेखा नहीं दिखने देता।',
    keyFact: 'ग्रेड-5 टाइटेनियम और 100% मेटल-फ्री जिरकोनिया',
  },
  'rct-pain': {
    category: 'रूट कैनाल',
    question: 'क्या रूट कैनाल (RCT) उपचार में दर्द होता है?',
    answer:
      'आधुनिक रूट कैनाल उपचार सामान्य फिलिंग की तरह आरामदायक होता है। पहले दांत को सुन्न किया जाता है और शांत रोटरी मशीन से संक्रमण साफ किया जाता है, जिससे दांत का दर्द तुरंत कम हो जाता है।',
    keyFact: 'सुन्न करने वाली दवा + आधुनिक रोटरी तकनीक',
  },
  'kids-first-visit': {
    category: 'बाल दंत सेवा',
    question: 'बच्चों को पहली बार डेंटिस्ट के पास किस उम्र में ले जाना चाहिए?',
    answer:
      'बच्चे के 1 साल के होने पर या पहला दूध का दांत आने के 6 महीने के अंदर पहली जांच करानी चाहिए। इससे जबड़े का सही विकास, फ्लोराइड सुरक्षा और शुरुआती सड़न को रोकने में मदद मिलती है।',
    keyFact: '1 साल की उम्र या पहला दांत निकलने पर',
  },
  'timings-emergency': {
    category: 'समय व खर्च',
    question: 'क्लिनिक का समय, जांच शुल्क और इमरजेंसी सेवा क्या है?',
    answer:
      'सोमवार से शनिवार सुबह 9:30–2:00 और शाम 5:30–9:30 बजे तक क्लिनिक खुला रहता है। रविवार को तेज दर्द या इमरजेंसी के लिए +91 8446888007 पर ऑन-कॉल सुविधा उपलब्ध है। हर उपचार से पहले खर्च का स्पष्ट लिखित अनुमान दिया जाता है।',
    keyFact: 'सोम–शनि: 9:30–2:00 व 5:30–9:30 · रवि: इमरजेंसी कॉल',
  },
};

const FAQ_COPY = {
  en: {
    eyebrow: 'Pricing & Patient FAQ',
    heading: 'Clear answers before every procedure',
    sub: 'Treatment costs depend on tooth anatomy, bone density, and material choice (PFM, Full Ceramic, or Zirconia). You receive a clear written estimate before starting.',
    urgentTitle: 'Need an immediate answer or urgent care?',
    urgentDesc: `Routine consultations run Monday – Saturday (${CLINIC_INFO.hours.morning} and ${CLINIC_INFO.hours.evening}). On Sundays we provide emergency on-call care for acute dental pain or trauma.`,
    whatsapp: 'Message on WhatsApp',
  },
  mr: {
    eyebrow: 'खर्च व रुग्णांचे प्रश्न',
    heading: 'प्रत्येक उपचारापूर्वी स्पष्ट उत्तरे',
    sub: 'उपचाराचा खर्च दातांची स्थिती, हाडाची मजबुती आणि निवडलेल्या मटेरियलवर (PFM, सिरॅमिक किंवा झिरकोनिया) अवलंबून असतो. उपचारापूर्वी स्पष्ट लेखी अंदाज दिला जातो.',
    urgentTitle: 'तातडीची मदत किंवा माहिती हवी आहे का?',
    urgentDesc: `सोमवार ते शनिवार (${CLINIC_INFO_MR.hours.morning} आणि ${CLINIC_INFO_MR.hours.evening}). रविवारी तातडीच्या दुखण्यासाठी ऑन-कॉल सेवा उपलब्ध.`,
    whatsapp: 'व्हॉट्सअ‍ॅपवर मेसेज करा',
  },
  hi: {
    eyebrow: 'खर्च व मरीजों के सवाल',
    heading: 'हर उपचार से पहले स्पष्ट जानकारी',
    sub: 'उपचार का खर्च दांत की स्थिति, हड्डी की मजबूती और चुने गए मटेरियल (PFM, सिरेमिक या जिरकोनिया) पर निर्भर करता है। उपचार शुरू करने से पहले स्पष्ट लिखित अनुमान दिया जाता है।',
    urgentTitle: 'तुरंत मदद या जानकारी चाहिए?',
    urgentDesc: 'सोमवार से शनिवार (सुबह 9:30–2:00 और शाम 5:30–9:30)। रविवार को तेज दर्द या इमरजेंसी के लिए ऑन-कॉल सेवा उपलब्ध है।',
    whatsapp: 'व्हाट्सएप पर मैसेज करें',
  },
} as const;

const FAQ_LANG_OPTIONS: { id: FaqLang; label: string; devanagari?: boolean }[] = [
  { id: 'en', label: 'English' },
  { id: 'mr', label: 'मराठी', devanagari: true },
  { id: 'hi', label: 'हिंदी', devanagari: true },
];

export function FaqSection() {
  const { lang } = useLanguage();
  const [faqLang, setFaqLang] = useState<FaqLang>(lang === 'mr' ? 'mr' : 'en');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  // Sync FAQ language when user toggles global navbar language
  useEffect(() => {
    setFaqLang(lang === 'mr' ? 'mr' : 'en');
  }, [lang]);

  const copy = FAQ_COPY[faqLang];
  const isDevanagari = faqLang === 'mr' || faqLang === 'hi';

  return (
    <section id="faq" className="bg-white py-5 lg:py-6 scroll-mt-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column */}
          <div className={`lg:col-span-5 lg:sticky lg:top-24 ${isDevanagari ? 'font-devanagari' : ''}`}>
            <p className="text-xs sm:text-[13px] font-semibold text-[#008B7C]">
              {copy.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {copy.heading}
            </h2>

            {/* English / Marathi / Hindi Selector inside FAQ */}
            <div
              role="group"
              aria-label="FAQ language selector"
              className="mt-4 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8FAFC] p-1"
            >
              {FAQ_LANG_OPTIONS.map((opt) => {
                const active = faqLang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFaqLang(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      opt.devanagari ? 'font-devanagari' : ''
                    } ${
                      active
                        ? 'bg-[#0A2540] text-white'
                        : 'text-slate-600 hover:text-[#0A2540]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">{copy.sub}</p>

            <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
              <p className="text-xs font-semibold text-[#0A2540]">{copy.urgentTitle}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{copy.urgentDesc}</p>
              <div className="mt-3.5 flex flex-wrap items-center gap-4">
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
                  {copy.whatsapp}
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible Accordion */}
          <div className={`lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200 ${isDevanagari ? 'font-devanagari' : ''}`}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const btnId = `faq-btn-${item.id}`;
              const localized =
                faqLang === 'mr'
                  ? FAQ_ITEMS_MR[item.id]
                  : faqLang === 'hi'
                    ? FAQ_ITEMS_HI[item.id]
                    : item;

              return (
                <div key={item.id} className="py-4 sm:py-5">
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
                          <span>{localized?.category ?? item.category}</span>
                        </div>
                        <span className="mt-1 block font-display text-base sm:text-lg font-semibold text-[#0A2540] group-hover:text-[#008B7C] transition-colors">
                          {localized?.question ?? item.question}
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
                    className="pt-2.5 pr-4 sm:pr-8"
                  >
                    <p className="text-sm leading-[1.65] text-slate-600">
                      {localized?.answer ?? item.answer}
                    </p>
                    <p className="mt-2 font-mono text-xs text-[#008B7C]">
                      {localized?.keyFact ?? item.keyFact}
                    </p>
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
