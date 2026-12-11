import React, { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import {
  Combobox,
  CustomSelect,
  MultiSelect,
  SearchableSelect,
  SelectOptionData,
} from '../components/ui/select';
import { AllProviders } from './testUtils';

const DOCTOR_OPTIONS: SelectOptionData[] = [
  {
    value: 'doc-1',
    label: 'د. محمد عبدالله الجرباني',
    subtitle: 'استشاري جراحة المخ والأعصاب',
    keywords: ['عمود فقري', 'دماغ'],
  },
  {
    value: 'doc-2',
    label: 'د. أحمد سيف',
    subtitle: 'أخصائي علاج الألم التداخلي',
    keywords: ['تردد حراري'],
  },
  {
    value: 'doc-3',
    label: 'د. أمل ناصر',
    subtitle: 'استشارية التأهيل الحركي',
    keywords: ['شد رقمي'],
  },
];

describe('Unified Custom Select Design System', () => {
  it('CustomSelect opens, selects option, supports clear button, and passes axe accessibility', async () => {
    const Harness: React.FC = () => {
      const [val, setVal] = useState<string>('neurosurgery');
      return (
        <AllProviders>
          <main>
            <CustomSelect
              id="dept-test-select"
              label="القسم الطبي"
              value={val}
              onChange={setVal}
              clearable
              mobileBottomSheet={false}
              options={[
                { value: 'neurosurgery', label: 'جراحة المخ والأعصاب', accentColor: '#1B4965' },
                { value: 'pain-management', label: 'علاج وإدارة الألم', accentColor: '#115E59' },
                { value: 'rehabilitation', label: 'التأهيل والعلاج الطبيعي', accentColor: '#166534' },
              ]}
            />
            <span data-testid="selected-dept">{val}</span>
          </main>
        </AllProviders>
      );
    };

    const { container } = render(<Harness />);
    expect(screen.getByTestId('selected-dept')).toHaveTextContent('neurosurgery');

    const trigger = screen.getByRole('combobox', { name: /القسم الطبي/i });
    fireEvent.click(trigger);

    const painOption = await screen.findByRole('option', { name: /علاج وإدارة الألم/i });
    fireEvent.click(painOption);
    expect(screen.getByTestId('selected-dept')).toHaveTextContent('pain-management');

    const clearBtn = screen.getByRole('button', { name: /مسح الاختيار/i });
    fireEvent.pointerDown(clearBtn);
    expect(screen.getByTestId('selected-dept')).toHaveTextContent('');

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const severe = axeResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(severe).toEqual([]);
  });

  it('SearchableSelect filters Arabic options across hamza normalization and handles empty state + keyboard', async () => {
    const Harness: React.FC = () => {
      const [docId, setDocId] = useState('');
      return (
        <AllProviders>
          <main>
            <SearchableSelect
              id="doc-search-select"
              label="اختيار الطبيب"
              value={docId}
              onChange={setDocId}
              options={DOCTOR_OPTIONS}
              mobileBottomSheet={false}
            />
            <span data-testid="selected-doc">{docId}</span>
          </main>
        </AllProviders>
      );
    };

    const { container } = render(<Harness />);
    const trigger = screen.getByRole('combobox', { name: /اختيار الطبيب/i });
    fireEvent.click(trigger);

    const searchInput = await screen.findByRole('searchbox');
    // Search without hamza ("احمد") and match "د. أحمد سيف"
    fireEvent.change(searchInput, { target: { value: 'احمد' } });

    const listbox = screen.getByRole('listbox');
    const matches = within(listbox).getAllByRole('option');
    expect(matches).toHaveLength(1);
    expect(matches[0]).toHaveTextContent('سيف');

    // Non-matching query displays honest empty state and reset button
    fireEvent.change(searchInput, { target: { value: 'غير موجود نهائيا' } });
    expect(screen.getByText(/لا توجد نتائج مطابقة/i)).toBeInTheDocument();

    const clearSearchBtns = screen.getAllByRole('button', { name: /مسح البحث/i });
    fireEvent.click(clearSearchBtns[clearSearchBtns.length - 1]);
    expect(within(listbox).getAllByRole('option')).toHaveLength(3);

    // Keyboard navigation: ArrowDown selects second item ("د. أحمد سيف") + Enter confirms
    fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
    fireEvent.keyDown(searchInput, { key: 'Enter' });
    expect(screen.getByTestId('selected-doc')).toHaveTextContent('doc-2');

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const severe = axeResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(severe).toEqual([]);
  });

  it('MultiSelect selects multiple options, renders removable chips, and supports select/clear all', async () => {
    const Harness: React.FC = () => {
      const [values, setValues] = useState<string[]>(['doc-1']);
      return (
        <AllProviders>
          <main>
            <MultiSelect
              id="multi-docs"
              label="الأطباء المشاركون"
              values={values}
              onChange={setValues}
              options={DOCTOR_OPTIONS}
              mobileBottomSheet={false}
            />
            <span data-testid="multi-count">{values.length}</span>
          </main>
        </AllProviders>
      );
    };

    const { container } = render(<Harness />);
    expect(screen.getByTestId('multi-count')).toHaveTextContent('1');

    const trigger = screen.getByRole('button', { name: /الأطباء المشاركون/i });
    fireEvent.click(trigger);

    const selectAllBtn = await screen.findByRole('button', { name: /تحديد الكل/i });
    fireEvent.click(selectAllBtn);
    expect(screen.getByTestId('multi-count')).toHaveTextContent('3');

    // Remove individual chip
    const removeChip = screen.getByRole('button', { name: /إزالة د\. أحمد سيف/i });
    fireEvent.click(removeChip);
    expect(screen.getByTestId('multi-count')).toHaveTextContent('2');

    // Clear all (popover toolbar button)
    const clearAllBtns = screen.getAllByRole('button', { name: /مسح الكل/i });
    fireEvent.click(clearAllBtns[clearAllBtns.length - 1]);
    expect(screen.getByTestId('multi-count')).toHaveTextContent('0');

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const severe = axeResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(severe).toEqual([]);
  });

  it('Combobox allows typing and selecting suggested values, and Mobile Bottom Sheet opens under narrow viewport', async () => {
    // Simulate mobile viewport for SearchableSelect mobileBottomSheet test
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('max-width'),
      media: q,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const MobileAndComboHarness: React.FC = () => {
      const [comboVal, setComboVal] = useState('');
      const [mobileVal, setMobileVal] = useState('');
      return (
        <AllProviders>
          <Combobox
            id="combo-field"
            label="تصنيف فرعي"
            value={comboVal}
            onChange={setComboVal}
            options={[
              { value: 'lumbar', label: 'ألم أسفل الظهر' },
              { value: 'cervical', label: 'انزلاق عنقي' },
            ]}
          />
          <SearchableSelect
            id="mobile-sheet-select"
            label="قائمة الجوال"
            value={mobileVal}
            onChange={setMobileVal}
            options={DOCTOR_OPTIONS}
            mobileBottomSheet
          />
          <span data-testid="mobile-val">{mobileVal}</span>
        </AllProviders>
      );
    };

    try {
      render(<MobileAndComboHarness />);

      const comboInput = screen.getByRole('combobox', { name: /تصنيف فرعي/i });
      fireEvent.change(comboInput, { target: { value: 'عنقي' } });
      const suggestion = await screen.findByRole('button', { name: /انزلاق عنقي/i });
      fireEvent.click(suggestion);
      expect(comboInput).toHaveValue('انزلاق عنقي');

      const mobileTrigger = screen.getByRole('combobox', { name: /قائمة الجوال/i });
      fireEvent.click(mobileTrigger);

      const dialog = await screen.findByRole('dialog');
      expect(dialog).toBeInTheDocument();
      const sheetOpt = within(dialog).getByRole('option', { name: /د\. أمل ناصر/i });
      fireEvent.click(sheetOpt);
      expect(screen.getByTestId('mobile-val')).toHaveTextContent('doc-3');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
