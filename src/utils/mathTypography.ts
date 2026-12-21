// src/utils/mathTypography.ts
/**
 * Mathematical Typography Engine
 * Normalizes mathematical expressions across theoretical foundations,
 * converting raw LaTeX-style superscripts, subscripts, and summations
 * into clean, readable Unicode math symbols.
 */

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  'n': 'ⁿ',
  'i': 'ⁱ',
  'j': 'ʲ',
  'k': 'ᵏ',
  'm': 'ᵐ',
  'x': 'ˣ',
  'y': 'ʸ',
  'N': 'ᴺ',
  'T': 'ᵀ',
  'K': 'ᴷ',
  'M': 'ᴹ',
  'P': 'ᴾ'
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  'a': 'ₐ',
  'e': 'ₑ',
  'h': 'ₕ',
  'i': 'ᵢ',
  'j': 'ⱼ',
  'k': 'ₖ',
  'l': 'ₗ',
  'm': 'ₘ',
  'n': 'ₙ',
  'o': 'ₒ',
  'p': 'ₚ',
  'r': 'ᵣ',
  's': 'ₛ',
  't': 'ₜ',
  'u': 'ᵤ',
  'v': 'ᵥ',
  'x': 'ₓ'
};

export function toSuperscript(text: string): string {
  return text
    .split('')
    .map((char) => SUPERSCRIPT_MAP[char] || char)
    .join('');
}

export function toSubscript(text: string): string {
  return text
    .split('')
    .map((char) => SUBSCRIPT_MAP[char] || char)
    .join('');
}

export function formatMathFormula(raw: string): string {
  if (!raw) return '';

  let formatted = raw;

  // Protect escaped set braces before brace-consuming patterns
  formatted = formatted.replace(/\\\{/g, '⟦LBRACE⟧').replace(/\\\}/g, '⟦RBRACE⟧');

  // Unnest \text{...} and \mathbb{...}
  formatted = formatted
    .replace(/\\(?:text|mathrm|mathbf|mathcal)\{([^{}]+)\}/g, '$1')
    .replace(/\\mathbb\{R\}/g, 'ℝ')
    .replace(/\\mathbb\{N\}/g, 'ℕ')
    .replace(/\\mathbb\{Z\}/g, 'ℤ')
    .replace(/\\mathbb\{E\}/g, '𝔼');

  // Replace \sum_{...}^{...} or \sum
  formatted = formatted.replace(/\\sum_\{([^}]+)\}\^\{([^}]+)\}/g, '∑($1..$2)');
  formatted = formatted.replace(/\\sum(?=[^a-zA-Z]|$)/g, '∑');

  // Replace \prod
  formatted = formatted.replace(/\\prod(?=[^a-zA-Z]|$)/g, '∏');

  // Replace LaTeX math symbols & operators
  formatted = formatted
    .replace(/\\le(?:q)?(?=[^a-zA-Z]|$)/g, '≤')
    .replace(/\\ge(?:q)?(?=[^a-zA-Z]|$)/g, '≥')
    .replace(/\\ne(?:q)?(?=[^a-zA-Z]|$)/g, '≠')
    .replace(/\\ll(?=[^a-zA-Z]|$)/g, '≪')
    .replace(/\\gg(?=[^a-zA-Z]|$)/g, '≫')
    .replace(/\\pm(?=[^a-zA-Z]|$)/g, '±')
    .replace(/\\sim(?=[^a-zA-Z]|$)/g, '~')
    .replace(/\\approx(?=[^a-zA-Z]|$)/g, '≈')
    .replace(/\\in(?=[^a-zA-Z]|$)/g, '∈')
    .replace(/\\notin(?=[^a-zA-Z]|$)/g, '∉')
    .replace(/\\subseteq(?=[^a-zA-Z]|$)/g, '⊆')
    .replace(/\\subset(?=[^a-zA-Z]|$)/g, '⊂')
    .replace(/\\cup(?=[^a-zA-Z]|$)/g, '∪')
    .replace(/\\cap(?=[^a-zA-Z]|$)/g, '∩')
    .replace(/\\times(?=[^a-zA-Z]|$)/g, '×')
    .replace(/\\cdot(?=[^a-zA-Z]|$)/g, '·')
    .replace(/\\to(?=[^a-zA-Z]|$)/g, '→')
    .replace(/\\leadsto(?=[^a-zA-Z]|$)/g, '→')
    .replace(/\\implies(?=[^a-zA-Z]|$)/g, '⟹')
    .replace(/\\iff(?=[^a-zA-Z]|$)/g, '⟺')
    .replace(/\\Rightarrow(?=[^a-zA-Z]|$)/g, '⇒')
    .replace(/\\Leftarrow(?=[^a-zA-Z]|$)/g, '⇐')
    .replace(/\\log(?=[^a-zA-Z]|$)/g, 'log')
    .replace(/\\Pr(?=[^a-zA-Z]|$)/g, 'Pr')
    .replace(/\\deg(?=[^a-zA-Z]|$)/g, 'deg')
    .replace(/\\Theta(?=[^a-zA-Z]|$)/g, 'Θ')
    .replace(/\\Omega(?=[^a-zA-Z]|$)/g, 'Ω')
    .replace(/\\delta(?=[^a-zA-Z]|$)/g, 'δ')
    .replace(/\\Delta(?=[^a-zA-Z]|$)/g, 'Δ')
    .replace(/\\varepsilon(?=[^a-zA-Z]|$)/g, 'ε')
    .replace(/\\epsilon(?=[^a-zA-Z]|$)/g, 'ε')
    .replace(/\\nabla(?=[^a-zA-Z]|$)/g, '∇')
    .replace(/\\lfloor(?=[^a-zA-Z]|$)/g, '⌊')
    .replace(/\\rfloor(?=[^a-zA-Z]|$)/g, '⌋')
    .replace(/\\lceil(?=[^a-zA-Z]|$)/g, '⌈')
    .replace(/\\rceil(?=[^a-zA-Z]|$)/g, '⌉')
    .replace(/\\(?:left|right|Big[lr]?|big[lr]?)(?=[^a-zA-Z]|$)/g, '')
    .replace(/\\%/g, '%')
    .replace(/\\_/g, '_');

  // Iterative roots, fractions, superscripts, subscripts
  for (let round = 0; round < 3; round++) {
    formatted = formatted.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    formatted = formatted.replace(/\^\{\*\}/g, '*').replace(/\^\*/g, '*');
    formatted = formatted.replace(/\^\{([a-zA-Z0-9+\-=()]+)\}/g, (_, exp: string) => toSuperscript(exp));
    formatted = formatted.replace(/\^([0-9a-zA-Z])/g, (_, char: string) => toSuperscript(char));
    formatted = formatted.replace(/\^\{([^{}]+)\}/g, '^($1)');
    formatted = formatted.replace(/_\{([a-zA-Z0-9+\-=()]+)\}/g, (_, sub: string) => toSubscript(sub));
    formatted = formatted.replace(/_([0-9a-zA-Z])(?![a-zA-Z0-9])/g, (_, char: string) => toSubscript(char));
    formatted = formatted.replace(/_\{([^{}]+)\}/g, '_($1)');
    formatted = formatted.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1 / $2)');
  }

  // Restore protected set braces and strip dollar delimiters
  formatted = formatted.replace(/⟦LBRACE⟧/g, '{').replace(/⟦RBRACE⟧/g, '}').replace(/\$/g, '');

  return formatted;
}
