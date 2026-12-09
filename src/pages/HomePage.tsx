import React from 'react';
import { MotionConfig } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { HomeHeroSection } from '../components/home/HomeHeroSection';
import { HomeCampaignsSection } from '../components/home/HomeCampaignsSection';
import { HomeDepartmentsSection } from '../components/home/HomeDepartmentsSection';
import { HomeWhyChooseUsSection } from '../components/home/HomeWhyChooseUsSection';
import { HomeSubspecialtiesSection } from '../components/home/HomeSubspecialtiesSection';
import { HomeDoctorSection } from '../components/home/HomeDoctorSection';
import { HomeServicesSection } from '../components/home/HomeServicesSection';
import { HomePatientJourneySection } from '../components/home/HomePatientJourneySection';
import { HomeStoriesSection } from '../components/home/HomeStoriesSection';
import { HomeReviewsSection } from '../components/home/HomeReviewsSection';
import { HomeLibrarySection } from '../components/home/HomeLibrarySection';
import { HomeNewsSection } from '../components/home/HomeNewsSection';
import { HomeBranchesSection } from '../components/home/HomeBranchesSection';
import { HomeFaqSection } from '../components/home/HomeFaqSection';
import { HomeLocationCtaSection } from '../components/home/HomeLocationCtaSection';
import { HomeDisclaimerSection } from '../components/home/HomeDisclaimerSection';
import { GeometricSectionDivider } from '../components/home/HomeSectionHelpers';

export const HomePage: React.FC = () => {
  const { homepageSections } = useLanguage();

  const renderSection = (secId: string) => {
    switch (secId) {
      case 'hero':
        return <HomeHeroSection key="hero" />;
      case 'campaign':
        return <HomeCampaignsSection key="campaign" />;
      case 'departments':
        return <HomeDepartmentsSection key="departments" />;
      case 'whyChooseUs':
        return <HomeWhyChooseUsSection key="whyChooseUs" />;
      case 'subspecialties':
        return <HomeSubspecialtiesSection key="subspecialties" />;
      case 'doctor':
        return <HomeDoctorSection key="doctor" />;
      case 'services':
        return <HomeServicesSection key="services" />;
      case 'patientJourney':
        return <HomePatientJourneySection key="patientJourney" />;
      case 'stories':
        return <HomeStoriesSection key="stories" />;
      case 'reviews':
        return <HomeReviewsSection key="reviews" />;
      case 'library':
        return <HomeLibrarySection key="library" />;
      case 'news':
        return <HomeNewsSection key="news" />;
      case 'branches':
        return <HomeBranchesSection key="branches" />;
      case 'faq':
        return <HomeFaqSection key="faq" />;
      case 'location':
        return <HomeLocationCtaSection key="location" />;
      case 'disclaimer':
        return <HomeDisclaimerSection key="disclaimer" />;
      default:
        return null;
    }
  };

  const visibleSections = homepageSections.filter((s) => s.visible);

  return (
    <MotionConfig reducedMotion="user">
      <div>
        {visibleSections.map((sec, index) => {
          const content = renderSection(sec.id);
          if (!content) return null;
          const isLast = index === visibleSections.length - 1;
          const nextSec = !isLast ? visibleSections[index + 1] : null;
          const showDivider =
            !isLast &&
            sec.id !== 'campaign' &&
            nextSec?.id !== 'campaign' &&
            nextSec?.id !== 'disclaimer';
          return (
            <React.Fragment key={sec.id}>
              {content}
              {showDivider && <GeometricSectionDivider />}
            </React.Fragment>
          );
        })}
      </div>
    </MotionConfig>
  );
};
