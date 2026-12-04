import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  CLINIC_INFO,
  PREFERRED_TIME_SLOTS,
  TREATMENT_SELECT_OPTIONS,
} from '../data/clinicData';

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

  // Toggle between instant architectural map placeholder & live Google Maps iframe
  const [showLiveMap, setShowLiveMap] = useState(false);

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

  const liveMapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    CLINIC_INFO.mapsQuery
  )}&output=embed`;

  return (
    <section
      id="contact"
      className="bg-[#F8FAFC] border-t border-slate-200 py-20 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-10 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-[13px] font-semibold text-[#008B7C]">
              Appointments &amp; Location
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
              Schedule your consultation at Bharti Dental
            </h2>
          </div>

          {/* Interactive Booking Form / Google Form Toggle */}
          <div
            role="group"
            aria-label="Appointment booking mode"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 self-start lg:self-auto"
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
              Quick Booking Form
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
              <span>Google Form</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column (7 cols): Appointment Form OR Google Form iframe container */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            {mode === 'clinic' ? (
              submitted ? (
                <div className="my-auto py-8">
                  <CheckCircle2 className="h-11 w-11 text-[#00A896]" strokeWidth={1.75} />
                  <p className="mt-4 font-mono tabular-nums text-xs font-semibold text-[#008B7C]">
                    Reference {submitted.referenceId}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#0A2540]">
                    Appointment request saved
                  </h3>
                  <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">
                    Thank you, <strong className="text-[#0A2540]">{submitted.name}</strong>. Your booking details have been securely recorded for Dr. Gimekar’s clinic desk. You may also send your reference on WhatsApp or call{' '}
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="font-mono font-semibold text-[#0A2540] underline underline-offset-2"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>{' '}
                    for priority confirmation.
                  </p>

                  <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-slate-200 py-5 text-xs">
                    <div>
                      <dt className="text-slate-500">Phone</dt>
                      <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#0A2540]">
                        {submitted.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Preferred Time</dt>
                      <dd className="mt-0.5 font-semibold text-[#0A2540]">
                        {submitted.preferredTime}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-slate-500">Treatment Required</dt>
                      <dd className="mt-0.5 font-semibold text-[#0A2540]">
                        {submitted.treatment}
                      </dd>
                    </div>
                    {submitted.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500">Notes</dt>
                        <dd className="mt-0.5 text-slate-700">{submitted.notes}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={whatsappBookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#00A896] px-5 py-3 text-sm font-semibold text-white hover:bg-[#008B7C] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Confirm via WhatsApp</span>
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
                      Edit / New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0A2540]">
                      Patient Appointment Request
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                      Fill out your preferred slot and procedure. Routine hours are Monday – Saturday; Sunday is emergency on-call.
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
                        <span>Send these details via WhatsApp instead</span>
                      </a>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="patient-name"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        Patient Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="patient-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Deshmukh"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="patient-phone"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        Phone / WhatsApp Number <span className="text-rose-600">*</span>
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
                        Preferred Time Slot
                      </label>
                      <select
                        id="preferred-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      >
                        {PREFERRED_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="treatment-required"
                        className="block text-xs font-semibold text-[#0A2540]"
                      >
                        Treatment Required
                      </label>
                      <select
                        id="treatment-required"
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                      >
                        {TREATMENT_SELECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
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
                      Clinical Notes or Preferred Doctor (Optional)
                    </label>
                    <textarea
                      id="patient-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Mention any tooth sensitivity, child's age, past X-rays, or preferred doctor..."
                      className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] placeholder:text-slate-400 focus:border-[#00A896] focus:outline-none focus:ring-2 focus:ring-[#00A896]/20"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A896] px-6 py-3 text-sm font-semibold text-white hover:bg-[#008B7C] disabled:opacity-65 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Saving Request…</span>
                        </>
                      ) : (
                        <span>Request Appointment</span>
                      )}
                    </button>
                    <p className="text-xs text-slate-500">
                      For urgent trauma or severe pain, call{' '}
                      <a
                        href={CLINIC_INFO.phoneHref}
                        className="font-mono font-medium text-[#0A2540] hover:text-[#008B7C]"
                      >
                        {CLINIC_INFO.phoneDisplay}
                      </a>
                      .
                    </p>
                  </div>
                </form>
              )
            ) : (
              /* Designated Google Form iframe container */
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0A2540]">
                      Embedded Google Form Intake
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                      Load your clinic’s official Google Form directly inside this designated container.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('clinic')}
                    className="text-xs font-semibold text-[#008B7C] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Switch to Quick Form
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
                    Load Form
                  </button>
                </form>
                {googleFormError && (
                  <p className="mt-1.5 text-xs text-rose-700">{googleFormError}</p>
                )}

                <div
                  id="google-form-iframe-container"
                  className="mt-5 flex-1 min-h-[380px] overflow-hidden rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] flex flex-col items-center justify-center"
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
                    <div className="max-w-md p-8 text-center">
                      <FileSpreadsheet className="mx-auto h-9 w-9 text-[#00A896]" strokeWidth={1.6} />
                      <p className="mt-3 font-display text-base font-semibold text-[#0A2540]">
                        Google Form Embed Ready
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Paste your published Google Form link above (ending in{' '}
                        <span className="font-mono text-[#0A2540]">/viewform?embedded=true</span>) to render the live patient intake form inside this container, or use the built-in Quick Booking Form.
                      </p>
                      <button
                        type="button"
                        onClick={() => setMode('clinic')}
                        className="mt-5 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0A2540] hover:border-[#00A896] transition-colors cursor-pointer"
                      >
                        Use Quick Booking Form Instead
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (5 cols): Exact Address, Contact Details & Aurangabad Map */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#0A2540]">Clinic Address</p>
                  <address className="mt-1 not-italic text-sm leading-relaxed text-slate-600">
                    {CLINIC_INFO.addressLine1}
                    <br />
                    {CLINIC_INFO.addressLine2}
                    <br />
                    {CLINIC_INFO.cityLine}
                  </address>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[#00A896] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#0A2540]">
                    Direct &amp; Emergency Contact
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
                  <p className="text-xs font-semibold text-[#0A2540]">Official Email</p>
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
                  <p className="text-xs font-semibold text-[#0A2540]">Consultation Hours</p>
                  <div className="mt-1.5 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center justify-between gap-4">
                      <span>Morning (Mon – Sat)</span>
                      <span className="font-mono tabular-nums font-medium text-[#0A2540]">
                        {CLINIC_INFO.hours.morning}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span>Evening (Mon – Sat)</span>
                      <span className="font-mono tabular-nums font-medium text-[#0A2540]">
                        {CLINIC_INFO.hours.evening}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span>Sunday</span>
                      <span className="font-medium text-[#008B7C]">
                        {CLINIC_INFO.hours.sunday}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Aurangabad TV Centre Location Map (crisp schematic default + live Google Maps embed toggle) */}
            <div className="flex-1 min-h-[245px] overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col">
              <div className="relative flex-1 min-h-[195px] bg-[#EBF1F5]">
                {showLiveMap ? (
                  <iframe
                    title="Bharti Dental Clinic Aurangabad TV Centre Google Map"
                    src={liveMapEmbedSrc}
                    className="h-full min-h-[210px] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <svg
                    viewBox="0 0 520 240"
                    className="h-full w-full block"
                    role="img"
                    aria-label="Schematic location map for Bharti Dental Clinic, Shop No. 5, Sudarshan Nagar, N-11, Behind Sharad Hotel, TV Centre, Hudco, Aurangabad"
                  >
                    <rect width="520" height="240" fill="#EDF2F7" />
                    {/* Subtle urban block geometry */}
                    <rect x="26" y="22" width="128" height="68" rx="6" fill="#E2E8F0" />
                    <rect x="184" y="22" width="142" height="68" rx="6" fill="#E2E8F0" />
                    <rect x="356" y="22" width="138" height="68" rx="6" fill="#E2E8F0" />
                    <rect x="26" y="124" width="128" height="92" rx="6" fill="#E2E8F0" />
                    <rect x="184" y="124" width="142" height="92" rx="6" fill="#DCE5EE" />
                    <rect x="356" y="124" width="138" height="92" rx="6" fill="#E2E8F0" />
                    {/* Primary roads */}
                    <path d="M0 107 H520" stroke="#FFFFFF" strokeWidth="18" />
                    <path d="M0 107 H520" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="6 6" />
                    <path d="M169 0 V240" stroke="#FFFFFF" strokeWidth="14" />
                    <path d="M341 0 V240" stroke="#FFFFFF" strokeWidth="12" />
                    <path d="M254 107 V240" stroke="#FFFFFF" strokeWidth="7" />
                    {/* Landmark blocks */}
                    <rect x="196" y="132" width="46" height="24" rx="4" fill="#0A2540" opacity="0.16" />
                    <text x="219" y="147" textAnchor="middle" fill="#334155" fontSize="8.5" fontWeight="600">
                      Sharad Hotel
                    </text>
                    <text x="86" y="110" fill="#475569" fontSize="9.5" fontWeight="600">
                      TV Centre Main Rd · Hudco
                    </text>
                    <text x="415" y="110" fill="#475569" fontSize="9" fontWeight="500">
                      N-11 Sector
                    </text>
                    <text x="424" y="60" textAnchor="middle" fill="#64748B" fontSize="9">
                      Sudarshan Nagar
                    </text>
                    {/* Clinic Pin directly behind Sharad Hotel */}
                    <circle cx="255" cy="176" r="24" fill="#00A896" opacity="0.16" />
                    <circle cx="255" cy="176" r="10" fill="#00A896" stroke="#FFFFFF" strokeWidth="3" />
                    {/* Label box */}
                    <rect x="272" y="159" width="166" height="36" rx="6" fill="#0A2540" />
                    <text x="284" y="174" fill="#FFFFFF" fontSize="10" fontWeight="700">
                      Bharti Dental · Orofit
                    </text>
                    <text x="284" y="187" fill="#5EEAD4" fontSize="8.5">
                      Shop No. 5, N-11 Shopping Centre
                    </text>
                  </svg>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setShowLiveMap((v) => !v)}
                  className="font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {showLiveMap ? 'Show Schematic Map' : 'Load Live Google Map'}
                </button>
                <a
                  href={CLINIC_INFO.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#008B7C] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
