import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useDepartmentData } from '../hooks/useDepartmentData';
import { useDepartmentTheme } from '../hooks/useDepartmentTheme';
import { DepartmentHero } from '../components/departments/DepartmentHero';
import { DepartmentNavigation } from '../components/departments/DepartmentNavigation';
import {
  DepartmentOverviewSection,
  DepartmentSpecializationsSection,
  DepartmentWorkAreasSection,
} from '../components/departments/DepartmentOverviewSections';
import {
  DepartmentDoctorsSection,
  DepartmentEquipmentSection,
  DepartmentGallerySection,
  DepartmentPatientJourneySection,
  DepartmentPharmacyShowcaseSection,
  DepartmentServicesSection,
} from '../components/departments/DepartmentClinicalGridSections';
import {
  DepartmentCampaignsSection,
  DepartmentFaqAndCtaSections,
  DepartmentLibrarySection,
  DepartmentLocationsSection,
  DepartmentReviewsSection,
  DepartmentStoriesSection,
} from '../components/departments/DepartmentCommunityAndLocationSections';

export const DepartmentPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const {
    department,
    isDraftPreview,
    specializations,
    services,
    doctors,
    topics,
    videos,
    faqs,
    stories,
    approvedReviews,
    campaigns,
    branches,
    productCategories,
    featuredProducts,
    visibleSections,
    activeSectionId,
    scrollToSection,
  } = useDepartmentData(slug);

  const theme = useDepartmentTheme(department);

  if (!department) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'القسم غير متاح في البيانات الحالية' : 'Department not found'}
        </h1>
        <Link
          to="/departments"
          className="inline-flex px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-semibold"
        >
          {t('nav.departmentsHub')}
        </Link>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
        <DepartmentHero
          department={department}
          theme={theme}
          isDraftPreview={isDraftPreview}
          counts={{
            services: services.length,
            doctors: doctors.length,
            branches: branches.length,
            specializations: specializations.length,
          }}
        />

        <DepartmentNavigation
          sections={visibleSections}
          activeSectionId={activeSectionId}
          onSelectSection={scrollToSection}
          theme={theme}
        />

        <div className="space-y-12">
          {visibleSections.map((sec) => {
            switch (sec.id) {
              case 'overview':
                return (
                  <DepartmentOverviewSection
                    key="overview"
                    department={department}
                    theme={theme}
                  />
                );
              case 'specializations':
                return (
                  <DepartmentSpecializationsSection
                    key="specializations"
                    specializations={specializations}
                    theme={theme}
                  />
                );
              case 'workAreas':
                return (
                  <DepartmentWorkAreasSection
                    key="workAreas"
                    department={department}
                    theme={theme}
                  />
                );
              case 'pharmacyShowcase':
                return (
                  <DepartmentPharmacyShowcaseSection
                    key="pharmacyShowcase"
                    categories={productCategories}
                    featuredProducts={featuredProducts}
                    theme={theme}
                  />
                );
              case 'services':
                return (
                  <DepartmentServicesSection
                    key="services"
                    department={department}
                    services={services}
                    theme={theme}
                  />
                );
              case 'doctors':
                return (
                  <DepartmentDoctorsSection
                    key="doctors"
                    department={department}
                    doctors={doctors}
                    theme={theme}
                  />
                );
              case 'patientJourney':
                return (
                  <DepartmentPatientJourneySection
                    key="patientJourney"
                    department={department}
                    theme={theme}
                  />
                );
              case 'equipment':
                return (
                  <DepartmentEquipmentSection
                    key="equipment"
                    department={department}
                    theme={theme}
                  />
                );
              case 'gallery':
                return <DepartmentGallerySection key="gallery" department={department} />;
              case 'campaigns':
                return (
                  <DepartmentCampaignsSection
                    key="campaigns"
                    campaigns={campaigns}
                    theme={theme}
                  />
                );
              case 'stories':
                return (
                  <DepartmentStoriesSection
                    key="stories"
                    stories={stories}
                    videos={videos}
                    theme={theme}
                  />
                );
              case 'reviews':
                return (
                  <DepartmentReviewsSection
                    key="reviews"
                    reviews={approvedReviews}
                    theme={theme}
                  />
                );
              case 'library':
                return (
                  <DepartmentLibrarySection key="library" topics={topics} theme={theme} />
                );
              case 'locations':
                return (
                  <DepartmentLocationsSection
                    key="locations"
                    department={department}
                    branches={branches}
                    theme={theme}
                  />
                );
              case 'faq':
                return (
                  <DepartmentFaqAndCtaSections
                    key="faq"
                    department={department}
                    faqs={faqs}
                    showFaq
                    showCta={false}
                    theme={theme}
                  />
                );
              case 'cta':
                return (
                  <DepartmentFaqAndCtaSections
                    key="cta"
                    department={department}
                    faqs={[]}
                    showFaq={false}
                    showCta
                    theme={theme}
                  />
                );
              default:
                return null;
            }
          })}
        </div>
      </div>
    </MotionConfig>
  );
};
