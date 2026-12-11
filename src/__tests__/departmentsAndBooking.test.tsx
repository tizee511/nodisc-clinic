import React, { useEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DepartmentsPage } from '../pages/DepartmentsPage';
import { DepartmentPage } from '../pages/DepartmentPage';
import { BookAppointmentPage } from '../pages/BookAppointmentPage';
import { AdminDepartmentsPage } from '../pages/admin/AdminDepartmentsPage';
import { useClinic } from '../context/ClinicContext';
import { useDataStore } from '../context/DataStoreContext';
import { AllProviders } from './testUtils';

const DraftSavingHarness: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { draftDepartments, saveDepartmentDraft } = useDataStore();
  useEffect(() => {
    const neuro = draftDepartments.find((d) => d.id === 'neurosurgery');
    if (neuro && neuro.nameAr !== 'جراحة المخ والأعصاب — نسخة مسودة للمعاينة') {
      saveDepartmentDraft({
        ...neuro,
        nameAr: 'جراحة المخ والأعصاب — نسخة مسودة للمعاينة',
        status: 'draft',
      });
    }
  }, [draftDepartments, saveDepartmentDraft]);
  return <>{children}</>;
};

const BookingPrefillHarness: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setBookingPrefill } = useClinic();
  useEffect(() => {
    setBookingPrefill({
      departmentId: 'pain',
      branchId: 'sanaa-ibn-sina-primary',
      serviceId: 'srv-pain-eval',
      fromSourceLabel: 'مركز نوديسك لعلاج الألم والتأهيل',
    });
  }, [setBookingPrefill]);
  return <>{children}</>;
};

