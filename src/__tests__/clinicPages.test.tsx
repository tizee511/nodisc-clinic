import React, { useEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../pages/HomePage';
import { SpecializationDetailPage } from '../pages/SpecializationDetailPage';
import { PatientJourneyPage } from '../pages/PatientJourneyPage';
import { LibraryDetailPage } from '../pages/LibraryDetailPage';
import { DoctorProfilePage } from '../pages/DoctorProfilePage';
import { useDataStore } from '../context/DataStoreContext';
import { AllProviders } from './testUtils';

const VideoUrlInjector: React.FC<{ slug: string; videoUrl: string; children: React.ReactNode }> = ({
  slug,
  videoUrl,
  children,
}) => {
  const { setLibrary } = useDataStore();
  useEffect(() => {
    setLibrary((prev) => prev.map((item) => (item.slug === slug ? { ...item, videoUrl } : item)));
  }, [slug, videoUrl, setLibrary]);
  return <>{children}</>;
};

describe('Public clinic pages & video truthfulness', () => {
  it('renders HomePage hero, departments, patient journey, and medical disclaimer sections', () => {
    render(
      <AllProviders initialEntries={['/']}>
        <HomePage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByLabelText(/معرض صور عيادات نوديسك كلينك/i)).toBeInTheDocument();
    expect(screen.getAllByText(/إخلاء المسؤولية الطبية|Medical Disclaimer/i).length).toBeGreaterThan(0);
  });

  it('renders SpecializationDetailPage for /specializations/brain-tumors with treatment types', () => {
    render(
      <AllProviders
        initialEntries={['/specializations/brain-tumors']}
        routePath="/specializations/:slug"
      >
        <SpecializationDetailPage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1, name: /جراحات وأورام الدماغ/i })).toBeInTheDocument();
    expect(screen.getByText(/جراحات أورام الغدة النخامية بالمنظار/i)).toBeInTheDocument();
  });

  it('toggles preparation checklist items on PatientJourneyPage', () => {
    render(
      <AllProviders initialEntries={['/patient-journey']} routePath="/patient-journey">
        <PatientJourneyPage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true');
  });

  it('shows honest pending-upload fallback on LibraryDetailPage when videoUrl is unset', () => {
    render(
      <AllProviders
        initialEntries={['/library/ergonomic-neck-and-back-habits-video']}
        routePath="/library/:slug"
      >
        <LibraryDetailPage />
      </AllProviders>
    );

    expect(
      screen.getByText(/لم يُرفع رابط الفيديو الرسمي بعد/i)
    ).toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('renders privacy-enhanced YouTube embed on LibraryDetailPage when videoUrl is provided', () => {
    render(
      <AllProviders
        initialEntries={['/library/ergonomic-neck-and-back-habits-video']}
        routePath="/library/:slug"
      >
        <VideoUrlInjector
          slug="ergonomic-neck-and-back-habits-video"
          videoUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        >
          <LibraryDetailPage />
        </VideoUrlInjector>
      </AllProviders>
    );

    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
    );
  });

  it('renders DoctorProfilePage with physician details and booking action preserved', () => {
    render(
      <AllProviders
        initialEntries={['/doctors/dr-mohammed-aljurbani']}
        routePath="/doctors/:slug"
      >
        <DoctorProfilePage />
      </AllProviders>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /د\. محمد عبدالله الجرباني/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/طلب موعد|احجز موعد|Book Now/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /طباعة الملف التعريفي|Print Profile/i })
    ).toBeInTheDocument();
  });
});
