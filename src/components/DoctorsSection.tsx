import { useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { DOCTORS, type DoctorProfile } from '../data/clinicData';

interface DoctorsSectionProps {
  onBookWithDoctor: (doctorName: string) => void;
}

function DoctorCard({
  doctor,
  onBookWithDoctor,
}: {
  doctor: DoctorProfile;
  onBookWithDoctor: (name: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="flex flex-col sm:flex-row lg:flex-col xl:flex-row overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Portrait Container with resilient fallback */}
      <div className="relative sm:w-56 lg:w-full xl:w-60 shrink-0 aspect-[3/4] sm:aspect-auto lg:aspect-[4/3] xl:aspect-[3/4] bg-slate-100">
        {!imgFailed ? (
          <img
            src={doctor.image}
            alt={`Portrait of ${doctor.name}, ${doctor.credentials}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#0A2540] to-[#163B61] flex flex-col items-center justify-center p-6 text-center text-white">
            <GraduationCap className="h-9 w-9 text-[#00A896]" />
            <p className="mt-3 font-display text-base font-semibold">{doctor.name}</p>
            <p className="mt-1 text-xs text-slate-300">Director, Orofit</p>
          </div>
        )}
      </div>

      {/* Editorial Credentials Body */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold text-[#008B7C]">{doctor.registrationNote}</p>
          <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0A2540]">
            {doctor.name}
          </h3>
          <p className="mt-1 font-mono text-xs font-medium text-slate-700 leading-relaxed">
            {doctor.credentials}
          </p>
          <p className="mt-1 text-xs text-slate-500">{doctor.role}</p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>

          {/* Academic Qualifications List */}
          <div className="mt-5 pt-4 border-t border-slate-200/80">
            <p className="text-xs font-semibold text-[#0A2540]">Qualifications</p>
            <ul className="mt-2 space-y-1 text-xs text-slate-600">
              {doctor.credentialList.map((cred) => (
                <li key={cred}>{cred}</li>
              ))}
            </ul>
          </div>

          {/* Unboxed Specialties Metadata (zero pill enclosures) */}
          <div className="mt-4 pt-4 border-t border-slate-200/80">
            <p className="text-xs font-semibold text-[#0A2540]">Clinical Focus</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {doctor.specialties.join('  ·  ')}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200/80">
          <button
            type="button"
            onClick={() => onBookWithDoctor(doctor.name)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2540] hover:text-[#008B7C] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Request consultation with {doctor.name.split(' ')[0]} {doctor.name.split(' ')[1]}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function DoctorsSection({ onBookWithDoctor }: DoctorsSectionProps) {
  return (
    <section
      id="doctors"
      className="bg-[#F8FAFC] border-y border-slate-200 py-20 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-10 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-[13px] font-semibold text-[#008B7C]">
              Chief Doctors &amp; Leadership
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
              Clinical mastery paired with medico-legal integrity
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600">
            Directed by Orofit founders combining specialist implantology, orthodontic training from Mumbai, pediatric care, and postgraduate Medical Jurisprudence (LL.M.).
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {DOCTORS.map((doc) => (
            <DoctorCard key={doc.name} doctor={doc} onBookWithDoctor={onBookWithDoctor} />
          ))}
        </div>
      </div>
    </section>
  );
}
