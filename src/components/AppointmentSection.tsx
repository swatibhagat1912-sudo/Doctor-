import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CLINIC_INFO,
  PREFERRED_TIME_SLOTS,
  TREATMENT_SELECT_OPTIONS,
} from '../data/clinicData';
import {
  CLINIC_INFO_MR,
  PREFERRED_TIME_SLOTS_MR,
  TREATMENT_SELECT_OPTIONS_MR,
} from '../data/marathiData';

interface AppointmentSectionProps {
  prefilledTreatment: string;
  prefilledNote: string;
}

type BookingMode = 'clinic' | 'google';

interface SubmittedBooking {
  referenceId: string;
  name: string;
  phone: string;
  preferredTime: string;
  treatment: string;
  notes: string;
}

export function AppointmentSection({
  prefilledTreatment,
  prefilledNote,
}: AppointmentSectionProps) {
  const { isMarathi, tx } = useLanguage();
  const [mode, setMode] = useState<BookingMode>('clinic');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState(PREFERRED_TIME_SLOTS[0]);
  const [treatment, setTreatment] = useState(TREATMENT_SELECT_OPTIONS[0]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedBooking | null>(null);

  // Google Form embed URL configurator (validated strictly to docs.google.com/forms)
  const [googleFormInput, setGoogleFormInput] = useState('');
  const [activeGoogleFormUrl, setActiveGoogleFormUrl] = useState('');
  const [googleFormError, setGoogleFormError] = useState('');

  useEffect(() => {
    if (prefilledTreatment) {
      setTreatment(prefilledTreatment);
      setSubmitted(null);
      setMode('clinic');
    }
  }, [prefilledTreatment]);

  useEffect(() => {
    if (prefilledNote) {
      setNotes(prefilledNote);
      setSubmitted(null);
      setMode('clinic');
    }
  }, [prefilledNote]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          phone: phone.trim(),
          preferredTime,
          treatment,
          notes: notes.trim(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        referenceId?: string;
        name?: string;
        phone?: string;
        preferredTime?: string;
        treatment?: string;
        notes?: string;
      };

      if (!response.ok || !data.referenceId) {
        setError(
          data.error ||
            'Unable to save your appointment right now. Please send your request on WhatsApp or call +91 8446888007.'
        );
        return;
      }

      setSubmitted({
        referenceId: data.referenceId,
        name: data.name || trimmedName,
        phone: data.phone || phone.trim(),
        preferredTime: data.preferredTime || preferredTime,
        treatment: data.treatment || treatment,
        notes: data.notes ?? notes.trim(),
      });
    } catch {
      setError(
        'Network error while submitting your request. Please check your connection or message us directly on WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoadGoogleForm = (e: FormEvent) => {
    e.preventDefault();
    const candidate = googleFormInput.trim();
    if (!candidate) {
      setActiveGoogleFormUrl('');
      setGoogleFormError('');
      return;
    }
    try {
      const parsed = new URL(candidate);
      if (
        parsed.protocol === 'https:' &&
        parsed.hostname === 'docs.google.com' &&
        parsed.pathname.startsWith('/forms/')
      ) {
        if (!parsed.searchParams.has('embedded')) {
          parsed.searchParams.set('embedded', 'true');
        }
        setActiveGoogleFormUrl(parsed.toString());
        setGoogleFormError('');
      } else {
        setGoogleFormError('Enter a valid https://docs.google.com/forms/... embed link.');
      }
    } catch {
      setGoogleFormError('Please enter a valid Google Form URL.');
    }
  };

  const whatsappFallbackHref = `https://wa.me/918446888007?text=${encodeURIComponent(
    `Hello Dr. Gimekar, I would like to book an appointment.\nName: ${name.trim() || 'Patient'}\nPhone: ${phone.trim() || 'N/A'}\nPreferred Time: ${preferredTime}\nTreatment: ${treatment}${
      notes.trim() ? `\nNotes: ${notes.trim()}` : ''
    }`
  )}`;

  const whatsappBookingHref = submitted
    ? `https://wa.me/918446888007?text=${encodeURIComponent(
        `Hello Dr. Gimekar, I just submitted an appointment (${submitted.referenceId}).\nName: ${submitted.name}\nPhone: ${submitted.phone}\nPreferred Time: ${submitted.preferredTime}\nTreatment: ${submitted.treatment}${
          submitted.notes ? `\nNotes: ${submitted.notes}` : ''
        }`
      )}`
    : whatsappFallbackHref;

  return (
    <section
      id="contact"
      className="bg-[#F8FAFC] border-t border-slate-200 py-5 lg:py-6 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 pb-3 border-b border-slate-200">
          <div className={`max-w-2xl ${isMarathi ? 'font-devanagari' : ''}`}>
            <p className="text-xs font-semibold text-[#008B7C]">
              {tx('Appointments & Location', 'अपॉइंटमेंट व पत्ता')}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {tx(
                'Schedule your consultation at Bharti Dental',
                'भारती डेंटल क्लिनिकमध्ये अपॉइंटमेंट बुक करा'
              )}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Appointment booking mode"
            className={`inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 self-start lg:self-auto ${
              isMarathi ? 'font-devanagari' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => setMode('clinic')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'clinic'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-[#0A2540]'
              }`}
            >
              {tx('Quick Booking Form', 'बुकिंग फॉर्म')}
            </button>
            <button
              type="button"
              onClick={() => setMode('google')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'google'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-[#0A2540]'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>{tx('Google Form', 'गूगल फॉर्म')}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column (7 cols): Appointment Form OR Google Form iframe container */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between">
            {mode === 'clinic' ? (
              submitted ? (
                <div className="my-auto py-8">
                  <CheckCircle2 className="h-11 w-11 text-[#00A896]" strokeWidth={1.75} />
                  <p className="mt-4 font-mono tabular-nums text-xs font-semibold text-[#008B7C]">
                    Reference {submitted.referenceId}
                  </p>
                  <h3 className={`mt-1.5 font-display text-2xl font-bold text-[#0A2540] ${isMarathi ? 'font-devanagari' : ''}`}>
                    {tx('Appointment request saved', 'तुमची अपॉइंटमेंट नोंद झाली आहे')}
                  </h3>
                  <p className={`mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600 ${isMarathi ? 'font-devanagari' : ''}`}>
                    {isMarathi ? (
                      <>
                        धन्यवाद, <strong className="text-[#0A2540]">{submitted.name}</strong>. तुमची माहिती डॉ. गिमेकर यांच्या दवाखान्यात सुरक्षित नोंदवली आहे. त्वरित निश्चितीसाठी व्हॉट्सअ‍ॅप करा किंवा{' '}
                        <a href={CLINIC_INFO.phoneHref} className="font-mono font-semibold text-[#0A2540] underline underline-offset-2">
                          {CLINIC_INFO.phoneDisplay}
                        </a>{' '}
                        वर कॉल करा.
                      </>
                    ) : (
                      <>
                        Thank you, <strong className="text-[#0A2540]">{submitted.name}</strong>. Your booking details have been securely recorded for Dr. Gimekar’s clinic desk. You may also send your reference on WhatsApp or call{' '}
                        <a href={CLINIC_INFO.phoneHref} className="font-mono font-semibold text-[#0A2540] underline underline-offset-2">
                          {CLINIC_INFO.phoneDisplay}
                        </a>{' '}
                        for priority confirmation.
                      </>
                    )}
                  </p>

                  <dl className={`mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-slate-200 py-5 text-xs ${isMarathi ? 'font-devanagari' : ''}`}>
                    <div>
                      <dt className="text-slate-500">{tx('Phone', 'मोबाईल नंबर')}</dt>
                      <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#0A2540]">
                        {submitted.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{tx('Preferred Time', 'पसंतीची वेळ')}</dt>
                      <dd className="mt-0.5 font-semibold text-[#0A2540]">
                        {isMarathi
                          ? (PREFERRED_TIME_SLOTS_MR[submitted.preferredTime] ?? submitted.preferredTime)
                          : submitted.preferredTime}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-slate-500">{tx('Treatment Required', 'हवे असलेले उपचार')}</dt>
                      <dd className="mt-0.5 font-semibold text-[#0A2540]">
                        {isMarathi
                          ? (TREATMENT_SELECT_OPTIONS_MR[submitted.treatment] ?? submitted.treatment)
                          : submitted.treatment}
                      </dd>
                    </div>
                    {submitted.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500">{tx('Notes', 'टीप')}</dt>
                        <dd className="mt-0.5 text-slate-700">{submitted.notes}</dd>
                      </div>
                    )}
                  </dl>

                  <div className={`mt-6 flex flex-wrap items-center gap-3 ${isMarathi ? 'font-devanagari' : ''}`}>
                    <a
                      href={whatsappBookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#00A896] px-5 py-3 text-sm font-semibold text-white hover:bg-[#008B7C] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{tx('Confirm via WhatsApp', 'व्हॉट्सअ‍ॅपवर कन्फर्म करा')}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setName('');
                        setPhone('');
                        setNotes('');
                      }}
                      className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-[#0A2540] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {tx('Edit / New Request', 'नवीन बुकिंग करा')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className={`flex flex-col gap-4 ${isMarathi ? 'font-devanagari' : ''}`}>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0A2540]">
                      {tx('Patient Appointment Request', 'अपॉइंटमेंट बुकिंग फॉर्म')}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                      {tx(
                        'Fill out your preferred slot and procedure. Routine hours: Monday – Saturday.',
                        'तुमचे नाव, नंबर आणि सोयीची वेळ भरा. सोमवार – शनिवार दवाखाना सुरू असतो.'
                      )}
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 flex flex-col gap-2"
                    >
                      <p>{error}</p>
                      <a
                        href={whatsappFallbackHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#0A2540] underline underline-offset-2 hover:text-[#008B7C] self-start"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#00A896]" />
                        <span>{tx('Send these details via WhatsApp instead', 'ही माहिती व्हॉट्सअ‍ॅपवर पाठवा')}</span>
                      </a>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="patient-name"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        {tx('Patient Full Name', 'रुग्णाचे पूर्ण नाव')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="patient-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={tx('e.g. Aarav Deshmukh', 'उदा. आरव देशमुख')}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="patient-phone"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        {tx('Phone / WhatsApp Number', 'मोबाईल / व्हॉट्सअ‍ॅप नंबर')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="patient-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98230 00000"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0A2540] placeholder:font-sans placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="preferred-time"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        {tx('Preferred Time Slot', 'पसंतीची वेळ')}
                      </label>
                      <select
                        id="preferred-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      >
                        {PREFERRED_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {isMarathi ? (PREFERRED_TIME_SLOTS_MR[slot] ?? slot) : slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="treatment-required"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        {tx('Treatment Required', 'उपचाराचा प्रकार')}
                      </label>
                      <select
                        id="treatment-required"
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      >
                        {TREATMENT_SELECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {isMarathi ? (TREATMENT_SELECT_OPTIONS_MR[opt] ?? opt) : opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="patient-notes"
                      className="block text-xs font-semibold text-[#0A2540]"
                    >
                      {tx('Clinical Notes or Preferred Doctor (Optional)', 'त्रास किंवा डॉक्टर पसंती (ऐच्छिक)')}
                    </label>
                    <textarea
                      id="patient-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={tx(
                        "Mention any tooth sensitivity, child's age, past X-rays, or preferred doctor...",
                        'दात दुखणे, मुलाचे वय किंवा कोणत्या डॉक्टरांना दाखवायचे आहे ते लिहा...'
                      )}
                      className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                    />
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A896] px-6 py-3 text-sm font-semibold text-white hover:bg-[#008B7C] disabled:opacity-65 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{tx('Saving Request…', 'नोंद होत आहे…')}</span>
                        </>
                      ) : (
                        <span>{tx('Request Appointment', 'अपॉइंटमेंट बुक करा')}</span>
                      )}
                    </button>
                    <p className="text-xs text-slate-500">
                      {tx('For urgent pain, call ', 'तातडीच्या दुखण्यासाठी कॉल करा: ')}
                      <a
                        href={CLINIC_INFO.phoneHref}
                        className="font-mono font-medium text-[#0A2540] hover:text-[#008B7C]"
                      >
                        {CLINIC_INFO.phoneDisplay}
                      </a>
                    </p>
                  </div>
                </form>
              )
            ) : (
              /* Designated Google Form iframe container */
              <div className={`flex h-full flex-col ${isMarathi ? 'font-devanagari' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0A2540]">
                      {tx('Embedded Google Form Intake', 'गूगल फॉर्म द्वारे नोंदणी')}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                      {tx(
                        'Load your clinic’s official Google Form directly inside this container.',
                        'तुमच्या क्लिनिकचा अधिकृत गूगल फॉर्म येथे थेट उघडू शकता.'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('clinic')}
                    className="text-xs font-semibold text-[#008B7C] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    {tx('Switch to Quick Form', 'बुकिंग फॉर्मवर परत जा')}
                  </button>
                </div>

                <form onSubmit={handleLoadGoogleForm} className="mt-4 flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={googleFormInput}
                    onChange={(e) => setGoogleFormInput(e.target.value)}
                    placeholder="https://docs.google.com/forms/d/e/.../viewform?embedded=true"
                    aria-label="Google Form embed URL"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00A896] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {tx('Load Form', 'फॉर्म उघडा')}
                  </button>
                </form>
                {googleFormError && (
                  <p className="mt-1.5 text-xs text-rose-700">{googleFormError}</p>
                )}

                <div
                  id="google-form-iframe-container"
                  className="mt-5 flex-1 min-h-[340px] overflow-hidden rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] flex flex-col items-center justify-center"
                >
                  {activeGoogleFormUrl ? (
                    <iframe
                      title="Bharti Dental Clinic Patient Intake Google Form"
                      src={activeGoogleFormUrl}
                      className="h-[460px] w-full border-0 bg-white"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="max-w-md p-6 text-center">
                      <FileSpreadsheet className="mx-auto h-9 w-9 text-[#00A896]" strokeWidth={1.6} />
                      <p className="mt-3 font-display text-base font-semibold text-[#0A2540]">
                        {tx('Google Form Embed Ready', 'गूगल फॉर्म जोडण्यासाठी तयार')}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {tx(
                          'Paste your published Google Form link above (/viewform?embedded=true) to display it here, or use the built-in booking form.',
                          'तुमच्या गूगल फॉर्मची लिंक वर पेस्ट करा किंवा थेट आमचा बुकिंग फॉर्म वापरा.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setMode('clinic')}
                        className="mt-4 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0A2540] hover:border-[#00A896] transition-colors cursor-pointer"
                      >
                        {tx('Use Quick Booking Form Instead', 'बुकिंग फॉर्म वापरा')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (5 cols): Address & Clinic Contact Details (bottom map removed) */}
          <div className="lg:col-span-5 flex">
            <div className={`w-full rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 ${isMarathi ? 'font-devanagari' : ''}`}>
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#0A2540]">
                      {tx('Clinic Address', 'दवाखान्याचा पत्ता')}
                    </p>
                    <address className="mt-1 not-italic text-sm leading-relaxed text-slate-600">
                      {isMarathi ? CLINIC_INFO_MR.addressLine1 : CLINIC_INFO.addressLine1}
                      <br />
                      {isMarathi ? CLINIC_INFO_MR.addressLine2 : CLINIC_INFO.addressLine2}
                      <br />
                      {isMarathi ? CLINIC_INFO_MR.cityLine : CLINIC_INFO.cityLine}
                    </address>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-start gap-3.5">
                  <Phone className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#0A2540]">
                      {tx('Direct & Emergency Contact', 'थेट व तातडीचा संपर्क')}
                    </p>
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="mt-1 inline-block font-mono tabular-nums text-base font-bold text-[#0A2540] hover:text-[#008B7C] transition-colors"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-start gap-3.5">
                  <Mail className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#0A2540]">
                      {tx('Official Email', 'ईमेल')}
                    </p>
                    <a
                      href={`mailto:${CLINIC_INFO.email}`}
                      className="mt-1 inline-block text-sm text-slate-600 hover:text-[#008B7C] transition-colors break-all"
                    >
                      {CLINIC_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-start gap-3.5">
                  <Clock className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                  <div className="w-full">
                    <p className="text-xs font-semibold text-[#0A2540]">
                      {tx('Consultation Hours', 'दवाखान्याच्या वेळा')}
                    </p>
                    <div className="mt-1.5 space-y-1 text-xs text-slate-600">
                      <div className="flex items-center justify-between gap-4">
                        <span>{tx('Morning (Mon – Sat)', 'सकाळी (सोम – शनि)')}</span>
                        <span className="font-mono tabular-nums font-medium text-[#0A2540]">
                          {isMarathi ? CLINIC_INFO_MR.hours.morning : CLINIC_INFO.hours.morning}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>{tx('Evening (Mon – Sat)', 'सायंकाळी (सोम – शनि)')}</span>
                        <span className="font-mono tabular-nums font-medium text-[#0A2540]">
                          {isMarathi ? CLINIC_INFO_MR.hours.evening : CLINIC_INFO.hours.evening}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>{tx('Sunday', 'रविवार')}</span>
                        <span className="font-medium text-[#008B7C]">
                          {isMarathi ? CLINIC_INFO_MR.hours.sunday : CLINIC_INFO.hours.sunday}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
