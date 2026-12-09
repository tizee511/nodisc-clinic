import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import arLocale from '../locales/ar.json';
import enLocale from '../locales/en.json';
import { useLanguage } from '../context/LanguageContext';
import { AllProviders } from './testUtils';

function collectKeyPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.keys(obj)
    .sort()
    .flatMap((key) => {
      const value = obj[key];
      const path = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return collectKeyPaths(value as Record<string, unknown>, path);
      }
      return [path];
    });
}

const LanguageProbe: React.FC = () => {
  const { lang, isRTL, setLang, t } = useLanguage();
  return (
    <div>
      <span data-testid="lang-code">{lang}</span>
      <span data-testid="lang-dir">{isRTL ? 'rtl' : 'ltr'}</span>
      <span data-testid="nav-home">{t('nav.home')}</span>
      <button type="button" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
        Toggle
      </button>
    </div>
  );
};

describe('i18n locale parity & RTL/LTR switching', () => {
  it('maintains 100% matching key structure between ar.json and en.json', () => {
    const arKeys = collectKeyPaths(arLocale as Record<string, unknown>);
    const enKeys = collectKeyPaths(enLocale as Record<string, unknown>);
    expect(arKeys).toEqual(enKeys);
  });

  it('switches language state and updates HTML dir/lang attributes', () => {
    render(
      <AllProviders>
        <LanguageProbe />
      </AllProviders>
    );

    expect(screen.getByTestId('lang-code')).toHaveTextContent('ar');
    expect(screen.getByTestId('lang-dir')).toHaveTextContent('rtl');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    act(() => {
      screen.getByRole('button', { name: 'Toggle' }).click();
    });

    expect(screen.getByTestId('lang-code')).toHaveTextContent('en');
    expect(screen.getByTestId('lang-dir')).toHaveTextContent('ltr');
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('nav-home')).toHaveTextContent('Home');
  });
});
