import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useDataStore } from '../context/DataStoreContext';
import { clinicLocationsData, ClinicLocationItem } from '../data/locations';
import { getLocalizedSpecializations, LocalizedSpecialization } from '../data/specializations';
import { enDepartments } from '../data/enContent';
import {
  Campaign,
  Department,
  DepartmentSectionConfig,
  DepartmentSectionId,
  Doctor,
  LibraryItem,
  MedicalService,
  Product,
  ProductCategory,
  StoryComment,
  SuccessStory,
} from '../types/clinic';
import {
  getBranchesForDepartment,
  getDefaultSectionSettings,
  isNotArchived,
  matchesDepartment,
} from '../utils/departmentRelations';

export interface ApprovedDepartmentReview extends StoryComment {
  storyId: string;
  storyTitle: string;
  storySlug: string;
}

export interface DepartmentDataResult {
  department: Department | undefined;
  isDraftPreview: boolean;
  specializations: LocalizedSpecialization[];
  services: MedicalService[];
  doctors: Doctor[];
  topics: LibraryItem[];
  videos: LibraryItem[];
  faqs: LibraryItem[];
  stories: SuccessStory[];
  approvedReviews: ApprovedDepartmentReview[];
  campaigns: Campaign[];
  branches: ClinicLocationItem[];
  productCategories: ProductCategory[];
  featuredProducts: Product[];
  visibleSections: DepartmentSectionConfig[];
  activeSectionId: DepartmentSectionId | null;
  scrollToSection: (sectionId: DepartmentSectionId) => void;
}

