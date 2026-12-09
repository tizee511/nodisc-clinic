import { HeroSlideConfig } from '../types/clinic';

export const heroSlidesSeed: HeroSlideConfig[] = [
  {
    id: 'slide-reception',
    image: '/src/assets/images/hero_nodisc_clinic_1795286630066.jpg',
    captionAr: 'الاستقبال الرئيسي · نوديسك كلينك — مركز ابن سيناء الطبي التشخيصي',
    captionEn: 'Main Reception · NODISC Clinic — Ibn Sina Medical Diagnostic Center',
    order: 1,
    active: true,
  },
  {
    id: 'slide-neuro',
    image: '/src/assets/images/dept_neurosurgery_suite_1795286629702.jpg',
    captionAr: 'عيادة جراحة المخ والأعصاب والعمود الفقري ومراجعة أشعة MRI',
    captionEn: 'Neurosurgery, Spine & MRI Evaluation Suite',
    order: 2,
    active: true,
  },
  {
    id: 'slide-pain',
    image: '/src/assets/images/dept_pain_clinic_1795286628900.jpg',
    captionAr: 'وحدة علاج الألم التداخلي وفق المعايير المعتمدة',
    captionEn: 'Interventional Pain Management Unit',
    order: 3,
    active: true,
  },
  {
    id: 'slide-rehab',
    image: '/src/assets/images/dept_rehab_gym_1795286629619.jpg',
    captionAr: 'مركز التأهيل الحركي والشد الرقمي والعلاج الطبيعي',
    captionEn: 'Spinal Decompression & Physical Rehabilitation',
    order: 4,
    active: true,
  },
  {
    id: 'slide-pharmacy',
    image: '/src/assets/images/dept_pharmacy_counter_1795286630165.jpg',
    captionAr: 'صيدلية نوديسك السريرية للدعامات الطبية والمستلزمات',
    captionEn: 'NODISC Clinical Pharmacy & Braces',
    order: 5,
    active: true,
  },
];

export interface CoreValueItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export const clinicCoreValues: CoreValueItem[] = [
  {
    id: 'val-listening',
    titleAr: 'الاستماع والوضوح مع المريض',
    titleEn: 'Listening & Transparency',
    descAr: 'نخصص الوقت الكافي لشرح التشخيص وصور الأشعة بلغة مبسطة ليكون المريض شريكًا في قراره العلاجي.',
    descEn: 'Dedicating unhurried time to explain clinical findings and MRI slices in plain language.',
  },
  {
    id: 'val-conservative',
    titleAr: 'الأولوية للعلاج غير الجراحي',
    titleEn: 'Non-Surgical Care First',
    descAr: 'استنفاد خطط العلاج التحفظي والدوائي وعلاج الألم والتأهيل قبل اللجوء لأي تدخل جراحي.',
    descEn: 'Exhausting medical, interventional pain, and rehabilitation options before considering surgery.',
  },
  {
    id: 'val-integration',
    titleAr: 'تكامل الأقسام تحت سقف واحد',
    titleEn: 'Multidisciplinary Coordination',
    descAr: 'ترابط مباشر بين استشارات جراحة الأعصاب ووحدة الألم والتأهيل الحركي والصيدلية السريرية.',
    descEn: 'Direct clinical continuity linking neurosurgery, pain management, physiotherapy, and pharmacy.',
  },
  {
    id: 'val-privacy',
    titleAr: 'الخصوصية وسلامة المرضى',
    titleEn: 'Patient Privacy & Safety',
    descAr: 'حماية سرية التقارير والبيانات الطبية والالتزام ببروتوكولات التعقيم والفحص الآمن.',
    descEn: 'Strict confidentiality for medical records and consistent adherence to safe clinical standards.',
  },
];

