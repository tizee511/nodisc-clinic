import React from 'react';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { HeroImageSlider } from '../components/HeroImageSlider';
import { AllProviders } from './testUtils';

describe('Accessibility checks via axe-core', () => {
  it('renders Header, HeroImageSlider, and Footer with zero critical or serious axe violations', async () => {
    const { container } = render(
      <AllProviders>
        <div>
          <Header />
          <main id="main-content">
            <h1>نوديسك كلينك</h1>
            <HeroImageSlider
              brandName="نوديسك كلينك"
              lang="ar"
              isRTL={true}
            />
          </main>
          <Footer />
        </div>
      </AllProviders>
    );

    const results = await axe.run(container, {
      rules: {
        // Heading order and contrast rules rely on full CSS/layout computation unavailable in jsdom
        'color-contrast': { enabled: false },
      },
    });

    const blockingViolations = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(blockingViolations).toEqual([]);
  });
});
