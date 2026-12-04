export const CLINIC_INFO = {
  brandShort: 'Bharti Dental',
  name: 'Bharti Dental Clinic & Implant Centre',
  marathiName: 'भारती दातांचा दवाखाना',
  division: 'Orofit Dental Experts',
  tagline: 'Super Speciality Dental Implant & Orthodontic Centre',
  phoneDisplay: '+91 8446888007',
  phoneHref: 'tel:+918446888007',
  whatsappHref:
    'https://wa.me/918446888007?text=Hello%20Dr.%20Gimekar,%20I%20would%20like%20to%20book%20a%20dental%20consultation.',
  email: 'drbalaji.gimekar98@gmail.com',
  website: 'bhartidental.com',
  addressLine1: 'Shop No. 5, Sudarshan Nagar, N-11, Shopping Centre',
  addressLine2: 'Behind Sharad Hotel, TV Centre, Hudco',
  cityLine: 'Aurangabad (Chhatrapati Sambhaji Nagar) - 431003',
  fullAddress:
    'Shop No. 5, Sudarshan Nagar, N-11, Shopping Centre, Behind Sharad Hotel, TV Centre, Hudco, Aurangabad (Chhatrapati Sambhaji Nagar) - 431003',
  mapsQuery:
    'Shop No 5, Sudarshan Nagar, N-11, Behind Sharad Hotel, TV Centre, Hudco, Aurangabad, Maharashtra 431003',
  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Sudarshan+Nagar+N-11+Behind+Sharad+Hotel+TV+Centre+Hudco+Aurangabad+431003',
  hours: {
    morning: '9:30 AM – 2:00 PM',
    evening: '5:30 PM – 9:30 PM',
    sunday: 'Closed (Emergency on-call)',
  },
  images: {
    clinicSuite: '/src/assets/images/clinic_interior_suite_1796384341106.jpg',
    drBalaji: '/src/assets/images/dr_balaji_portrait_1796384340910.jpg',
    drTrupti: '/src/assets/images/dr_trupti_portrait_1796384341762.jpg',
  },
} as const;

export type ExplorerTabId = 'implants' | 'rct' | 'pediatric' | 'ortho';
export type ImplantMaterialType = 'titanium' | 'zirconia';
export type RctStageIndex = 0 | 1 | 2 | 3;
export type PediatricModeId =
  | 'ssc'
  | 'zirconia_kids'
  | 'fluoride'
  | 'space_maintainer'
  | 'habit_appliance';
export type OrthoModeId = 'metal' | 'ceramic' | 'aligner';

export interface ImplantComparisonRow {
  metric: string;
  titanium: string;
  zirconia: string;
}

export const IMPLANT_COMPARISON: ImplantComparisonRow[] = [
  {
    metric: 'Core Composition',
    titanium: 'Grade-5 Ti-6Al-4V Alloy',
    zirconia: 'Monolithic Y-TZP Ceramic',
  },
  {
    metric: 'Flexural Strength',
    titanium: '900 – 1,050 MPa',
    zirconia: '1,100 – 1,200 MPa',
  },
  {
    metric: 'Osseointegration',
    titanium: 'Direct bone-to-titanium fusion',
    zirconia: 'Metal-free bioactive bonding',
  },
  {
    metric: 'Gingival Aesthetics',
    titanium: 'Paired with zirconia crown/abutment',
    zirconia: 'Ivory-white through thin gums',
  },
  {
    metric: 'Plaque Affinity',
    titanium: 'Low (micro-textured collar)',
    zirconia: 'Ultra-low ceramic surface',
  },
  {
    metric: 'Metal Allergy Risk',
    titanium: 'Biocompatible (rare sensitivity)',
    zirconia: '0% (100% metal-free)',
  },
];

export interface RctStageInfo {
  step: number;
  label: string;
  shortLabel: string;
  summary: string;
  layersActive: string[];
}