describe('Medical Departments Redesign, Booking Integration & CMS Workflow', () => {
  it('DepartmentsPage Hub displays all 4 integrated clinical/pharmacy units and supports filtering', () => {
    render(
      <AllProviders initialEntries={['/departments']} routePath="/departments">
        <DepartmentsPage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByText(/نوديسك لجراحة المخ والأعصاب والعمود الفقري/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/مركز نوديسك لعلاج الألم والتأهيل/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/نوديسك للتأهيل والعلاج الطبيعي/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/نوديسك للصيدلية والمستلزمات الطبية/i).length).toBeGreaterThan(0);

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'الشد الرقمي' } });
    // HighlightText wraps matched query substrings inside <mark>, so inspect heading textContent directly
    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings.some((h) => /تاهيل|تأهيل/i.test(h.textContent || ''))).toBe(true);
    expect(headings.some((h) => /صيدلية/i.test(h.textContent || ''))).toBe(false);
  });

  it('DepartmentPage renders clinical microsite with sticky Scroll-Spy navigation and doctors/services for /departments/neurosurgery', () => {
    render(
      <AllProviders
        initialEntries={['/departments/neurosurgery']}
        routePath="/departments/:slug"
      >
        <DepartmentPage />
      </AllProviders>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /جراحة المخ والأعصاب والعمود الفقري/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: /التنقل داخل القسم الطبي/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/د\. محمد عبدالله الجرباني/i).length).toBeGreaterThan(0);
  });

  it('DepartmentPage renders dedicated Pharmacy Store & Rx Showcase on /departments/pharmacy without surgical doctor blocks', () => {
    render(
      <AllProviders
        initialEntries={['/departments/pharmacy']}
        routePath="/departments/:slug"
      >
        <DepartmentPage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1, name: /صيدلية/i })).toBeInTheDocument();
    expect(screen.getAllByText(/أقسام المتجر والوصفات/i).length).toBeGreaterThan(0);
    // Surgical doctor card should not appear inside Pharmacy default clinical config
    expect(screen.queryByRole('heading', { name: /الفريق الطبي/i })).not.toBeInTheDocument();
  });

  it('DepartmentPage supports Draft Preview mode (?preview=draft) showing unpublished edits', () => {
    render(
      <AllProviders
        initialEntries={['/departments/neurosurgery?preview=draft']}
        routePath="/departments/:slug"
      >
        <DraftSavingHarness>
          <DepartmentPage />
        </DraftSavingHarness>
      </AllProviders>
    );

    expect(screen.getByText(/وضع معاينة المسودة/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /نسخة مسودة للمعاينة/i })
    ).toBeInTheDocument();
  });

  it('BookAppointmentPage applies prefill data and navigates across the 3-step wizard cleanly', async () => {
    render(
      <AllProviders initialEntries={['/book']} routePath="/book">
        <BookingPrefillHarness>
          <BookAppointmentPage />
        </BookingPrefillHarness>
      </AllProviders>
    );

    // Step 1 shows departments + "لا أعرف القسم المناسب"
    expect(screen.getByRole('button', { name: /لا أعرف القسم المناسب/i })).toBeInTheDocument();
    expect(screen.getAllByText(/مركز نوديسك لعلاج الألم والتأهيل/i).length).toBeGreaterThan(0);

    // Continue from Step 1 to Step 2 (department prefilled as 'pain')
    const nextBtns = screen.getAllByRole('button', { name: /التالي/i });
    fireEvent.click(nextBtns[nextBtns.length - 1]);

    // Step 2: Schedule, date picker, period selection & pending confirmation notice
    expect(await screen.findByLabelText(/اليوم المفضل/i)).toBeInTheDocument();
    expect(screen.getByText(/يمثلان طلب موعد أولي ويتم تأكيد الساعة النهائية/i)).toBeInTheDocument();

    // Advance from Step 2 to Step 3 (Patient details)
    const nextStep2Btns = screen.getAllByRole('button', { name: /التالي/i });
    fireEvent.click(nextStep2Btns[nextStep2Btns.length - 1]);

    // Step 3: Patient details with touched-first validation (no errors initially)
    const nameInput = await screen.findByLabelText(/الاسم الكامل/i);
    expect(nameInput).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Inline optional returning patient lookup toggle
    const returningToggle = screen.getByRole('button', { name: /لدي ملف طبي سابق/i });
    expect(returningToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(returningToggle);
    expect(returningToggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('BookAppointmentPage supports selecting "لا أعرف القسم المناسب" (triage_unsure) on Step 1 and completing booking', async () => {
    render(
      <AllProviders initialEntries={['/book']} routePath="/book">
        <BookAppointmentPage />
      </AllProviders>
    );

    const unsureBtn = screen.getByRole('button', { name: /لا أعرف القسم المناسب/i });
    fireEvent.click(unsureBtn);
    expect(unsureBtn).toHaveAttribute('aria-pressed', 'true');

    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /التالي/i }));
    await screen.findByLabelText(/اليوم المفضل/i);

    // Step 2 -> Step 3
    fireEvent.click(screen.getByRole('button', { name: /التالي/i }));
    const nameInput = await screen.findByLabelText(/الاسم الكامل/i);
    const phoneInput = screen.getByLabelText(/رقم الهاتف/i);

    fireEvent.change(nameInput, { target: { value: 'خالد محمد الصلاحي' } });
    fireEvent.change(phoneInput, { target: { value: '777123456' } });

    fireEvent.click(screen.getByRole('button', { name: /تأكيد إرسال طلب الموعد/i }));
    expect(await screen.findByText(/تم استلام طلب الموعد بنجاح/i)).toBeInTheDocument();
  });

  it('AdminDepartmentsPage manages drafts, publish workflow, and opens new department modal', () => {
    render(
      <AllProviders
        initialEntries={['/admin/departments']}
        routePath="/admin/departments"
        adminRole="super_admin"
      >
        <AdminDepartmentsPage />
      </AllProviders>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    const addBtn = screen.getByRole('button', { name: /إضافة قسم جديد/i });
    fireEvent.click(addBtn);

    expect(screen.getByRole('button', { name: /حفظ كمسودة/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /نشر التعديلات|اعتماد ونشر/i })).toBeInTheDocument();
  });
});
