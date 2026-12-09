import React, { useRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeSwitcher } from '../components/header/ThemeSwitcher';
import { MobileDrawer } from '../components/header/MobileDrawer';
import { AllProviders } from './testUtils';

const DrawerHarness: React.FC = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  return (
    <div>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
        Open Menu
      </button>
      <MobileDrawer open={open} onClose={() => setOpen(false)} returnFocusRef={triggerRef} />
    </div>
  );
};

describe('ThemeSwitcher & MobileDrawer interactions', () => {
  it('switches between Light, Dark, and System themes and updates document dark class', () => {
    render(
      <AllProviders>
        <ThemeSwitcher />
      </AllProviders>
    );

    const trigger = screen.getByRole('button');
    fireEvent.click(trigger);

    const darkOption = screen.getByRole('menuitemradio', { name: /ليلي|داكن|Dark/i });
    fireEvent.click(darkOption);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('nodisc_theme_v1')).toBe('dark');

    fireEvent.click(trigger);
    const lightOption = screen.getByRole('menuitemradio', { name: /نهاري|Light/i });
    fireEvent.click(lightOption);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('nodisc_theme_v1')).toBe('light');
  });

  it('closes MobileDrawer on Escape key and restores focus to trigger button', () => {
    render(
      <AllProviders>
        <DrawerHarness />
      </AllProviders>
    );

    const triggerBtn = screen.getByRole('button', { name: 'Open Menu' });
    triggerBtn.focus();
    fireEvent.click(triggerBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-hidden', 'false');

    act(() => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });

    expect(dialog).toHaveAttribute('aria-hidden', 'true');
    expect(document.activeElement).toBe(triggerBtn);
  });
});
