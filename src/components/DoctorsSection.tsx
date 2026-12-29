import { useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DOCTORS, type DoctorProfile } from '../data/clinicData';
import { DOCTORS_MR } from '../data/marathiData';

interface DoctorsSectionProps {
  onBookWithDoctor: (doctorName: string) => void;
}

function DoctorCard({
  doctor,
  index,
  onBookWithDoctor,
}: {
  doctor: DoctorProfile;
  index: number;
  onBookWithDoctor: (name: string) => void;
}) {
  const { isMarathi } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const mr = DOCTORS_MR[index];

  const name = isMarathi && mr ? mr.name : doctor.name;
  const roleNote = isMarathi && mr ? mr.registrationNote : doctor.registrationNote;
  const credentials = isMarathi && mr ? mr.credentials : doctor.credentials;
  const bio = isMarathi && mr ? mr.bio : doctor.bio;
  const specialties = isMarathi && mr ? mr.specialties : doctor.specialties.slice(0, 3);
  const consultLabel =
    isMarathi && mr
      ? mr.consultLabel
      : `Consult ${doctor.name.split(' ')[0]} ${doctor.name.split(' ')[1]}`;

  return (
    <article className="flex flex-row items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* Compact portrait thumbnail */}
      <div className="relative w-24 h-28 sm:w-28 sm:h-32 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-slate-200/80">
        {!imgFailed ? (
          <img
            src={doctor.image}
            alt={`Portrait of ${doctor.name}, ${doctor.credentials}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#0A2540] to-[#163B61] flex flex-col items-center justify-center p-2 text-center text-white">
            <GraduationCap className="h-6 w-6 text-[#00A896]" />
            <p className="mt-1 font-display text-[10px] font-semibold leading-tight">
              {doctor.name.split(' ')[1]}
            </p>
          </div>
        )}
      </div>

      {/* Compact single-row editorial credentials body */}
      <div className={`flex min-w-0 flex-1 flex-col justify-between ${isMarathi ? 'font-devanagari' : ''}`}>
        <div>
          <p className="text-[11px] font-semibold text-[#008B7C] truncate">{roleNote}</p>
          <h3 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#0A2540] truncate">
            {name}
          </h3>
          <p className="mt-0.5 font-mono text-[11px] font-medium text-slate-700 leading-snug">
            {credentials}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-3">{bio}</p>
          <p className="mt-2 text-[11px] text-slate-500">{specialties.join('  ·  ')}</p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onBookWithDoctor(doctor.name)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{consultLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function DoctorsSection({ onBookWithDoctor }: DoctorsSectionProps) {
  const { isMarathi, tx } = useLanguage();

  return (
    <section
      id="doctors"
      className="bg-[#F8FAFC] border-y border-slate-200 py-5 lg:py-6 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 pb-3 border-b border-slate-200">
          <div className={isMarathi ? 'font-devanagari' : ''}>
            <p className="text-xs font-semibold text-[#008B7C]">
              {tx('Chief Doctors & Leadership', 'प्रमुख डॉक्टर्स आणि मार्गदर्शन')}
            </p>
            <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {tx(
                'Clinical mastery paired with medico-legal integrity',
                'तज्ञ दंत कौशल्य आणि पारदर्शक वैद्यकीय सेवा'
              )}
            </h2>
          </div>
          <p className={`max-w-sm text-xs leading-relaxed text-slate-600 ${isMarathi ? 'font-devanagari' : ''}`}>
            {tx(
              'Led by Orofit Directors combining implantology, Mumbai orthodontic training, pediatric care, and Medical Jurisprudence (LL.M.).',
              'ओरोफिटचे संचालक इम्प्लांटोलॉजी, मुंबई ऑर्थोडॉन्टिक प्रशिक्षण, बालदंत सेवा आणि मेडिकल ज्यूरिसप्रुडन्स (LL.M.) यांचा संगम.'
            )}
          </p>
        </div>

        {/* Both doctors cleanly side-by-side in ONE tight horizontal row */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {DOCTORS.map((doc, idx) => (
            <DoctorCard
              key={doc.name}
              doctor={doc}
              index={idx}
              onBookWithDoctor={onBookWithDoctor}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
