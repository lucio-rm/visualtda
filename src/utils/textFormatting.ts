/**
 * Title and Heading Typography Normalizer
 * Ensures strict, consistent typography and spacing around separators
 * (em-dashes, en-dashes, colons, hyphens, middle dots, parentheses)
 * across Visual TDA exercise titles, breadcrumbs, track headers, and markdown headings.
 */

export function formatTitleSpacing(title: string): string {
  if (!title) return '';

  return title
    // Collapse multiple horizontal whitespaces
    .replace(/[ \t]+/g, ' ')
    // Ensure no space before colon, exactly one space after colon
    .replace(/\s*:\s*/g, ': ')
    // Ensure consistent single space around em-dashes (—) and en-dashes (–) used as separators
    .replace(/\s*([—–])\s*/g, ' $1 ')
    // Ensure consistent single space around middle dots (·)
    .replace(/\s*·\s*/g, ' · ')
    // Ensure consistent spacing around standalone hyphens with space
    .replace(/\s+-\s+/g, ' - ')
    // Ensure space before opening parenthesis if preceded by a regular word (excluding single letter notations like O(n) or p(j))
    .replace(/([a-zA-Z]{2,})\(/g, '$1 (')
    // Ensure no redundant whitespace right inside parentheses
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

/**
 * Formats canonical textbook section references strictly as `KT <section>`
 * or `CLRS <section>`, without redundant `Ch`, `CH`, `Cap.`, or `§` prefixes.
 */
export function formatBookRef(book: 'KT' | 'CLRS', section: string): string {
  const cleanSection = section
    .trim()
    .replace(/^(?:ch\.?|cap(?:[íi]tulo)?\.?|chapter|§)\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleanSection ? `${book} ${cleanSection}` : book;
}

/**
 * Normalizes raw Kleinberg-Tardos / CLRS labels (e.g., `KT Ch 5.2`, `K&T 8.1`,
 * `KT Cap. 7.4`) into the strict canonical form `KT 5.2` / `CLRS 16.2`.
 */
export function normalizeKtLabel(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\bK\s*&\s*T\b/gi, 'KT')
    .replace(/\b(KT|CLRS)\s+(?:ch\.?|cap(?:[íi]tulo)?\.?|chapter|§)\s*/gi, '$1 ')
    .replace(/\b(KT|CLRS)\s*§\s*/gi, '$1 ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}
