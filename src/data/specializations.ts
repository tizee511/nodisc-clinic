import {
  ActivitySquare,
  Bone,
  Brain,
  Disc,
  Dna,
  GitCommit,
  HeartPulse,
  Layers,
  Maximize2,
  ShieldAlert,
  Smile,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { DepartmentId } from '../types/clinic';

export type SpecializationCategoryKey = 'spine' | 'brain' | 'pain_nerves' | 'pediatric';

export type SpecializationIconKey =
  | 'Brain'
  | 'Layers'
  | 'Disc'
  | 'Bone'
  | 'Maximize2'
  | 'ShieldAlert'
  | 'HeartPulse'
  | 'Zap'
  | 'ActivitySquare'
  | 'GitCommit'
  | 'Smile'
  | 'Dna';

export interface SpecializationLocaleCopy {
  title: string;
  shortDescription: string;
  fullDescription: string;
  treatmentTypes: string[];
}

export interface Specialization {
  id: string;
  slug: string;
  departmentId: DepartmentId;
  categoryKey: SpecializationCategoryKey;
  iconKey: SpecializationIconKey;
  featured: boolean;
  ar: SpecializationLocaleCopy;
  en: SpecializationLocaleCopy;
}

export const SPECIALIZATION_ICONS: Record<SpecializationIconKey, LucideIcon> = {
  Brain,
  Layers,
  Disc,
  Bone,
  Maximize2,
  ShieldAlert,
  HeartPulse,
  Zap,
  ActivitySquare,
  GitCommit,
  Smile,
  Dna,
};

export const specializationsData: Specialization[] = [
  {
    id: 'brain-tumors',
    slug: 'brain-tumors',
    departmentId: 'neurosurgery',
    categoryKey: 'brain',
    iconKey: 'Brain',
    featured: true,
    ar: {
      title: 'جراحات وأورام الدماغ',
      shortDescription:
        'استئصال أورام الدماغ الحميدة والمركبة باستخدام الميكروسكوب الجراحي وتقنيات الملاحة العصبية الدقيقة.',
      fullDescription:
        'تشخيص واستئصال أورام المخ الدقيقة، وأورام الغدة النخامية، وقاع الجمجمة، باستخدام تقنيات الجراحة الميكروسكوبية محدودة التوغل للمحافظة على وظائف الدماغ الحيوية وتقليل المضاعفات.',
      treatmentTypes: [
        'استئصال أورام الدماغ الحميدة والخبيثة',
        'جراحات أورام الغدة النخامية بالمنظار',
        'جراحة أورام قاع الجمجمة المعقدة',
        'خزعات الدماغ التجسيمية الموجهة',
      ],
    },
    en: {
      title: 'Brain & Skull Base Tumor Surgery',
      shortDescription:
        'Microscopic resection of benign and complex brain, pituitary, and skull base tumors with neurological preservation.',
      fullDescription:
        'Comprehensive evaluation and minimally invasive microsurgical management of brain tumors, pituitary lesions, and skull base tumors aimed at protecting vital neurological pathways.',
      treatmentTypes: [
        'Microsurgical resection of benign and malignant brain tumors',
        'Endoscopic pituitary tumor surgery',
        'Complex skull base tumor procedures',
        'Image-guided brain biopsy planning',
      ],
    },
  },
  {
    id: 'spine-spinal-cord',
    slug: 'spine-spinal-cord',
    departmentId: 'neurosurgery',
    categoryKey: 'spine',
    iconKey: 'Layers',
    featured: true,
    ar: {
      title: 'جراحات العمود الفقري والحبل الشوكي',
      shortDescription:
        'توسيع القناة الشوكية وتثبيت الفقرات بالشرائح والبراغي لحماية الحبل الشوكي وجذور الأعصاب.',
      fullDescription:
        'إجراء عمليات تثبيت الفقرات وتوسيع القناة العصبية وعلاج كسور الفقرات والتضيق الشوكي التنكسي باستخدام شرائح ومسامير تيتانيوم معتمدة وتقنيات دقيقة لحماية الحبل الشوكي.',
      treatmentTypes: [
        'توسيع القناة الشوكية وتحرير الأعصاب',
        'تثبيت الفقرات القطنية والعنقية والصدرية',
        'علاج التضيق الشوكي التنكسي',
        'جراحة كسور الفقرات الرضحية',
      ],
    },
    en: {
      title: 'Spine & Spinal Cord Surgery',
      shortDescription:
        'Spinal canal decompression and vertebral stabilization to protect the spinal cord and compressed nerve roots.',
      fullDescription:
        'Microsurgical spinal canal decompression, degenerative stenosis care, and vertebral stabilization using medical-grade titanium fixation when conservative measures are exhausted.',
      treatmentTypes: [
        'Spinal canal decompression & nerve root release',
        'Cervical, thoracic & lumbar vertebral stabilization',
        'Degenerative spinal stenosis treatment',
        'Traumatic vertebral fracture stabilization',
      ],
    },
  },
  {
    id: 'disc-herniation',
    slug: 'disc-herniation',
    departmentId: 'neurosurgery',
    categoryKey: 'spine',
    iconKey: 'Disc',
    featured: true,
    ar: {
      title: 'الانزلاقات الغضروفية (القطنية والعنقية)',
      shortDescription:
        'تقييم وعلاج الديسك القطني وعرق النسا والديسك العنقي تحفظيًا أو بالاستئصال الميكروسكوبي محدود التوغل.',
      fullDescription:
        'معالجة الانزلاق الغضروفي القطني المسبب لعرق النسا، والانزلاق العنقي المسبب لآلام وتنميل الذراعين، بدءًا بالبروتوكول التحفظي والتأهيل وصولًا للاستئصال الميكروسكوبي الدقيق عند اللزوم.',
      treatmentTypes: [
        'العلاج التحفظي والشد الرقمي المبرمج للغضروف',
        'الاستئصال الميكروسكوبي للغضروف القطني',
        'استئصال الغضروف العنقي مع التثبيت أو الاستبدال',
        'حقن جذور الأعصاب لتسكين الألم دون جراحة',
      ],
    },
    en: {
      title: 'Lumbar & Cervical Disc Herniation',
      shortDescription:
        'Stepped conservative and microsurgical care for lumbar sciatica and cervical disc nerve compression.',
      fullDescription:
        'Targeted management for lumbar disc herniation (sciatica) and cervical disc disease causing arm pain or numbness—prioritizing non-surgical rehabilitation and decompression before microdiscectomy.',
      treatmentTypes: [
        'Structured conservative care & digital spinal decompression',
        'Microscopic lumbar discectomy',
        'Cervical discectomy with fusion or stabilization',
        'Targeted nerve root injections for non-surgical relief',
      ],
    },
  },
  {
    id: 'spine-tumors',
    slug: 'spine-tumors',
    departmentId: 'neurosurgery',
    categoryKey: 'spine',
    iconKey: 'Bone',
    featured: true,
    ar: {
      title: 'أورام العمود الفقري والحبل الشوكي',
      shortDescription:
        'تشخيص واستئصال أورام القناة الشوكية والفقرات مع إعادة بناء العمود الفقري وتخفيف الضغط العصبي.',
      fullDescription:
        'التعامل الجراحي المجهري مع الأورام الممتدة داخل وخارج الحبل الشوكي وأورام الفقرات العظمية لتخفيف الضغط عن النخاع الشوكي والحفاظ على القدرة الحركية.',
      treatmentTypes: [
        'استئصال أورام الحبل الشوكي داخل الأم الجافية',
        'علاج أورام الفقرات العظمية وتثبيتها',
        'إعادة بناء العمود الفقري بعد الاستئصال الورمي',
        'تخفيف الضغط العصبي العاجل لحماية الحركة',
      ],
    },
    en: {
      title: 'Spinal Cord & Vertebral Tumors',
      shortDescription:
        'Microsurgical removal of spinal canal and bone tumors combined with spine reconstruction and nerve protection.',
      fullDescription:
        'Precision neurosurgical evaluation and excision of intradural, extradural, and vertebral column tumors designed to relieve cord compression and preserve spinal stability.',
      treatmentTypes: [
        'Intradural spinal cord tumor resection',
        'Vertebral bone tumor excision & stabilization',
        'Post-resection spinal column reconstruction',
        'Urgent spinal decompression to safeguard mobility',
      ],
    },
  },
  {
    id: 'malformations',
    slug: 'malformations',
    departmentId: 'neurosurgery',
    categoryKey: 'pediatric',
    iconKey: 'Maximize2',
    featured: true,
    ar: {
      title: 'تشوهات الدماغ والجمجمة والعمود الفقري',
      shortDescription:
        'تصحيح تشوهات الجمجمة الخلقية والصلب المشقوق وتشوه خياري واستسقاء الدماغ لدى الأطفال والبالغين.',
      fullDescription:
        'جراحات إصلاح تشوه خياري (Chiari)، والصلب المشقوق (Spina Bifida)، والتحام عظام الجمجمة المبكر، وتحويل السائل النخاعي وفق بروتوكولات متابعة دقيقة.',
      treatmentTypes: [
        'جراحة تشوه خياري وتوسيع الحفرة الخلفية',
        'إصلاح القيلة النخاعية والصلب المشقوق للمواليد',
        'تصحيح التحام الدروز القحفية المبكر',
        'علاج متلازمة الحبل الشوكي المشدود',
      ],
    },
    en: {
      title: 'Cranial & Spinal Malformations',
      shortDescription:
        'Surgical correction for Chiari malformation, spina bifida, tethered cord, and cranial anomalies.',
      fullDescription:
        'Specialized neurosurgical management for congenital Chiari malformations, spina bifida, craniosynostosis, and tethered spinal cord across pediatric and adult cases.',
      treatmentTypes: [
        'Chiari decompression & posterior fossa surgery',
        'Myelomeningocele & spina bifida repair',
        'Craniosynostosis cranial remodeling',
        'Tethered spinal cord release',
      ],
    },
  },
  {
    id: 'trauma-injuries',
    slug: 'trauma-injuries',
    departmentId: 'neurosurgery',
    categoryKey: 'spine',
    iconKey: 'ShieldAlert',
    featured: true,
    ar: {
      title: 'إصابات الدماغ والعمود الفقري (الحوادث)',
      shortDescription:
        'التدخل الجراحي السريع لكسور الجمجمة وإصابات الرأس الرضحية وكسور وتفكك فقرات العمود الفقري.',
      fullDescription:
        'تقييم وإدارة الحالات الطارئة الناتجة عن الحوادث والسقوط، بما يشمل إخلاء التجمعات الدموية وترميم كسور الجمجمة وتثبيت كسور الفقرات لحماية النخاع الشوكي.',
      treatmentTypes: [
        'تفريغ النزيف الرضحي الحاد فوق وتحت الجافية',
        'ترميم كسور الجمجمة المنخسفة والمفتوحة',
        'تثبيت فوري لكسور وتخلخل الفقرات العنقية والقطنية',
        'متابعة ضغط الدماغ وإصابات الرأس المركبة',
      ],
    },
    en: {
      title: 'Brain & Spine Trauma Care',
      shortDescription:
        'Emergency and reconstructive care for skull fractures, traumatic brain injury, and unstable spine fractures.',
      fullDescription:
        'Structured neurosurgical trauma care addressing acute intracranial hematomas, depressed skull fractures, and unstable spinal fractures to preserve neurological function.',
      treatmentTypes: [
        'Evacuation of acute epidural & subdural hematomas',
        'Depressed & open skull fracture reconstruction',
        'Urgent cervical & lumbar fracture stabilization',
        'Intracranial pressure & neuro-trauma monitoring',
      ],
    },
  },
  {
    id: 'cerebral-hemorrhage',
    slug: 'cerebral-hemorrhage',
    departmentId: 'neurosurgery',
    categoryKey: 'brain',
    iconKey: 'HeartPulse',
    featured: false,
    ar: {
      title: 'النزيف الدماغي للأطفال والبالغين',
      shortDescription:
        'علاج وتفريغ النزيف الدماغي وتمدد الأوعية الدموية والتشوهات الشريانية الوريدية (AVM).',
      fullDescription:
        'التعامل الجراحي والسريري مع النزيف الدماغي التلقائي أو الناتج عن تمدد الأوعية الدموية الدماغية، بالإضافة إلى حالات النزيف الدماغي لدى الأطفال وحديثي الولادة.',
      treatmentTypes: [
        'تفريغ النزيف الدماغي داخل النسيج أو البطينات',
        'جراحة تمدد الشرايين الدماغية (Aneurysm Clipping)',
        'استئصال التشوهات الشريانية الوريدية (AVM)',
        'رعاية نزيف الرضع وحديثي الولادة',
      ],
    },
    en: {
      title: 'Cerebral Hemorrhage & Vascular Care',
      shortDescription:
        'Surgical evacuation of brain hemorrhage and treatment of aneurysms and arteriovenous malformations (AVM).',
      fullDescription:
        'Comprehensive clinical and microsurgical care for spontaneous intracerebral hemorrhage, ruptured cerebral aneurysms, AVMs, and pediatric intracranial bleeds.',
      treatmentTypes: [
        'Intraparenchymal & intraventricular clot evacuation',
        'Microsurgical aneurysm clipping',
        'Arteriovenous malformation (AVM) resection',
        'Pediatric & neonatal hemorrhage management',
      ],
    },
  },
  {
    id: 'epilepsy-cp',
    slug: 'epilepsy-cp',
    departmentId: 'neurosurgery',
    categoryKey: 'brain',
    iconKey: 'Zap',
    featured: false,
    ar: {
      title: 'علاج الصرع والشلل الدماغي',
      shortDescription:
        'التقييم التخصصي للصرع المستعصي وتخفيف التشنجات العضلية المصاحبة للشلل الدماغي.',
      fullDescription:
        'فحص وتشخيص حالات الصرع المقاوم للأدوية وبحث الخيارات العلاجية والجراحية المناسبة، إلى جانب برامج الدعم الحركي والتخفيف من تيبس العضلات في الشلل الدماغي.',
      treatmentTypes: [
        'التقييم السريري والتصويري لبؤر الصرع المستعصية',
        'تقييم التدخلات الجراحية لبؤر الصرع المحددة',
        'إدارة تيبس العضلات وتشنجات الشلل الدماغي',
        'برامج التأهيل الحركي والعصبي التكاملي',
      ],
    },
    en: {
      title: 'Epilepsy & Cerebral Palsy Care',
      shortDescription:
        'Specialist surgical evaluation for refractory epilepsy and spasticity management in cerebral palsy.',
      fullDescription:
        'Diagnostic workup for drug-resistant epilepsy alongside multidisciplinary spasticity relief and functional mobility support for cerebral palsy patients.',
      treatmentTypes: [
        'Diagnostic workup for refractory epilepsy foci',
        'Evaluation for targeted epilepsy focus surgery',
        'Spasticity & tone management in cerebral palsy',
        'Integrated neuro-motor rehabilitation programs',
      ],
    },
  },
  {
    id: 'chronic-pain',
    slug: 'chronic-pain',
    departmentId: 'pain',
    categoryKey: 'pain_nerves',
    iconKey: 'ActivitySquare',
    featured: false,
    ar: {
      title: 'آلام الرأس والعنق والظهر',
      shortDescription:
        'تشخيص الأسباب الجذرية للصداع المزمن وعصب ثلاثي التوائم وآلام العمود الفقري وعلاجها وفق معايير Mayo Clinic.',
      fullDescription:
        'برامج تشخيصية وعلاجية متقدمة لتحديد مصدر آلام الرأس والرقبة والظهر المزمنة، وتطبيق أساليب العلاج التداخلي الموجه والحقن الموضعي والتردد الحراري.',
      treatmentTypes: [
        'تقييم وعلاج ألم العصب الخامس (ثلاثي التوائم)',
        'علاج الصداع العصبي والعنقي المزمن',
        'حقن مفاصل الفقرات القطنية والعنقية الموجهة',
        'التدخلات غير الجراحية والتأهيل الحركي للألم المزمن',
      ],
    },
    en: {
      title: 'Head, Neck & Chronic Spine Pain',
      shortDescription:
        'Root-cause diagnosis and Mayo Clinic-standard interventions for chronic headache, trigeminal, and back pain.',
      fullDescription:
        'Evidence-based diagnostic and outpatient pain interventions for chronic neck, head, trigeminal neuralgia, and spinal joint pain designed to reduce reliance on oral painkillers.',
      treatmentTypes: [
        'Trigeminal neuralgia assessment & relief',
        'Cervicogenic & chronic neuropathic headache care',
        'Guided lumbar & cervical facet joint injections',
        'Integrated interventional pain & physical rehab pathways',
      ],
    },
  },
  {
    id: 'peripheral-nerves',
    slug: 'peripheral-nerves',
    departmentId: 'pain',
    categoryKey: 'pain_nerves',
    iconKey: 'GitCommit',
    featured: false,
    ar: {
      title: 'آلام الأعصاب الطرفية',
      shortDescription:
        'علاج اختناق العصب المتوسط بالرسغ (النفق الرسغي) والعصب الزندي وترميم إصابات الأعصاب الطرفية.',
      fullDescription:
        'تحرير وتسليك الأعصاب الطرفية المضغوطة مثل متلازمة النفق الرسغي والنفق المرفقي ميكروسكوبيًا، وإصلاح الأعصاب الطرفية المتأثرة بالإصابات والرضوض.',
      treatmentTypes: [
        'تسليك عصب اليد (متلازمة النفق الرسغي) ميكروسكوبيًا',
        'تحرير العصب الزندي في المرفق',
        'ترميم ووصل الأعصاب الطرفية المصابة',
        'استئصال أورام الأعصاب الطرفية الحميدة (Schwannoma)',
      ],
    },
    en: {
      title: 'Peripheral Nerve Disorders',
      shortDescription:
        'Microscopic release for carpal tunnel and cubital tunnel syndromes plus peripheral nerve repair.',
      fullDescription:
        'Diagnosis and microsurgical decompression of compressed peripheral nerves (carpal tunnel, ulnar nerve) alongside nerve repair and schwannoma excision.',
      treatmentTypes: [
        'Microscopic carpal tunnel nerve release',
        'Ulnar nerve decompression at the elbow',
        'Peripheral nerve repair & microsurgical grafting',
        'Peripheral nerve sheath tumor (schwannoma) excision',
      ],
    },
  },
  {
    id: 'infections',
    slug: 'infections',
    departmentId: 'neurosurgery',
    categoryKey: 'brain',
    iconKey: 'ShieldAlert',
    featured: false,
    ar: {
      title: 'التهابات الدماغ والنخاع الشوكي',
      shortDescription:
        'علاج الخراجات الدماغية والتهابات العمود الفقري البكتيرية والدرنية (سل الفقرات / مرض بوت).',
      fullDescription:
        'التدخل الجراحي والسريري لتفريغ التجمعات والخراجات داخل الدماغ أو القناة الفقرية، ومعالجة تآكل الفقرات والضغط العصبي الناتج عن سل الفقرات مع التثبيت اللازم.',
      treatmentTypes: [
        'تفريغ الخراج المخي جراحياً أو بالتوجيه الموضعي',
        'علاج وتثبيت فقرات الظهر المصابة بالتدرن (مرض بوت)',
        'إزالة الخراجات الفقرية الضاغطة على النخاع',
        'بروتوكولات متابعة الالتهابات العصبية التخصصية',
      ],
    },
    en: {
      title: 'Brain & Spine Infections (incl. Pott’s Disease)',
      shortDescription:
        'Surgical drainage of brain or spinal abscesses and stabilization of tuberculous spondylitis.',
      fullDescription:
        'Targeted surgical evacuation of intracranial or epidural abscesses and reconstructive stabilization for bacterial or tuberculous spine infections (Pott’s disease).',
      treatmentTypes: [
        'Image-guided or surgical brain abscess drainage',
        'Spinal decompression & stabilization for Pott’s disease',
        'Spinal epidural abscess evacuation',
        'Coordinated post-surgical infection follow-up',
      ],
    },
  },
  {
    id: 'pediatric-neurosurgery',
    slug: 'pediatric-neurosurgery',
    departmentId: 'neurosurgery',
    categoryKey: 'pediatric',
    iconKey: 'Smile',
    featured: false,
    ar: {
      title: 'طب وجراحة المخ والأعصاب للأطفال',
      shortDescription:
        'علاج استسقاء الدماغ، وتركيب الصمامات أو التنظير الدماغي، وأورام المخ والكيسات الخلقية لدى الأطفال.',
      fullDescription:
        'رعاية تخصصية دقيقة للأطفال والرضع تشمل تركيب ومتابعة صمامات استسقاء الرأس (VP Shunt)، والتدخل بالمنظار الدماغي (ETV)، واستئصال أورام المخ وكيسات العنكبوتية.',
      treatmentTypes: [
        'تركيب ومتابعة صمام استسقاء الدماغ (VP Shunt)',
        'جراحة استسقاء الرأس بالمنظار الدماغي (ETV)',
        'استئصال أورام المخ والحفرة الخلفية للأطفال',
        'علاج كيسات العنكبوتية الدماغية الخلقية',
      ],
    },
    en: {
      title: 'Pediatric Neurosurgery',
      shortDescription:
        'Gentle neurosurgical care for pediatric hydrocephalus (VP shunt & ETV), pediatric tumors, and arachnoid cysts.',
      fullDescription:
        'Dedicated surgical and clinical evaluation for infants and children covering VP shunt management, endoscopic third ventriculostomy (ETV), and pediatric brain tumor resection.',
      treatmentTypes: [
        'VP shunt placement & calibration for hydrocephalus',
        'Endoscopic third ventriculostomy (ETV)',
        'Pediatric posterior fossa & brain tumor surgery',
        'Congenital arachnoid cyst management',
      ],
    },
  },
  {
    id: 'neuromuscular',
    slug: 'neuromuscular',
    departmentId: 'pain',
    categoryKey: 'pain_nerves',
    iconKey: 'Dna',
    featured: false,
    ar: {
      title: 'أمراض الأعصاب العضلية',
      shortDescription:
        'تقييم حالات الوهن العضلي والضمور الشوكي واعتلالات التوصيل العصبي العضلي والتنسيق التأهيلي.',
      fullDescription:
        'التقييم السريري والعصبي لاضطرابات التوصيل العصبي العضلي، وإجراء الخزعات التشخيصية عند الحاجة، والتنسيق مع فريق التأهيل الحركي للحفاظ على القوة الوظيفية.',
      treatmentTypes: [
        'الفحص الاستشاري لضعف العضلات المترقي',
        'أخذ خزعة عصبية وعضلية تشخيصية دقيقة',
        'متابعة حالات الوهن العضلي الوبيل',
        'التنسيق المباشر مع وحدات العلاج الطبيعي والتأهيلي',
      ],
    },
    en: {
      title: 'Neuromuscular Disorders',
      shortDescription:
        'Clinical assessment for myasthenia, progressive muscle weakness, and diagnostic nerve/muscle biopsy.',
      fullDescription:
        'Diagnostic evaluation for neuromuscular junction and peripheral muscle conditions, coordinated with guided physiotherapy to preserve daily independence.',
      treatmentTypes: [
        'Consultant assessment for progressive muscle weakness',
        'Diagnostic nerve & muscle biopsy procedures',
        'Long-term clinical follow-up for myasthenia gravis',
        'Coordinated physiotherapy & muscle preservation plans',
      ],
    },
  },
];

export interface LocalizedSpecialization {
  id: string;
  slug: string;
  departmentId: DepartmentId;
  categoryKey: SpecializationCategoryKey;
  iconKey: SpecializationIconKey;
  featured: boolean;
  title: string;
  shortDescription: string;
  fullDescription: string;
  treatmentTypes: string[];
}

export function getLocalizedSpecializations(lang: 'ar' | 'en'): LocalizedSpecialization[] {
  return specializationsData.map((item) => {
    const copy = lang === 'en' ? item.en : item.ar;
    return {
      id: item.id,
      slug: item.slug,
      departmentId: item.departmentId,
      categoryKey: item.categoryKey,
      iconKey: item.iconKey,
      featured: item.featured,
      title: copy.title,
      shortDescription: copy.shortDescription,
      fullDescription: copy.fullDescription,
      treatmentTypes: copy.treatmentTypes,
    };
  });
}