export const RCT_STAGES: RctStageInfo[] = [
  {
    step: 1,
    label: 'Diagnosis & Infected Pulp',
    shortLabel: 'Infected Pulp',
    summary:
      'Deep decay breaches the translucent outer enamel and underlying dentin layer, inflaming the living nerve and blood vessels inside the pulp chamber and root canals.',
    layersActive: ['Outer Enamel', 'Caries Lesion', 'Inner Dentin', 'Inflamed Pulp Tissue'],
  },
  {
    step: 2,
    label: 'Rotary Cleaning & Shaping',
    shortLabel: 'Canal Shaping',
    summary:
      'Under profound local anesthesia, flexible nickel-titanium rotary instruments gently clear infected tissue and disinfect both curved root canals with micro-precision.',
    layersActive: ['Access Cavity', 'Disinfected Canals', 'NiTi Rotary File', 'Apex Locator Seal'],
  },
  {
    step: 3,
    label: 'Gutta-Percha Obturation',
    shortLabel: 'Gutta-Percha',
    summary:
      'Clean canals are hermetically sealed with warm, biocompatible coral-pink gutta-percha cones and antimicrobial sealer to prevent bacterial re-entry.',
    layersActive: ['Biocompatible Sealer', 'Mesial Canal Cone', 'Distal Canal Cone', 'Apical Stop'],
  },
  {
    step: 4,
    label: 'Core Seal & Ceramic Crown',
    shortLabel: 'Final Crown',
    summary:
      'A tooth-colored light-cure composite core restores internal structure, followed by a custom monolithic zirconia crown that protects against chewing fracture.',
    layersActive: ['Composite Core', 'Monolithic Zirconia', 'Sealed Margin', 'Restored Bite'],
  },
];

export interface PediatricTreatmentInfo {
  id: PediatricModeId;
  title: string;
  shortTitle: string;
  ageRange: string;
  material: string;
  summary: string;
  benefit: string;
}

export const PEDIATRIC_TREATMENTS: PediatricTreatmentInfo[] = [
  {
    id: 'ssc',
    title: 'Stainless Steel Crowns',
    shortTitle: 'Steel Crown',
    ageRange: 'Ages 3 – 10',
    material: 'Medical 316L Stainless Steel',
    summary:
      'Pre-contoured, single-visit full coverage caps protecting decayed or pulp-treated primary back molars until the adult tooth naturally pushes them out.',
    benefit: 'Highest durability against heavy chewing with gentle gum margins.',
  },
  {
    id: 'zirconia_kids',
    title: 'All-White Zirconia Crowns',
    shortTitle: 'White Zirconia',
    ageRange: 'Ages 3 – 9',
    material: 'Monolithic Pediatric Zirconia',
    summary:
      'Stain-proof, metal-free, naturally shaded ceramic crowns crafted specifically for visible baby front teeth and smile-zone molars.',
    benefit: 'Restores a natural white smile and boosts childhood confidence.',
  },
  {
    id: 'fluoride',
    title: 'Fluoride Shield Treatments',
    shortTitle: 'Fluoride Shield',
    ageRange: 'Ages 2 – 14',
    material: '5% Sodium Fluoride Varnish',
    summary:
      'Quick, painless mineral varnish painted onto primary and newly erupted permanent enamel to remineralize early white spots and arrest decay.',
    benefit: 'Strengthens enamel crystals every 6 months in under 5 minutes.',
  },
  {
    id: 'space_maintainer',
    title: 'Space Maintainers',
    shortTitle: 'Space Maintainer',
    ageRange: 'Ages 4 – 11',
    material: 'Custom Band & Loop Wire',
    summary:
      'When a baby tooth is lost early, this tiny cemented band-and-loop guide holds the exact gap open so neighboring teeth do not drift over the adult tooth bud.',
    benefit: 'Prevents future crowding and reduces complex braces later.',
  },
  {
    id: 'habit_appliance',
    title: 'Thumb-Sucking Habit Appliances',
    shortTitle: 'Habit Appliance',
    ageRange: 'Ages 5 – 10',
    material: 'Gentle Palatal Crib Loop',
    summary:
      'Smooth, rounded wire crib resting behind the upper front teeth to gently interrupt subconscious thumb-sucking or tongue-thrusting without discomfort.',
    benefit: 'Allows developing jaws and front teeth to align naturally.',
  },
];

