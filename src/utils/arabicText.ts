const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/**
 * Normalizes Arabic and Latin text for resilient bilingual search matching.
 * - Unifies Alef variants (أ, إ, آ, ٱ) -> ا
 * - Unifies Alef Maksura (ى) -> ي
 * - Unifies Ta Marbuta (ة) -> ه
 * - Removes Arabic diacritics (tashkeel) and tatweel (ـ)
 * - Collapses whitespace and lowercases
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  return text
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Checks whether a haystack string matches a query after Arabic/Latin normalization.
 */
export function matchesNormalizedQuery(haystack: string | undefined, query: string): boolean {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return true;
  if (!haystack) return false;
  const normalizedHaystack = normalizeArabic(haystack);
  const terms = normalizedQuery.split(' ').filter(Boolean);
  return terms.every((term) => normalizedHaystack.includes(term));
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits display text into segments so matching terms can be rendered safely in React JSX
 * without HTML injection. Preserves original characters and diacritics in output segments.
 */
export function splitHighlightSegments(text: string, query: string): HighlightSegment[] {
  if (!text) return [];
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return [{ text, match: false }];

  const terms = Array.from(new Set(normalizedQuery.split(' ').filter((t) => t.length >= 2)));
  if (terms.length === 0) {
    // Allow single-character matching when the entire query is 1 char
    if (normalizedQuery.length === 1) {
      terms.push(normalizedQuery);
    } else {
      return [{ text, match: false }];
    }
  }

  // Build mapping from normalized text indices back to original string indices
  const origChars = Array.from(text);
  const normChunks: { norm: string; startOrig: number; endOrig: number }[] = [];
  let origOffset = 0;

  for (const ch of origChars) {
    const chLen = ch.length;
    const normCh = normalizeArabic(ch);
    if (normCh) {
      normChunks.push({
        norm: normCh,
        startOrig: origOffset,
        endOrig: origOffset + chLen,
      });
    }
    origOffset += chLen;
  }

  const normString = normChunks.map((c) => c.norm).join('');
  if (!normString) return [{ text, match: false }];

  // Build per-normalized-character index -> original range
  const normCharToChunk: { startOrig: number; endOrig: number }[] = [];
  for (const chunk of normChunks) {
    for (let i = 0; i < chunk.norm.length; i++) {
      normCharToChunk.push({ startOrig: chunk.startOrig, endOrig: chunk.endOrig });
    }
  }

  const matchMask = new Array<boolean>(text.length).fill(false);

  for (const term of terms) {
    let searchStart = 0;
    while (searchStart < normString.length) {
      const idx = normString.indexOf(term, searchStart);
      if (idx === -1) break;
      const startChunk = normCharToChunk[idx];
      const endChunk = normCharToChunk[idx + term.length - 1];
      if (startChunk && endChunk) {
        for (let pos = startChunk.startOrig; pos < endChunk.endOrig; pos++) {
          matchMask[pos] = true;
        }
      }
      searchStart = idx + Math.max(1, term.length);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const isMatch = matchMask[cursor];
    let end = cursor + 1;
    while (end < text.length && matchMask[end] === isMatch) {
      end++;
    }
    segments.push({ text: text.slice(cursor, end), match: isMatch });
    cursor = end;
  }

  return segments;
}
