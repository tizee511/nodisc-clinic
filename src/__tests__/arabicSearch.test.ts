import { describe, expect, it } from 'vitest';
import {
  matchesNormalizedQuery,
  normalizeArabic,
  splitHighlightSegments,
} from '../utils/arabicText';

describe('Arabic & bilingual text normalization', () => {
  it('unifies Alef variants, Alef Maksura, Ta Marbuta, and strips diacritics/tatweel', () => {
    expect(normalizeArabic('أَخِصَّائِي جِرَاحَة الأعصاب')).toBe('اخصائي جراحه الاعصاب');
    expect(normalizeArabic('إِستِشارة مَرَضِيَّة')).toBe('استشاره مرضيه');
    expect(normalizeArabic('آلام الرقبـة')).toBe('الام الرقبه');
    expect(normalizeArabic('  Dr.   Jurbani  ')).toBe('dr. jurbani');
  });

  it('matches Arabic queries regardless of hamza, ta marbuta, or diacritics', () => {
    expect(matchesNormalizedQuery('جراحة المخ والأعصاب والعمود الفقري', 'الاعصاب')).toBe(true);
    expect(matchesNormalizedQuery('عيادة علاج الألم المزمن', 'عياده الالم')).toBe(true);
    expect(matchesNormalizedQuery('مركز التأهيل الحركي والعلاج الطبيعي', 'تاهيل حركي')).toBe(true);
    expect(matchesNormalizedQuery('استشارة الانزلاق الغضروفي', 'قلب')).toBe(false);
  });

  it('splits highlight segments safely while preserving original Arabic characters', () => {
    const original = 'تقييم الانزلاق الغضروفي والأعصاب';
    const segments = splitHighlightSegments(original, 'الاعصاب');
    expect(segments.some((s) => s.match && s.text === 'والأعصاب'.slice(1))).toBe(true);
    expect(segments.map((s) => s.text).join('')).toBe(original);
  });
});