export interface OrthoOptionInfo {
  id: OrthoModeId;
  title: string;
  shortTitle: string;
  visibility: string;
  removability: string;
  typicalDuration: string;
  summary: string;
  highlights: string[];
}

export const ORTHO_OPTIONS: OrthoOptionInfo[] = [
  {
    id: 'metal',
    title: 'Precision Metal Braces',
    shortTitle: 'Metal Braces',
    visibility: 'Visible stainless profile',
    removability: 'Fixed by orthodontist',
    typicalDuration: '12 – 20 months',
    summary:
      'Low-profile surgical stainless steel twin brackets paired with heat-activated NiTi archwires for predictable torque control across complex bite corrections.',
    highlights: [
      'Most effective for severe crowding & jaw alignment',
      'Compact beveled tie-wings for lip comfort',
      'Optional clear or clinical-teal elastic ties',
    ],
  },
  {
    id: 'ceramic',
    title: 'Aesthetic Ceramic Brackets',
    shortTitle: 'Ceramic Braces',
    visibility: 'Low-visibility tooth-toned',
    removability: 'Fixed by orthodontist',
    typicalDuration: '14 – 22 months',
    summary:
      'Translucent polycrystalline alumina brackets engineered to blend seamlessly with natural enamel shade while delivering fixed-appliance precision.',
    highlights: [
      'Stain-resistant smooth glazed ceramic body',
      'Ideal for teens & professionals wanting subtlety',
      'Full 3D root-movement control like metal brackets',
    ],
  },
  {
    id: 'aligner',
    title: 'Orofit Invisible Clear Aligners',
    shortTitle: 'Clear Aligners',
    visibility: 'Virtually invisible optical tray',
    removability: 'Removable for meals & brushing',
    typicalDuration: '6 – 16 months',
    summary:
      'Digitally mapped series of multi-layer medical polymer trays that gradually guide teeth into an ideal arch without metal brackets or dietary restrictions.',
    highlights: [
      'Remove effortlessly for dining, flossing & photos',
      'Scalloped laser-trimmed gumline for soft-tissue ease',
      'Fewer in-clinic adjustment visits required',
    ],
  },
];

export interface ServiceCategory {
  number: string;
  title: string;
  focus: string;
  description: string;
  procedures: { name: string; detail: string }[];
  featured?: boolean;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    number: '01',
    title: 'General Dentistry & Diagnostics',
    focus: 'Preventive & Restorative',
    description:
      'Foundational oral care guided by low-radiation digital imaging, ultrasonic plaque removal, and minimally invasive tooth preservation.',
    featured: true,
    procedures: [
      {
        name: 'Ultrasonic Scaling & Polishing',
        detail: 'Gentle piezo-ultrasonic removal of tartar, subgingival calculus, and surface stains.',
      },
      {
        name: 'Digital Dental X-Ray (RVG)',
        detail: 'Instant high-resolution chairside radiography with significantly reduced radiation.',
      },
      {
        name: 'Light-Cure Tooth Colored Fillings',
        detail: 'Nano-hybrid composite restorations bonded invisibly to match natural enamel shade.',
      },
      {
        name: 'Painless Root Canal Therapy',
        detail: 'Rotary endodontics with electronic apex location and biocompatible obturation.',
      },
    ],
  },
  {
    number: '02',
    title: 'Cosmetic Dentistry',
    focus: 'Aesthetic Smile Craft',
    description:
      'Proportion-driven smile enhancements combining facial harmony, conservative porcelain work, and clinically supervised whitening.',
    procedures: [
      {
        name: 'Laser Teeth Whitening',
        detail: 'In-office desensitizing peroxide gel activation lifting multiple shades in a single visit.',
      },
      {
        name: 'Digital Smile Designing',
        detail: 'Custom tooth proportion, midline, veneers, and composite edge contouring.',
      },
      {
        name: 'Enamel Micro-Polishing & Bonding',
        detail: 'Seamless closure of midline gaps (diastema) and chipped incisal corners.',
      },
    ],
  },
  {
    number: '03',
    title: 'Crowns & Bridges',
    focus: 'CAD/CAM Prosthodontics',
    description:
      'Precision-milled restorations engineered for natural light translucency, tight marginal seal, and long-term chewing stability.',
    procedures: [
      {
        name: 'Monolithic Zirconia',
        detail: '1,200 MPa metal-free ceramic with ultra-high fracture resistance and zero dark gumlines.',
      },
      {
        name: 'Full Ceramic (E-max)',
        detail: 'Glass-ceramic translucency tailored for lifelike anterior crowns and veneers.',
      },
      {
        name: 'PFM (Porcelain-Fused-to-Metal)',
        detail: 'Time-tested metal substructure layered with aesthetic feldspathic porcelain.',
      },
    ],
  },
  {
    number: '04',
    title: 'Oral Surgery & Extractions',
    focus: 'Atraumatic Surgical Care',
    description:
      'Sterile surgical protocols focused on atraumatic tissue handling, rapid healing, and socket preservation for future implants.',
    featured: true,
    procedures: [
      {
        name: 'Dental Implant Placement',
        detail: 'Keyhole-guided titanium and zirconia fixtures for single, multiple, or full-arch teeth.',
      },
      {
        name: 'Wisdom Tooth Disimpaction',
        detail: 'Conservative removal of impacted third molars under painless local anesthesia.',
      },
      {
        name: 'Atraumatic Extractions & Grafting',
        detail: 'Bone-preserving extractions protecting ridge height for seamless prosthetic replacement.',
      },
    ],
  },
];

