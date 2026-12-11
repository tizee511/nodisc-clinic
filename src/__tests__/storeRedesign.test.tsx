import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StoreHomePage } from '../pages/store/StoreHomePage';
import { StoreCategoryPage } from '../pages/store/StoreCategoryPage';
import { StoreHeader } from '../components/store/StoreHeader';
import { StoreQuickViewModal } from '../components/store/StoreQuickViewModal';
import { StoreCartDrawer } from '../components/store/StoreCartDrawer';
import { StorePoliciesPage } from '../pages/store/StorePoliciesPage';
import { AllProviders } from './testUtils';

describe('E-Commerce Store Redesign & Visual Parity', () => {
  it('renders StoreHomePage hero, brands, categories, offers teaser, catalog, and honest product cards', () => {
    render(
      <AllProviders initialEntries={['/store']}>
        <StoreHomePage />
        <StoreQuickViewModal />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(document.getElementById('catalog')).toBeInTheDocument();
    // Should not show hardcoded fake 4.9 badges when products have zero reviews
    expect(screen.queryByText('4.9')).toBeNull();
  });

  it('opens Quick View modal from horizontal card with full product page link and works with Add to Cart + Cart Drawer', () => {
    render(
      <AllProviders initialEntries={['/store']}>
        <StoreHeader />
        <StoreHomePage />
        <StoreQuickViewModal />
        <StoreCartDrawer />
      </AllProviders>
    );

    const previewButtons = screen.getAllByRole('button', { name: /معاينة|Preview/i });
    expect(previewButtons.length).toBeGreaterThan(0);

    fireEvent.click(previewButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    const fullPageLink = within(dialog).getByRole('link', {
      name: /عرض صفحة المنتج الكاملة|Open Full Product Page/i,
    });
    expect(fullPageLink).toHaveAttribute('href');
    expect(fullPageLink.getAttribute('href')).toMatch(/^\/store\/product\//);

    const modalAddBtn = within(dialog).getByRole('button', {
      name: /إضافة إلى السلة|أضف إلى السلة|Add to Cart/i,
    });
    fireEvent.click(modalAddBtn);

    // Close modal then open Cart Drawer
    fireEvent.click(within(dialog).getByRole('button', { name: /إغلاق المعاينة|Close Quick View/i }));
    const cartTriggers = screen.getAllByRole('button', { name: /السلة|Cart/i });
    fireEvent.click(cartTriggers[0]);

    expect(screen.getByRole('dialog', { name: /عربة التسوق|سلة التسوق|Shopping Cart/i })).toBeInTheDocument();
  });

  it('reads URL ?q= and ?brand= params cleanly on StoreCategoryPage', () => {
    render(
      <AllProviders
        initialEntries={['/store/category/all?q=فيتامين&brand=NOW%20Foods']}
        routePath="/store/category/:slug"
      >
        <StoreCategoryPage />
      </AllProviders>
    );

    expect(screen.getByText(/NOW Foods/i)).toBeInTheDocument();
    const searchInput = screen.getByRole('searchbox');
    expect((searchInput as HTMLInputElement).value).toBe('فيتامين');
  });

  it('renders StoreHeader category dropdown and preserves link back to NODISC Clinic', () => {
    render(
      <AllProviders initialEntries={['/store']}>
        <StoreHeader />
      </AllProviders>
    );

    const headerEl = screen.getByRole('banner');
    const tickerEl = screen.getByRole('region', { name: /الشريط الإخباري|News Ticker/i });
    expect(Boolean(headerEl.compareDocumentPosition(tickerEl) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);

    const clinicReturnLinks = screen.getAllByRole('link', {
      name: /العودة للمركز الطبي|العودة للعيادة|Return to Clinic|NODISC Clinic/i,
    });
    expect(clinicReturnLinks.some((el) => el.getAttribute('href') === '/')).toBe(true);

    const categoriesBtns = screen.getAllByRole('button', { name: /الفئات|Categories/i });
    fireEvent.click(categoriesBtns[0]);

    expect(screen.getAllByText(/جميع المنتجات|All Products/i).length).toBeGreaterThan(0);
  });

  it('applies store vs clinic context styling on StorePoliciesPage', () => {
    const { container } = render(
      <AllProviders initialEntries={['/store/policies/shipping']} routePath="/store/policies/:policySlug">
        <StorePoliciesPage />
      </AllProviders>
    );

    expect(container.innerHTML).toContain('#006464');
  });
});
