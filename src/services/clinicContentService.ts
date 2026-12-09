import { Department, HeroSlideConfig, HomepageSectionConfig } from '../types/clinic';

export const PUBLIC_CMS_STORAGE_KEY = 'nodisc_public_cms_v1';

export type HeroSlideItem = HeroSlideConfig;

export interface PatientJourneyStep {
  stepNumber: number;
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  prepChecklistAr: string[];
  prepChecklistEn: string[];
  ctaTo?: string;
  ctaLabelAr?: string;
  ctaLabelEn?: string;
}

export interface ClinicBranchItem {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  badgeEn: string;
  addressAr: string;
  addressEn: string;
  landmarkAr: string;
  landmarkEn: string;
  hoursAr: string;
  hoursEn: string;
  phones: string[];
  servicesAr: string[];
  servicesEn: string[];
  mapSearchQuery: string;
  placeId?: string;
  isPrimary: boolean;
}

export interface PublicCmsDraftSnapshot {
  version: 1;
  savedAt: string;
  homepageSections?: HomepageSectionConfig[];
  heroSlides?: HeroSlideConfig[];
  departmentsPublished?: Department[];
  departmentsDraft?: Department[];
  seoDefaults?: {
    siteNameAr: string;
    siteNameEn: string;
    defaultDescriptionAr: string;
    defaultDescriptionEn: string;
  };
}

/**
 * Typed Content Adapter abstracting prototype localStorage persistence
 * so the Admin CMS can cleanly migrate to a remote REST/GraphQL backend later.
 */
export const clinicContentService = {
  loadDraftSnapshot(): PublicCmsDraftSnapshot | null {
    try {
      const raw = localStorage.getItem(PUBLIC_CMS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PublicCmsDraftSnapshot;
      if (!parsed || parsed.version !== 1) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  saveDraftSnapshot(partial: Omit<PublicCmsDraftSnapshot, 'version' | 'savedAt'>): boolean {
    try {
      const existing = clinicContentService.loadDraftSnapshot();
      const next: PublicCmsDraftSnapshot = {
        ...(existing || {}),
        ...partial,
        version: 1,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(PUBLIC_CMS_STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  },

  clearDraftSnapshot(): void {
    try {
      localStorage.removeItem(PUBLIC_CMS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  },
};