export interface DoctorProfile {
  name: string;
  role: string;
  credentials: string;
  credentialList: string[];
  image: string;
  specialties: string[];
  bio: string;
  registrationNote: string;
}

export const DOCTORS: DoctorProfile[] = [
  {
    name: 'Dr. Balaji R. Gimekar',
    role: 'Director, Orofit · Chief Implantologist & Orthodontic Practitioner',
    credentials: 'B.D.S. (D. Ortho. T.) Mumbai, LL.B., LL.M. (Med. Jurp)',
    credentialList: [
      'B.D.S. — Bachelor of Dental Surgery',
      'D. Ortho. T. — Mumbai (Orthodontic Training)',
      'LL.B., LL.M. (Medical Jurisprudence)',
    ],
    image: CLINIC_INFO.images.drBalaji,
    specialties: [
      'Dental Implantology',
      'Orthodontics & Clear Aligners',
      'Full-Mouth Rehabilitation',
      'Medico-Legal Ethics & Patient Consent',
    ],
    bio: 'Leading Bharti Dental Clinic & Implant Centre and Orofit Dental Experts, Dr. Balaji R. Gimekar pairs advanced surgical implantology and orthodontic mechanics from Mumbai with postgraduate specialization in Medical Jurisprudence (LL.M.)—ensuring transparent informed consent, rigorous sterilization, and evidence-based care.',
    registrationNote: 'Clinical & Medico-Legal Governance Lead',
  },
  {
    name: 'Dr. Trupti B. Gimekar',
    role: 'Director, Orofit · Senior Dental Specialist & Orthodontist',
    credentials: 'B.D.S. (D. Ortho.)',
    credentialList: [
      'B.D.S. — Bachelor of Dental Surgery',
      'D. Ortho. — Orthodontics & Dentofacial Orthopedics',
      'Pediatric & Preventive Care Specialist',
    ],
    image: CLINIC_INFO.images.drTrupti,
    specialties: [
      'Orthodontic Braces & Aligners',
      'Pediatric Dentistry (Kids Care)',
      'Painless Rotary Endodontics',
      'Aesthetic Smile Designing',
    ],
    bio: 'As Co-Director of Orofit, Dr. Trupti B. Gimekar specializes in orthodontic alignment, cosmetic smile restorations, and gentle pediatric dentistry. Known for calm chairside communication, she creates anxiety-free visits for children receiving crowns, fluoride shields, habit appliances, and interceptive jaw guidance.',
    registrationNote: 'Pediatric & Orthodontic Care Lead',
  },
];

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keyFact: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'implant-longevity',
    category: 'Implants',
    question: 'How long does a dental implant last?',
    answer:
      'With routine brushing, interdental cleaning, and six-month clinical check-ups, a surgical-grade titanium or monolithic zirconia implant fixture fuses permanently into the jawbone (osseointegration) and commonly lasts 20 to 25+ years—often a lifetime. The prosthetic ceramic crown seated on top typically serves 12 to 18+ years before normal wear may call for maintenance.',
    keyFact: '20 – 25+ yr fixture lifespan with regular hygiene',
  },
  {
    id: 'titanium-vs-zirconia',
    category: 'Materials',
    question: 'What metal is safest for crowns and implants (Titanium vs Zirconia)?',
    answer:
      'Both Grade-5 surgical titanium (Ti-6Al-4V) and monolithic zirconia (Y-TZP) are internationally proven, biocompatible materials. Titanium is the gold standard for implant roots because of decades of bone-fusion success and strength under high bite force. Zirconia is 100% metal-free, naturally ivory-white (eliminating dark lines along thin gums), resists plaque buildup, and is ideal for crowns or patients with documented metal sensitivities.',
    keyFact: 'Biocompatible Grade-5 Titanium & 100% metal-free Zirconia',
  },
  {
    id: 'rct-pain',
    category: 'Endodontics',
    question: 'Is Root Canal Treatment painful?',
    answer:
      'Modern root canal treatment at Bharti Dental Clinic is comfortable and comparable to receiving a routine tooth-colored filling. We use topical numbing gel before administering buffered local anesthesia, followed by quiet rotary nickel-titanium shaping and electronic apex measurement. Most patients feel immediate relief from the throbbing pressure caused by the infected nerve.',
    keyFact: 'Buffered local anesthesia + rotary NiTi precision',
  },
  {
    id: 'kids-first-visit',
    category: 'Pediatric Care',
    question: 'At what age should children first visit the dentist?',
    answer:
      'International pediatric dentistry guidelines recommend a child’s first check-up by age 1 or within 6 months of the first baby tooth erupting. Early visits allow us to guide jaw development, apply protective fluoride varnish, detect early milk-tooth decay before pain begins, monitor thumb-sucking habits, and build calm familiarity with the dental chair.',
    keyFact: 'Recommended by age 1 or first erupted tooth',
  },
  {
    id: 'timings-emergency',
    category: 'Clinic & Pricing',
    question: 'What are clinic timings, consultation fees, and emergency procedures?',
    answer:
      'We are open Monday through Saturday during two convenient sessions: Morning 9:30 AM – 2:00 PM and Evening 5:30 PM – 9:30 PM. On Sundays the clinic is closed for routine care, with direct emergency on-call support at +91 8446888007 for acute toothaches, knocked-out teeth, facial swelling, or trauma. Every patient receives a clear, written treatment estimate prior to starting any procedure.',
    keyFact: 'Mon–Sat: 9:30–2:00 & 5:30–9:30 · Sun: Emergency on-call',
  },
];

export const TREATMENT_SELECT_OPTIONS = [
  'Dental Implants (Titanium / Zirconia)',
  'Painless Root Canal Treatment (RCT)',
  'Orofit Invisible Clear Aligners',
  'Metal / Ceramic Orthodontic Braces',
  'Kids Dentistry (Pediatric Crown / Fluoride / Space Maintainer)',
  'Crowns & Bridges (Monolithic Zirconia / Ceramic / PFM)',
  'Ultrasonic Scaling & Digital X-Ray',
  'Laser Teeth Whitening & Smile Design',
  'Wisdom Tooth / Oral Surgery',
  'General Check-up / Emergency Pain Relief',
];

export const PREFERRED_TIME_SLOTS = [
  'Morning · 9:30 AM – 11:30 AM',
  'Morning · 11:30 AM – 2:00 PM',
  'Evening · 5:30 PM – 7:30 PM',
  'Evening · 7:30 PM – 9:30 PM',
  'Urgent / Emergency Callback',
];
