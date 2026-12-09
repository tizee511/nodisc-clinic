import React from 'react';
import { motion } from 'motion/react';
import { Activity, Building2, HeartHandshake, Microscope, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeWhyChooseUsSection: React.FC = () => {
  const { lang } = useLanguage();

  const pillars =
    lang === 'ar'
      ? [
          {
            id: 'p1',
            title: 'التخصص الدقيق في المخ والأعصاب والعمود الفقري',
            desc: 'إشراف استشاري مباشر من د. محمد عبدالله الجرباني مع مراجعة دقيقة لأشعة الرنين المغناطيسي وتخطيط الأعصاب.',
            icon: Microscope,
          },
          {
            id: 'p2',
            title: 'بروتوكولات Mayo Clinic لعلاج الألم',
            desc: 'خطط تدخلية وتحفظية حديثة لعلاج آلام الانزلاق الغضروفي، عرق النسا، والمفاصل دون تعريض المريض لجراحة غير ضرورية.',
            icon: ShieldCheck,
          },
          {
            id: 'p3',
            title: 'الشد الرقمي والتأهيل الحركي المتقدم',
            desc: 'وحدة متكاملة للعلاج الطبيعي وإزالة الضغط الفقري بالشد الرقمي المبرمج وتأهيل ما بعد الإصابات والعمليات.',
            icon: Activity,
          },
          {
            id: 'p4',
            title: 'مسار رعاية متكامل مع الصيدلية السريرية',
            desc: 'تنسيق مباشر بين الطبيب المعالج ووحدة التأهيل وصيدلية نوديسك لتوفير الدعامات المعتمدة والعلاجات الموصوفة.',
            icon: HeartHandshake,
          },
        ]
      : [
          {
            id: 'p1',
            title: 'Neurosurgery & Spine Subspecialty Focus',
            desc: 'Direct consultant evaluation led by Dr. Mohammed Abdullah Al-Jurbani with careful MRI and clinical correlation.',
            icon: Microscope,
          },
          {
            id: 'p2',
            title: 'Mayo Clinic-Aligned Pain Protocols',
            desc: 'Evidence-based interventional and conservative pain programs focused on relief while avoiding unnecessary open surgery.',
            icon: ShieldCheck,
          },
          {
            id: 'p3',
            title: 'Digital Spinal Traction & Physiotherapy',
            desc: 'Dedicated rehabilitation suite featuring computerized spinal decompression and structured post-operative physical therapy.',
            icon: Activity,
          },
          {
            id: 'p4',
            title: 'Coordinated Clinical Pharmacy Care',
            desc: 'Seamless coordination between consultation, pain management, physiotherapy, and orthopedic supports at NODISC Pharmacy.',
            icon: HeartHandshake,
          },
        ];

  return (
    <section className="bg-white dark:bg-[#0B1F2B] border-y border-[#E2E8F0] dark:border-[#334155]/70 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#E0C279] mb-1">
              <Building2 className="w-3.5 h-3.5 text-[#D4A843]" />
              <span>
                {lang === 'ar'
                  ? 'معايير التميز والمنهجية الطبية'
                  : 'Standards of Clinical Excellence'}
              </span>
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar'
                ? 'لماذا يختار المرضى نوديسك كلينك؟'
                : 'Why Patients Choose NODISC Clinic'}
            </h2>
            <GeometricTitleRule />
          </div>
          <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] max-w-md">
            {lang === 'ar'
              ? 'أربعة أركان مترابطة تجمع التشخيص الجراحي وعلاج الألم والتأهيل والصيدلية تحت سقف واحد.'
              : 'Four coordinated pillars uniting neurosurgery, pain management, rehabilitation, and clinical pharmacy.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                className="rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-6 flex flex-col justify-between gap-4 hover:border-[#5FA8D3] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="w-12 h-12 rounded-xl bg-[#1B4965] dark:bg-[#143344] text-white dark:text-[#97CDE9] border border-[#5FA8D3]/30 inline-flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#9B7125] dark:text-[#E0C279] tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC] leading-snug mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] text-[11px] font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                  {lang === 'ar' ? 'بروتوكول رعاية معتمد' : 'Evidence-Based Protocol'}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