export const clinicStrategicGoals: { ar: string[]; en: string[] } = {
  ar: [
    'تقديم تقييم عصبي وفقري دقيق يمنع التدخلات الجراحية غير الضرورية متى أمكن التعافي التحفظي.',
    'توحيد مسار المريض من الاستشارة والأشعة إلى التأهيل وصرف الوصفة دون تشتيت بين مراكز متفرقة.',
    'تمكين المراجعين في صنعاء والمحافظات من الوصول المسبق إلى المعرفة الطبية الموثوقة والمواعيد المنظمة.',
    'الالتزام بالتحسين المستمر لجودة الخدمات والتواصل الواضح قبل الزيارة وبعدها.',
  ],
  en: [
    'Deliver precise neurological and spinal diagnosis that avoids unnecessary surgery whenever conservative recovery is viable.',
    'Unify the patient journey from consultation and MRI review to rehabilitation and clinical pharmacy under coordinated teams.',
    'Expand structured access to trusted medical guidance and organized scheduling across Sana’a and regional outreach visits.',
    'Continuously uphold clear clinical communication, pre-visit guidance, and structured post-visit follow-up.',
  ],
};

export const qualityAndSafetyStandards: {
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}[] = [
  {
    titleAr: 'مراجعة الفحوصات قبل القرار',
    titleEn: 'Evidence-First Assessment',
    descAr: 'لا تُقر خطة علاجية أو جراحية دون مطابقة الفحص السريري مع صور الرنين أو الأشعة المقطعية.',
    descEn: 'No therapeutic or surgical decision is finalized without correlating exam findings with imaging.',
  },
  {
    titleAr: 'مراجعة صيدلانية للوصفات',
    titleEn: 'Pharmacist Verification',
    descAr: 'مراجعة الوصفات الطبية ومقاسات الدعامات والأحزمة قبل الصرف لضمان التوافق والسلامة.',
    descEn: 'Verified prescription checking and accurate sizing for orthopedic braces prior to dispensing.',
  },
  {
    titleAr: 'تنبيهات العلامات التحذيرية',
    titleEn: 'Red-Flag Triage Awareness',
    descAr: 'توعية المراجعين بالأعراض العصبية العاجلة التي تتطلب تقييمًا فوريًا دون تأخير.',
    descEn: 'Clear patient education on urgent neurological warning signs requiring prompt assessment.',
  },
];

export interface PatientJourneyStepData {
  stepNumber: number;
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  checklistAr: string[];
  checklistEn: string[];
  ctaTo: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
}