export function useDepartmentData(slug?: string): DepartmentDataResult {
  const [searchParams] = useSearchParams();
  const isDraftPreviewParam = searchParams.get('preview') === 'draft';

  const {
    lang,
    departments,
    doctors,
    services,
    library,
    stories,
    campaigns,
    productCategories,
    products,
  } = useLanguage();
  const { draftDepartments } = useDataStore();

  const department = useMemo<Department | undefined>(() => {
    if (!slug) return undefined;
    if (isDraftPreviewParam) {
      const draftFound = draftDepartments.find(
        (d) => (d.slug === slug || d.id === slug) && d.status !== 'archived'
      );
      if (draftFound) {
        if (lang === 'en') {
          const staticEn = enDepartments[draftFound.id] || {};
          return {
            ...draftFound,
            ...staticEn,
            nameAr: draftFound.nameEn || staticEn.nameAr || draftFound.nameAr,
            shortDesc: draftFound.shortDescEn || staticEn.shortDesc || draftFound.shortDesc,
            fullOverview: draftFound.fullOverviewEn || staticEn.fullOverview || draftFound.fullOverview,
            contactNote: draftFound.contactNoteEn || staticEn.contactNote || draftFound.contactNote,
            workingHoursNote:
              draftFound.workingHoursNoteEn || staticEn.workingHoursNote || draftFound.workingHoursNote,
            ctaLabel: draftFound.ctaLabelEn || staticEn.ctaLabel || draftFound.ctaLabel,
          };
        }
        return draftFound;
      }
    }
    return departments.find((d) => d.slug === slug || d.id === slug);
  }, [slug, isDraftPreviewParam, draftDepartments, departments, lang]);

  const deptSpecializations = useMemo(() => {
    if (!department) return [];
    return getLocalizedSpecializations(lang).filter((sp) => matchesDepartment(sp, department.id));
  }, [department, lang]);

  const deptServices = useMemo(() => {
    if (!department) return [];
    return services.filter((s) => isNotArchived(s) && matchesDepartment(s, department.id));
  }, [department, services]);

  const deptDoctors = useMemo(() => {
    if (!department) return [];
    return doctors.filter((d) => isNotArchived(d) && matchesDepartment(d, department.id));
  }, [department, doctors]);

  const deptLibrary = useMemo(() => {
    if (!department) return [];
    return library.filter((l) => isNotArchived(l) && matchesDepartment(l, department.id));
  }, [department, library]);

  const topics = useMemo(
    () => deptLibrary.filter((l) => l.type !== 'faq' && l.type !== 'video'),
    [deptLibrary]
  );

  const videos = useMemo(() => deptLibrary.filter((l) => l.type === 'video'), [deptLibrary]);

  const faqs = useMemo(() => deptLibrary.filter((l) => l.type === 'faq'), [deptLibrary]);

  const deptStories = useMemo(() => {
    if (!department) return [];
    return stories.filter((s) => isNotArchived(s) && matchesDepartment(s, department.id));
  }, [department, stories]);

  const approvedReviews = useMemo<ApprovedDepartmentReview[]>(() => {
    const out: ApprovedDepartmentReview[] = [];
    for (const st of deptStories) {
      for (const c of st.comments || []) {
        if (c.status === 'approved') {
          out.push({
            ...c,
            storyId: st.id,
            storyTitle: st.title,
            storySlug: st.slug,
          });
        }
      }
    }
    return out;
  }, [deptStories]);

  const deptCampaigns = useMemo(() => {
    if (!department) return [];
    return campaigns.filter((c) => matchesDepartment(c, department.id));
  }, [department, campaigns]);

  const branches = useMemo(() => {
    if (!department) return [];
    return getBranchesForDepartment(clinicLocationsData, department);
  }, [department]);

  const featuredProducts = useMemo(() => {
    if (!department?.isPharmacy) return [];
    return products.filter((p) => p.visible !== false && p.featured).slice(0, 4);
  }, [department, products]);

  const visibleSections = useMemo<DepartmentSectionConfig[]>(() => {
    if (!department) return [];
    const rawSettings =
      department.sectionSettings && department.sectionSettings.length > 0
        ? department.sectionSettings
        : getDefaultSectionSettings(department.isPharmacy);

    const hasSectionContent = (id: DepartmentSectionId): boolean => {
      switch (id) {
        case 'overview':
          return Boolean(department.fullOverview || department.scopeItems.length > 0);
        case 'specializations':
          return deptSpecializations.length > 0;
        case 'workAreas':
          return Boolean(department.workAreas && department.workAreas.length > 0);
        case 'services':
          return deptServices.length > 0;
        case 'doctors':
          return deptDoctors.length > 0;
        case 'patientJourney':
          return Boolean(department.patientJourneySteps && department.patientJourneySteps.length > 0);
        case 'equipment':
          return Boolean(department.equipmentList && department.equipmentList.length > 0);
        case 'gallery':
          return Boolean(department.gallery && department.gallery.length > 0);
        case 'pharmacyShowcase':
          return Boolean(department.isPharmacy && (productCategories.length > 0 || featuredProducts.length > 0));
        case 'campaigns':
          return deptCampaigns.length > 0;
        case 'stories':
          return deptStories.length > 0 || videos.length > 0;
        case 'reviews':
          return approvedReviews.length > 0;
        case 'library':
          return topics.length > 0;
        case 'locations':
          return branches.length > 0;
        case 'faq':
          return faqs.length > 0;
        case 'cta':
          return true;
        default:
          return false;
      }
    };

    return [...rawSettings]
      .filter((cfg) => cfg.visible && hasSectionContent(cfg.id))
      .sort((a, b) => a.order - b.order);
  }, [
    department,
    deptSpecializations,
    deptServices,
    deptDoctors,
    productCategories,
    featuredProducts,
    deptCampaigns,
    deptStories,
    videos,
    approvedReviews,
    topics,
    branches,
    faqs,
  ]);

  const [activeSectionId, setActiveSectionId] = useState<DepartmentSectionId | null>(null);

  useEffect(() => {
    if (visibleSections.length > 0 && !activeSectionId) {
      setActiveSectionId(visibleSections[0].id);
    }
  }, [visibleSections, activeSectionId]);

  // Dynamic SEO metadata update for department microsite
  useEffect(() => {
    if (!department || typeof document === 'undefined') return;
    const prevTitle = document.title;
    const seoTitle =
      lang === 'ar'
        ? department.seo?.titleAr || `${department.nameAr} | نوديسك كلينك`
        : department.seo?.titleEn || `${department.nameAr} | NODISC Clinic`;
    document.title = seoTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';
    const nextDesc =
      lang === 'ar'
        ? department.seo?.descriptionAr || department.shortDesc
        : department.seo?.descriptionEn || department.shortDesc;
    if (metaDesc && nextDesc) {
      metaDesc.setAttribute('content', nextDesc);
    }

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, [department, lang]);

  // Scroll spy via IntersectionObserver
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    if (visibleSections.length === 0) return;

    const elements = visibleSections
      .map((s) => document.getElementById(`dept-sec-${s.id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.id.replace('dept-sec-', '') as DepartmentSectionId;
          setActiveSectionId(id);
        }
      },
      { rootMargin: '-130px 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visibleSections]);

  const scrollToSection = useCallback((sectionId: DepartmentSectionId) => {
    setActiveSectionId(sectionId);
    if (typeof document === 'undefined') return;
    const target = document.getElementById(`dept-sec-${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return {
    department,
    isDraftPreview: isDraftPreviewParam,
    specializations: deptSpecializations,
    services: deptServices,
    doctors: deptDoctors,
    topics,
    videos,
    faqs,
    stories: deptStories,
    approvedReviews,
    campaigns: deptCampaigns,
    branches,
    productCategories: department?.isPharmacy ? productCategories : [],
    featuredProducts,
    visibleSections,
    activeSectionId,
    scrollToSection,
  };
}
