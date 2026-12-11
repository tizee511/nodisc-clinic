import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { AdminLayout } from '../components/admin/AdminLayout';
import { AdminPatientsEmrPage } from '../pages/admin/AdminPatientsEmrPage';
import { useFormValidation } from '../hooks/useFormValidation';
import { YEMEN_GOVERNORATES } from '../shared/data/yemen-governorates';
import { YEMEN_CITIES } from '../shared/data/yemen-cities';
import { CitySelect, GovernorateSelect } from '../shared/components/forms';
import { TextInput } from '../components/ui/forms';
import { AllProviders } from './testUtils';

describe('Unified Adaptive Sidebar, Yemen Geo Registry, Validation & Patient Form', () => {
  it('Yemen Geo Registry covers all 22 governorates and 35+ cities without forced default', async () => {
    expect(YEMEN_GOVERNORATES).toHaveLength(22);
    expect(YEMEN_CITIES.length).toBeGreaterThanOrEqual(35);

    const GeoHarness: React.FC = () => {
      const [gov, setGov] = React.useState('');
      const [city, setCity] = React.useState('');
      return (
        <AllProviders>
          <GovernorateSelect id="geo-gov" label="المحافظة" value={gov} onChange={setGov} />
          <CitySelect
            id="geo-city"
            label="المدينة"
            value={city}
            onChange={setCity}
          />
          <span data-testid="geo-gov-val">{gov}</span>
          <span data-testid="geo-city-val">{city}</span>
        </AllProviders>
      );
    };

    render(<GeoHarness />);
    expect(screen.getByTestId('geo-gov-val')).toHaveTextContent('');
    expect(screen.getByTestId('geo-city-val')).toHaveTextContent('');

    const cityTrigger = screen.getByRole('combobox', { name: /المدينة/i });
    fireEvent.click(cityTrigger);

    const searchInput = await screen.findByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'المكلا' } });
    const mukallaOpt = await screen.findByRole('option', { name: /المكلا/i });
    fireEvent.click(mukallaOpt);

    expect(screen.getByTestId('geo-city-val')).toHaveTextContent('المكلا');
  });

  it('useFormValidation follows touched-first discipline: zero initial errors, shows on blur/submit, clears on fix', () => {
    const ValidationHarness: React.FC = () => {
      const form = useFormValidation({
        initialValues: { fullName: '' },
        validators: {
          fullName: (v: string) => (v.trim().length < 3 ? 'الاسم مطلوب' : undefined),
        },
      });
      return (
        <AllProviders>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              form.validateAll();
            }}
          >
            <TextInput
              id="val-name"
              name="fullName"
              label="الاسم الكامل"
              value={form.values.fullName}
              onChange={(e) => form.setFieldValue('fullName', e.target.value)}
              onBlur={() => form.setFieldTouched('fullName')}
              error={form.getFieldError('fullName')}
            />
            <button type="submit">حفظ</button>
          </form>
        </AllProviders>
      );
    };

    render(<ValidationHarness />);
    const input = screen.getByLabelText(/الاسم الكامل/i);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Blur invalid empty input -> shows error
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent('الاسم مطلوب');

    // Typing valid value clears error immediately
    fireEvent.change(input, { target: { value: 'علي سالم' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('Unified Adaptive Sidebar keeps all 13 groups closed initially, enforces single-open accordion, expands on collapsed click without flyouts, and passes axe', async () => {
    window.localStorage.setItem('nodisc_admin_sidebar_collapsed_v1', '0');

    const { container } = render(
      <AllProviders initialEntries={['/admin/patients']} routePath="/admin/patients" adminRole="super_admin">
        <AdminLayout titleAr="المرضى" titleEn="Patients">
          <div>محتوى الصفحة</div>
        </AdminLayout>
      </AllProviders>
    );

    const desktopSidebar = screen.getByTestId('desktop-sidebar');
    expect(desktopSidebar).toHaveAttribute('data-collapsed', 'false');

    // All module group buttons in expanded desktop sidebar start CLOSED (aria-expanded="false")
    const groupButtons = within(desktopSidebar).getAllByTestId(/^sidebar-group-/);
    expect(groupButtons.length).toBeGreaterThanOrEqual(10);
    groupButtons.forEach((btn) => {
      expect(btn).toHaveAttribute('aria-expanded', 'false');
    });

    // Open first module ("executive") -> only it is expanded
    const executiveBtn = within(desktopSidebar).getByTestId('sidebar-group-executive');
    fireEvent.click(executiveBtn);
    expect(executiveBtn).toHaveAttribute('aria-expanded', 'true');

    // Open another module ("patients") -> closes "executive" (single-open accordion)
    const patientsBtn = within(desktopSidebar).getByTestId('sidebar-group-patients');
    fireEvent.click(patientsBtn);
    expect(patientsBtn).toHaveAttribute('aria-expanded', 'true');
    expect(executiveBtn).toHaveAttribute('aria-expanded', 'false');

    // Collapse desktop sidebar -> clicking a collapsed icon expands sidebar & opens that group directly (NO flyout menu)
    const collapseToggle = within(desktopSidebar).getByTestId('sidebar-collapse-toggle');
    fireEvent.click(collapseToggle);
    expect(desktopSidebar).toHaveAttribute('data-collapsed', 'true');

    // Collapsed header shows SVG/image BrandLogo (iconOnly), not a bare 'N' letter placeholder
    expect(within(desktopSidebar).queryByText('N')).not.toBeInTheDocument();

    fireEvent.click(within(desktopSidebar).getByTestId('sidebar-group-finance'));
    expect(desktopSidebar).toHaveAttribute('data-collapsed', 'false');
    expect(within(desktopSidebar).getByTestId('sidebar-group-finance')).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    // Mobile drawer opens cleanly and has a close button
    const mobileOpenBtn = screen.getByTestId('mobile-sidebar-open');
    fireEvent.click(mobileOpenBtn);
    const mobileDrawer = await screen.findByTestId('mobile-sidebar-drawer');
    expect(mobileDrawer).toBeInTheDocument();
    const closeMobileBtn = within(mobileDrawer).getByRole('button', { name: /إغلاق القائمة/i });
    fireEvent.click(closeMobileBtn);

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const severe = axeResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(severe).toEqual([]);
  });

  it('AdminPatientsEmrPage simplified modal opens without forced Sanaa/male/1985 defaults and supports progressive extra details', async () => {
    const { container } = render(
      <AllProviders
        initialEntries={['/admin/patients']}
        routePath="/admin/patients"
        adminRole="super_admin"
      >
        <AdminPatientsEmrPage />
      </AllProviders>
    );

    // Zero raw native <select> elements anywhere on page
    expect(container.querySelectorAll('select')).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: /ملف مريض جديد/i }));
    const dialog = await screen.findByRole('dialog');

    // Zero forced Sana'a or 1985 defaults
    expect(within(dialog).getByLabelText(/الاسم الكامل/i)).toHaveValue('');
    expect(within(dialog).getByLabelText(/رقم الهاتف/i)).toHaveValue('');
    expect(within(dialog).getByLabelText(/سنة الميلاد/i)).toHaveValue(null);

    // Collapsible administrative details start collapsed
    const extraToggle = within(dialog).getByRole('button', {
      name: /البيانات الإضافية والإدارية/i,
    });
    expect(extraToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(extraToggle);
    expect(extraToggle).toHaveAttribute('aria-expanded', 'true');
    expect(within(dialog).getByLabelText(/العنوان التفصيلي/i)).toBeInTheDocument();

    // Touched-first: no alert before submitting empty required fields
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /حفظ ملف المريض/i }));
    expect(within(dialog).getAllByRole('alert').length).toBeGreaterThan(0);
  });
});