export const patientJourneySteps: PatientJourneyStepData[] = [
  {
    stepNumber: 1,
    id: 'step-booking',
    titleAr: 'طلب الموعد وتأكيد الفرع',
    titleEn: 'Request Appointment & Confirm Branch',
    summaryAr: 'اختر القسم المناسب (جراحة المخ والأعصاب، علاج الألم، أو التأهيل) والفترة الصباحية أو المسائية.',
    summaryEn: 'Select the right clinical department and preferred morning or evening session.',
    checklistAr: ['تحديد نوع الزيارة (استشارة أولى، متابعة، مراجعة أشعة)', 'تأكيد الهاتف لتلقي رسالة التوقيت الدقيق'],
    checklistEn: ['Choose visit type (initial consult, follow-up, MRI review)', 'Verify phone number for slot confirmation'],
    ctaTo: '/book',
    ctaLabelAr: 'ابدأ طلب الموعد',
    ctaLabelEn: 'Request Appointment',
  },
  {
    stepNumber: 2,
    id: 'step-prep',
    titleAr: 'تجهيز الأشعة والتقارير قبل الزيارة',
    titleEn: 'Prepare Imaging & Medical Records',
    summaryAr: 'إحضار صور وأقراص الرنين المغناطيسي أو الأشعة المقطعية يختصر الوقت ويمنع تكرار الفحوصات.',
    summaryEn: 'Bringing MRI/CT films or CDs alongside medication history accelerates accurate diagnosis.',
    checklistAr: [
      'أفلام أو قرص CD لأشعة الرنين المغناطيسي (MRI) أو المقطعية (CT)',
      'التقارير الطبية السابقة وتقارير العمليات إن وجدت',
      'قائمة الأدوية الحالية أو المسكنات المستخدمة',
    ],
    checklistEn: [
      'Recent MRI / CT films and digital CD/USB records',
      'Prior medical notes or surgical summaries',
      'Complete list of current medications and allergies',
    ],
    ctaTo: '/library',
    ctaLabelAr: 'دليل التحضير للرنين',
    ctaLabelEn: 'MRI Prep Library',
  },
  {
    stepNumber: 3,
    id: 'step-arrival',
    titleAr: 'الوصول والاستقبال في المركز',
    titleEn: 'Reception Check-In & File Opening',
    summaryAr: 'الوصول قبل الموعد بـ 15 دقيقة في مركز ابن سيناء الطبي التشخيصي لاستكمال البيانات الأولية.',
    summaryEn: 'Arrive 15 minutes ahead at Ibn Sina Medical Diagnostic Center for structured registration.',
    checklistAr: ['تقديم الاسم والرقم المرجعي للموعد', 'ترتيب أفلام الأشعة والتقارير للمراجعة المباشرة'],
    checklistEn: ['Provide booking reference ID', 'Organize imaging records for consultant review'],
    ctaTo: '/locations',
    ctaLabelAr: 'خرائط وعناوين الفروع',
    ctaLabelEn: 'View Branch Maps',
  },
  {
    stepNumber: 4,
    id: 'step-consult',
    titleAr: 'الفحص السريري ومناقشة الأشعة',
    titleEn: 'Neurological Exam & MRI Walkthrough',
    summaryAr: 'يستمع الدكتور محمد عبدالله الجرباني للتاريخ المرضي، ويفحص المنعكسات العصبية ويستعرض معك مقاطع الأشعة.',
    summaryEn: 'Dr. Al-Jurbani conducts a targeted neurological exam and walks through your MRI findings step by step.',
    checklistAr: ['تحديد موضع الألم والخدر ومسار العصب بدقة', 'شرح واضح للحالة وتصنيف درجة الانضغاط'],
    checklistEn: ['Correlating symptoms with imaging findings', 'Clear explanation of root cause and severity'],
    ctaTo: '/doctors/dr-mohammed-aljurbani',
    ctaLabelAr: 'ملف الدكتور محمد الجرباني',
    ctaLabelEn: 'Dr. Al-Jurbani Profile',
  },
  {
    stepNumber: 5,
    id: 'step-conservative',
    titleAr: 'تطبيق الخطة التحفظية أو التداخلية أولاً',
    titleEn: 'Conservative & Pain Relief Plan First',
    summaryAr: 'نبدأ بالمسار الآمن غير الجراحي: العلاج الدوائي الموجه، حقن الألم الموجهة، أو الشد الرقمي والتأهيل.',
    summaryEn: 'Prioritizing structured medication, guided pain interventions, or digital spinal decompression.',
    checklistAr: ['خطة دوائية موجهة قصيرة المدى عند الحاجة', 'تقييم تحويل الحالة لوحدة علاج الألم أو التأهيل الحركي'],
    checklistEn: ['Targeted non-surgical regimen', 'Seamless referral to pain clinic or rehab gym when appropriate'],
    ctaTo: '/departments/rehabilitation',
    ctaLabelAr: 'قسم التأهيل والشد الرقمي',
    ctaLabelEn: 'Rehab Department',
  },
  {
    stepNumber: 6,
    id: 'step-surgery',
    titleAr: 'القرار الجراحي الميكروسكوبي (عند اللزوم فقط)',
    titleEn: 'Microsurgical Care (Strictly When Indicated)',
    summaryAr: 'إذا استدعت الحالة الجراحة لحماية العصب أو الحبل الشوكي، تُناقش تفاصيل العملية ونسبة التحسن المتوقعة بشفافية.',
    summaryEn: 'When neurological protection demands surgery, minimally invasive microsurgical steps and recovery are reviewed transparently.',
    checklistAr: ['شرح واضح للفوائد والمخاطر والمدة المتوقعة للتعافي', 'فحوصات ما قبل التدخل وفق البروتوكول الآمن'],
    checklistEn: ['Transparent discussion of expected benefits and recovery timeline', 'Pre-operative safety evaluation'],
    ctaTo: '/specializations',
    ctaLabelAr: 'التخصصات الجراحية الـ 13',
    ctaLabelEn: '13 Subspecialties',
  },
  {
    stepNumber: 7,
    id: 'step-pharmacy',
    titleAr: 'صرف الوصفة والدعامات عبر صيدلية نوديسك',
    titleEn: 'Clinical Pharmacy & Orthopedic Support',
    summaryAr: 'صرف الوصفة السريرية أو اختيار الأحزمة القطنية والوسائد العنقية بالمقاس الطبي السليم.',
    summaryEn: 'Accurate prescription dispensing alongside properly sized lumbar or cervical supports.',
    checklistAr: ['رفع أو تقديم الوصفة الطبية للمراجعة الصيدلانية', 'إرشادات الاستخدام والتمارين المنزلية الآمنة'],
    checklistEn: ['Submit prescription for pharmacist check', 'Guidance on safe brace wearing & home posture'],
    ctaTo: '/store/prescription',
    ctaLabelAr: 'إرفاق وصفة طبية',
    ctaLabelEn: 'Upload Prescription',
  },
  {
    stepNumber: 8,
    id: 'step-followup',
    titleAr: 'المتابعة المجدولة وتثبيت التعافي',
    titleEn: 'Scheduled Follow-Up & Recovery Protection',
    summaryAr: 'متابعة تطور الحركة وتقليل الأعراض عبر زيارات مراجعة مجدولة وتمارين وقائية مستمرة.',
    summaryEn: 'Monitoring clinical progress and reinforcing spine protection habits during scheduled checkups.',
    checklistAr: ['تقييم مدى التحسن بعد الجلسات أو العلاج', 'الالتزام بالوقاية اليومية وتنبيهات السلامة'],
    checklistEn: ['Review functional progress after rehab/therapy', 'Long-term posture and spine protection plan'],
    ctaTo: '/contact',
    ctaLabelAr: 'تواصل مع العيادة',
    ctaLabelEn: 'Contact Clinic',
  },
];

