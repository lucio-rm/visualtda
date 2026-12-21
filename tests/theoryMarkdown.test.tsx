// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { TheoryMarkdown, formatMathText } from '../src/components/common/TheoryMarkdown';
import { ENGLISH_THEORY_OVERRIDES, translateSpanishTheoryToEnglish } from '../src/engine/content/englishTheoryContent';
import { getExerciseInsight } from '../src/engine/exerciseContextInsights';
import { registry } from '../src/engine/registry';
import { formatMathFormula } from '../src/utils/mathTypography';

// @ts-expect-error React act environment declaration for happy-dom
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('TheoryMarkdown & Mathematical Typography Engine', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  describe('formatMathText LaTeX translation', () => {
    it('unnests \\text and removes raw LaTeX braces for total inversions formula', () => {
      const input = '\\text{Total Inversiones} = \\text{Inv}_{\\text{izq}} + \\text{Inv}_{\\text{der}} + \\text{Inv}_{\\text{cruzadas}}';
      const output = formatMathText(input);
      expect(output).toBe('Total Inversiones = Inv_izq + Inv_der + Inv_cruzadas');
      expect(output).not.toContain('\\text');
    });

    it('cleans multiline \\begin{aligned} equations and converts symbols', () => {
      const input = `\\begin{aligned}
\\text{Maximizar} \\quad & z = \\mathbf{c}^T \\mathbf{x} = \\sum_{j=1}^n c_j x_j \\\\
\\text{Sujeto a} \\quad & A \\mathbf{x} \\le \\mathbf{b} \\\\
& \\mathbf{x} \\ge \\mathbf{0}
\\end{aligned}`;
      const output = formatMathText(input);
      expect(output).not.toContain('\\begin');
      expect(output).not.toContain('\\end');
      expect(output).not.toContain('\\mathbf');
      expect(output).toContain('z = cᵀ x = ∑ⱼ₌₁ⁿ cⱼ xⱼ');
      expect(output).toContain('A x ≤ b');
      expect(output).toContain('x ≥ 0');
    });

    it('correctly maps Greek letters, logic arrows and sets', () => {
      const input = '\\Delta \\ge 0 \\implies \\theta \\in \\mathbb{R} \\iff x \\notin \\emptyset';
      const output = formatMathText(input);
      expect(output).toContain('Δ ≥ 0');
      expect(output).toContain('⟹');
      expect(output).toContain('θ ∈ ℝ');
      expect(output).toContain('⟺');
      expect(output).toContain('x ∉ ∅');
    });

    it('formats fractions, combinations and roots', () => {
      const input = '\\frac{n(n-1)}{2} + \\binom{n}{k} + \\sqrt{x}';
      const output = formatMathText(input);
      expect(output).toContain('(n(n-1) / 2)');
      expect(output).toContain('C(n, k)');
      expect(output).toContain('√(x)');
    });

    it('correctly handles leq, geq, neq, land, lnot and greek symbols', () => {
      const input = 'a \\leq b \\land b \\geq c \\implies a \\neq c \\circ \\pi \\sigma';
      const output = formatMathText(input);
      expect(output).toContain('a ≤ b');
      expect(output).toContain('∧');
      expect(output).toContain('b ≥ c');
      expect(output).toContain('a ≠ c');
      expect(output).toContain('∘');
      expect(output).toContain('π');
      expect(output).toContain('σ');
    });

    it('formats piecewise cases and cleans LaTeX brackets and text commands', () => {
      const input = `T(n) = \\begin{cases}
c_1 & \\text{si } n = 1 \\\\
2 T(n/2) + c_2 n & \\text{si } n > 1
\\end{cases}`;
      const output = formatMathText(input);
      expect(output).toContain('T(n) = {');
      expect(output).toContain('c₁ si n = 1');
      expect(output).toContain('2 T(n/2) + c₂ n si n > 1');
      expect(output).toContain('}');
      expect(output).not.toContain('\\begin');
      expect(output).not.toContain('\\text');
    });

    it('formats superscripts, subscripts and bounded summations cleanly', () => {
      const input = '2^j + 2^n + 2^{j+1} + \\sum_{i=0}^{n-1} g_i \\cdot x_i + c_1';
      const output = formatMathText(input);
      expect(output).toContain('2ʲ');
      expect(output).toContain('2ⁿ');
      expect(output).toContain('2ʲ⁺¹');
      expect(output).toContain('∑ᵢ₌₀ⁿ⁻¹ gᵢ · xᵢ');
      expect(output).toContain('c₁');
    });
  });

  describe('TheoryMarkdown Component DOM Rendering', () => {
    it('renders markdown tables as semantic HTML tables', async () => {
      const markdown = `
### Complejidad del Algoritmo

| Etapa | Operación | Costo |
|---|---|---|
| 1 | Ordenar tareas | $O(n \\log n)$ |
| 2 | Búsqueda binaria $p(j)$ | $O(n \\log n)$ |
| 3 | Llenar tabla DP | $O(n)$ |
`;

      const root = createRoot(container);
      await act(async () => {
        root.render(<TheoryMarkdown content={markdown} />);
      });

      const table = container.querySelector('.theory-table');
      expect(table).not.toBeNull();

      const headers = container.querySelectorAll('.theory-table th');
      expect(headers.length).toBe(3);
      expect(headers[0].textContent).toBe('Etapa');
      expect(headers[1].textContent).toBe('Operación');
      expect(headers[2].textContent).toBe('Costo');

      const rows = container.querySelectorAll('.theory-table tbody tr');
      expect(rows.length).toBe(3);
      expect(rows[0].textContent).toContain('Ordenar tareas');
      expect(rows[2].textContent).toContain('Llenar tabla DP');
    });

    it('renders blockquote callouts for theorems and invariants', async () => {
      const markdown = `
> **Teorema de Aproximación**: El conjunto retornado satisface $|C| \\le 2 \\cdot |C^*|$.
> Ningún algoritmo polinomial puede mejorar la cota salvo que P = NP.
`;

      const root = createRoot(container);
      await act(async () => {
        root.render(<TheoryMarkdown content={markdown} />);
      });

      const callout = container.querySelector('.theory-callout');
      expect(callout).not.toBeNull();
      expect(callout?.textContent).toContain('Teorema de Aproximación');
      expect(callout?.textContent).toContain('≤');
      expect(callout?.textContent).not.toContain('\\le');
    });

    it('renders block math equations cleanly', async () => {
      const markdown = `
$$
\\text{OPT}(j) = \\max(\\text{OPT}(j-1), v_j + \\text{OPT}(p(j)))
$$
`;

      const root = createRoot(container);
      await act(async () => {
        root.render(<TheoryMarkdown content={markdown} />);
      });

      const blockEquation = container.querySelector('.theory-block-equation');
      expect(blockEquation).not.toBeNull();
      expect(blockEquation?.textContent).toContain('OPT(j) = max(OPT(j-1), vⱼ + OPT(p(j)))');
      expect(blockEquation?.textContent).not.toContain('\\text');
    });
  });

  describe('Zero raw LaTeX leaks across all 37 exercises (ES & EN)', () => {
    it('handles nested fractions, advanced LaTeX operators, and complex sub/superscripts', () => {
      expect(formatMathText('\\frac{\\delta}{\\sqrt{2}} < \\delta')).toBe('(δ / √(2)) < δ');
      expect(formatMathText('\\frac{W - W_{\\text{acumulado}}}{w_k}')).toBe('(W - W_acumulado / wₖ)');
      expect(formatMathText('\\Pr[X = 1] \\pm \\varepsilon \\ll \\nabla f')).toContain('Pr[X = 1]');
      expect(formatMathText('\\Pr[X = 1] \\pm \\varepsilon \\ll \\nabla f')).toContain('±');
      expect(formatMathText('\\Pr[X = 1] \\pm \\varepsilon \\ll \\nabla f')).toContain('ε');
      expect(formatMathText('\\Pr[X = 1] \\pm \\varepsilon \\ll \\nabla f')).toContain('≪');
      expect(formatMathText('\\Pr[X = 1] \\pm \\varepsilon \\ll \\nabla f')).toContain('∇');
      expect(formatMathText('n^{\\log_2 3} \\approx n^{1.585}')).toBe('n^(log₂ 3) ≈ n^(1.585)');
      expect(formatMathText('\\min_{\\{c \\in C : c \\le v\\}}')).not.toContain('_{');
      expect(formatMathText('\\underbrace{2n}_{\\text{lineal}}')).toBe('2n [lineal]');
      expect(formatMathText('x^* \\in C^*')).toBe('x* ∈ C*');
    });

    it('renders single-asterisk markdown italics cleanly as <em> elements', async () => {
      const root = createRoot(container);
      await act(async () => {
        root.render(<TheoryMarkdown content={'*Demostración*: $x^* \\in S$ cumple la cota.'} />);
      });
      const em = container.querySelector('em.theory-em');
      expect(em?.textContent).toBe('Demostración');
      expect(container.textContent).toContain('x* ∈ S');
      expect(container.textContent).not.toContain('*Demostración*');
    });

    it('renders every math block across all 37 exercises with zero leaked LaTeX commands or sub/sup braces', () => {
      const exercises = registry.getExercises();
      expect(exercises.length).toBe(37);

      const failures: string[] = [];

      const checkMarkdown = (sourceLabel: string, md: string) => {
        const matches = md.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g) || [];
        for (const token of matches) {
          const inner = token.startsWith('$$') ? token.slice(2, -2).trim() : token.slice(1, -1).trim();
          const out = formatMathText(inner);
          // Allow set-difference backslash " \ " from \setminus, reject any LaTeX command or raw ^{ / _{
          const withoutSetMinus = out.replace(/ \\ /g, ' ');
          if (/\\(?:[a-zA-Z]+|%|_{1})/.test(withoutSetMinus) || /[_^]\{/.test(out)) {
            failures.push(`${sourceLabel}: ${inner.replace(/\n/g, ' ')} => ${out.replace(/\n/g, ' ')}`);
          }
        }
      };

      const exerciseDirs = fs.readdirSync(path.resolve('exercises')).sort();
      expect(exerciseDirs.length).toBe(37);

      for (const dir of exerciseDirs) {
        const theoryPath = path.resolve('exercises', dir, 'theory.md');
        const esMd = fs.readFileSync(theoryPath, 'utf-8');
        checkMarkdown(`${dir} (es)`, esMd);
        const enMd = ENGLISH_THEORY_OVERRIDES[dir] || translateSpanishTheoryToEnglish(esMd);
        checkMarkdown(`${dir} (en)`, enMd);
      }

      for (const [id, enOverride] of Object.entries(ENGLISH_THEORY_OVERRIDES)) {
        checkMarkdown(`override:${id} (en)`, enOverride);
      }

      for (const ex of exercises) {
        const insight = getExerciseInsight(ex.id, ex.categoryId);
        for (const field of ['formalInput', 'formalOutput'] as const) {
          for (const lang of ['es', 'en'] as const) {
            const raw = insight[field][lang];
            const out = formatMathFormula(raw);
            if (/\\(?:[a-zA-Z]+|%|_{1})/.test(out) || /[_^]\{/.test(out)) {
              failures.push(`insight:${ex.id}:${field}:${lang}: ${raw} => ${out}`);
            }
          }
        }
      }

      expect(failures, `Leaked LaTeX expressions:\n${failures.join('\n')}`).toEqual([]);
    });
  });
});
