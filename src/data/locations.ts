export interface ClinicLocationItem {
  id: string;
  slug: string;
  placeId?: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  districtAr: string;
  districtEn: string;
  addressAr: string;
  addressEn: string;
  landmarkAr: string;
  landmarkEn: string;
  phone: string;
  whatsapp: string;
  workingHoursAr: string;
  workingHoursEn: string;
  hoursNoteAr: string;
  hoursNoteEn: string;
  isPrimary: boolean;
  scheduleType: 'daily' | 'scheduled' | 'outreach';
  departmentIds: string[];
  mapQueriesAr: string[];
  mapQueriesEn: string[];
  servicesAr: string[];
  servicesEn: string[];
}

export const clinicLocationsData: ClinicLocationItem[] = [
  {
    id: 'sanaa-ibn-sina-primary',
    slug: 'sanaa-ibn-sina',
    nameAr: 'المركز الرئيسي — شارع تعز (جولة 45)',
    nameEn: 'Main Clinic — Taiz Street (Roundabout 45)',
    cityAr: 'صنعاء',
    cityEn: "Sana'a",
    districtAr: 'شارع تعز — جولة 45',
    districtEn: 'Taiz Street — Roundabout 45',
    addressAr: 'صنعاء: شارع تعز – جولة 45 – مركز ابن سيناء الطبي التشخيصي – فوق صيدلية الفيصل، أمام مطاعم الخطيب',
    addressEn: "Sana'a: Taiz Street, Roundabout 45, Ibn Sina Medical Diagnostic Center (above Al-Faisal Pharmacy)",
    landmarkAr: 'مركز ابن سيناء الطبي التشخيصي — فوق صيدلية الفيصل',
    landmarkEn: 'Ibn Sina Medical Diagnostic Center — above Al-Faisal Pharmacy',
    phone: '+967 784545908',
    whatsapp: 'https://wa.me/967772070207',
    workingHoursAr: 'السبت إلى الخميس: 09:00 صباحًا – 02:00 ظهرًا | 04:00 عصرًا – 09:00 مساءً',
    workingHoursEn: 'Saturday – Thursday: 09:00 AM – 02:00 PM | 04:00 PM – 09:00 PM',
    hoursNoteAr: 'العيادة الاستشارية الرئيسية، وحدة علاج الألم، التأهيل الحركي، وصيدلية نوديسك.',
    hoursNoteEn: 'Primary neurosurgery consultations, pain management unit, physiotherapy, and NODISC Pharmacy.',
    isPrimary: true,
    scheduleType: 'daily',
    departmentIds: ['neurosurgery', 'pain', 'rehabilitation', 'pharmacy'],
    mapQueriesAr: [
      'مركز ابن سيناء الطبي التشخيصي شارع تعز صنعاء',
      'جولة 45 شارع تعز صنعاء',
      'شارع تعز صنعاء اليمن',
      'صنعاء اليمن',
    ],
    mapQueriesEn: [
      'Ibn Sina Medical Diagnostic Center Taiz Street Sanaa',
      'Roundabout 45 Taiz Street Sanaa',
      'Taiz Street Sanaa Yemen',
      'Sanaa Yemen',
    ],
    servicesAr: [
      'استشارات جراحة المخ والأعصاب والعمود الفقري',
      'تقييم أشعة الرنين المغناطيسي والأشعة المقطعية',
      'وحدة علاج الألم التداخلي والتأهيل الحركي',
      'صيدلية نوديسك السريرية والدعامات الطبية',
    ],
    servicesEn: [
      'Neurosurgery & Spine Consultations',
      'MRI & CT Imaging Assessment',
      'Interventional Pain Management & Rehabilitation',
      'NODISC Clinical Pharmacy & Braces',
    ],
  },
  {
    id: 'sanaa-zubairi-medical-home',
    slug: 'sanaa-zubairi',
    nameAr: 'عيادة البيت الطبي — شارع الزبيري',
    nameEn: 'Al-Bait Al-Tibbi Clinic — Al-Zubairi Street',
    cityAr: 'صنعاء',
    cityEn: "Sana'a",
    districtAr: 'شارع الزبيري — جوار المستشفى الجمهوري',
    districtEn: 'Al-Zubairi Street — Near Al-Jumhouri Hospital',
    addressAr: 'صنعاء: شارع الزبيري، بجانب المستشفى الجمهوري، برج الأطباء، الدور الرابع',
    addressEn: "Sana'a: Al-Zubairi Street, next to Al-Jumhouri Hospital, Doctors Tower, 4th Floor",
    landmarkAr: 'برج الأطباء — الدور الرابع (بجانب المستشفى الجمهوري)',
    landmarkEn: 'Doctors Tower, 4th Floor (next to Al-Jumhouri Hospital)',
    phone: '+967 784545908',
    whatsapp: 'https://wa.me/967772070207',
    workingHoursAr: 'السبت إلى الأربعاء — أوقات مجدولة للحجز المسبق فقط',
    workingHoursEn: 'Saturday – Wednesday — Scheduled prior appointments only',
    hoursNoteAr: 'يُرجى تأكيد الموعد هاتفياً مع مكتب التنسيق قبل التوجه إلى الفرع.',
    hoursNoteEn: 'Please confirm your exact consultation slot by phone prior to visiting.',
    isPrimary: false,
    scheduleType: 'scheduled',
    departmentIds: ['neurosurgery', 'pain'],
    mapQueriesAr: [
      'شارع الزبيري المستشفى الجمهوري صنعاء',
      'شارع الزبيري صنعاء اليمن',
      'صنعاء اليمن',
    ],
    mapQueriesEn: [
      'Al-Zubairi Street Al-Jumhouri Hospital Sanaa',
      'Al-Zubairi Street Sanaa Yemen',
      'Sanaa Yemen',
    ],
    servicesAr: [
      'استشارات تخصصية في جراحة العمود الفقري',
      'مراجعة الرأي الطبي الثاني والملفات الجراحية',
      'تقييم حالات أورام المخ والأعصاب الطرفية',
    ],
    servicesEn: [
      'Specialized Spine Surgery Consultations',
      'Second Opinion & Surgical File Reviews',
      'Brain Tumor & Peripheral Nerve Evaluations',
    ],
  },
  {
    id: 'hudaydah-outreach-clinic',
    slug: 'hudaydah',
    nameAr: 'عيادة الحديدة الدورية — شارع صنعاء',
    nameEn: 'Al-Hudaydah Periodic Clinic — Sanaa Street',
    cityAr: 'الحديدة',
    cityEn: 'Al-Hudaydah',
    districtAr: 'شارع صنعاء الرئيسي',
    districtEn: 'Main Sanaa Street, Al-Hudaydah',
    addressAr: 'الحديدة: شارع صنعاء الرئيسي — عيادات الزيارات التخصصية الدورية',
    addressEn: 'Al-Hudaydah: Main Sanaa Street — Periodic Outreach Consultation Wing',
    landmarkAr: 'شارع صنعاء الرئيسي — الحديدة',
    landmarkEn: 'Main Sanaa Street — Al-Hudaydah',
    phone: '+967 784545908',
    whatsapp: 'https://wa.me/967772070207',
    workingHoursAr: 'زيارات دورية معلنة شهرياً / أسبوعياً (بالحجز المسبق)',
    workingHoursEn: 'Scheduled monthly/periodic medical visits (by prior booking)',
    hoursNoteAr: 'تخضع مواعيد الزيارات الدورية لجدول د. محمد الجرباني وتُؤكد هاتفياً مسبقاً.',
    hoursNoteEn: 'Visit dates follow Dr. Al-Jurbani’s periodic outreach schedule and require phone confirmation.',
    isPrimary: false,
    scheduleType: 'outreach',
    departmentIds: ['neurosurgery', 'pain'],
    mapQueriesAr: [
      'شارع صنعاء الحديدة اليمن',
      'الحديدة اليمن',
    ],
    mapQueriesEn: [
      'Sanaa Street Al Hudaydah Yemen',
      'Al Hudaydah Yemen',
    ],
    servicesAr: [
      'معاينة مرضى الساحل الغربي ومحافظة الحديدة',
      'متابعة الحالات الجراحية وتقييم الرنين المغناطيسي',
      'فرز الحالات الطارئة وتوجيهها للرعاية المناسبة',
    ],
    servicesEn: [
      'Consultations for Al-Hudaydah & West Coast Patients',
      'Post-Operative Follow-Ups & MRI Review',
      'Triage for Urgent Neurosurgical Interventions',
    ],
  },
];