export interface DoctorTimelineItem {
  phaseAr: string;
  phaseEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export const doctorCareerTimeline: DoctorTimelineItem[] = [
  {
    phaseAr: 'التأسيس السريري والجراحي',
    phaseEn: 'Neurosurgical Foundation',
    titleAr: 'التخصص في جراحة المخ والأعصاب والعمود الفقري',
    titleEn: 'Specialization in Neurosurgery & Spine Surgery',
    descAr: 'التركيز الإكلينيكي على تشخيص أمراض الدماغ والحبل الشوكي، وإصابات الرأس والعمود الفقري، والانزلاقات الغضروفية.',
    descEn: 'Clinical focus on brain, spinal cord, cranial trauma, and intervertebral disc pathologies.',
  },
  {
    phaseAr: 'الجراحات المجهرية الدقيقة',
    phaseEn: 'Microsurgical Practice',
    titleAr: 'تطوير مسارات التدخل الميكروسكوبي محدود التوغل',
    titleEn: 'Advancing Minimally Invasive Microsurgery',
    descAr: 'تطبيق جراحات استئصال الغضروف الميكروسكوبية وتوسيع القناة الشوكية وأورام قاع الجمجمة مع حماية الأنسجة العصبية.',
    descEn: 'Microdiscectomy, spinal canal decompression, and skull base resection prioritizing neural preservation.',
  },
  {
    phaseAr: 'تأسيس منظومة نوديسك المتكاملة',
    phaseEn: 'Integrated NODISC Clinic Leadership',
    titleAr: 'القيادة الإشرافية لعيادات نوديسك — صنعاء',
    titleEn: 'Lead Consultant at NODISC Clinic — Sana’a',
    descAr: 'توحيد استشارات جراحة المخ والأعصاب مع وحدة علاج الألم والتأهيل الحركي والشد الرقمي للعمود الفقري لتفادي الجراحة كلما أمكن.',
    descEn: 'Uniting neurosurgical evaluation with interventional pain management, physiotherapy, and spinal decompression.',
  },
];

export const doctorMembershipsNote = {
  ar: [
    'المشاركة الدورية في الندوات والمؤتمرات التخصصية لجراحة المخ والأعصاب والعمود الفقري (قابلة للتحديث بالبيانات التفصيلية المعتمدة من الإدارة).',
    'التعاون السريري متعدد التخصصات مع وحدات علاج الألم والتأهيل الحركي في مركز ابن سيناء الطبي التشخيصي بصنعاء.',
    'تقديم المبادرات والمخيمات الطبية التطوعية لخدمة مرضى العمود الفقري والأعصاب في صنعاء والمحافظات.',
  ],
  en: [
    'Ongoing participation in neurosurgical & spine scientific forums (exact society certificate numbers editable via Admin CMS).',
    'Multidisciplinary collaboration across interventional pain management and physical rehabilitation units at Ibn Sina Medical Diagnostic Center.',
    'Active medical outreach & free consultation campaigns supporting spine and neurosurgical patients.',
  ],
};
