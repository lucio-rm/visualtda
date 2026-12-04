/**
 * High-performance, zero-dependency Python syntax highlighter for Visual TDA.
 * O(n) single-pass lexer formatting tokens with VS Code Dark+ / Light+ compatible classes.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isNextNonSpaceParen(code: string, fromIndex: number): boolean {
  let i = fromIndex;
  while (i < code.length) {
    const ch = code.charCodeAt(i);
    // space (32), tab (9), LF (10), CR (13), VT (11), FF (12)
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 11 || ch === 12) {
      i++;
    } else {
      return ch === 40; // '('
    }
  }
  return false;
}

function isOnlyWhitespace(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    if (ch !== 32 && ch !== 9 && ch !== 10 && ch !== 13 && ch !== 11 && ch !== 12) {
      return false;
    }
  }
  return text.length > 0;
}

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'is', 'pass', 'break', 'continue', 'yield', 'import', 'from', 'as', 'try', 'except',
  'finally', 'raise', 'with', 'lambda', 'class', 'global', 'nonlocal', 'del', 'assert'
]);

const BUILTINS = new Set([
  'range', 'len', 'min', 'max', 'sum', 'abs', 'enumerate', 'zip', 'print',
  'list', 'dict', 'set', 'tuple', 'int', 'float', 'str', 'bool', 'sorted',
  'reversed', 'map', 'filter', 'any', 'all', 'open', 'round', 'isinstance'
]);

const CONSTANTS = new Set(['True', 'False', 'None']);

/**
 * Tokenizes and highlights Python source code to sanitized HTML in O(n) time.
 */
export function highlightPythonCode(code: string): string {
  if (!code) return '';

  const tokenRegex = /(f?"""[\s\S]*?"""|f?'''[\s\S]*?'''|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*')|(#[^\n]*)|(\b[a-zA-Z_]\w*\b)|(\b0[xX][0-9a-fA-F]+\b|\b0[bB][01]+\b|\b\d+(?:\.\d+)?\b)|(==|!=|<=|>=|->|\+=|-=|\*=|\/=|\/\/=|%=|\*\*=|(?:\/\/)|(?:\*\*)|[+\-*/%<>=&|^~])|([()[\]{}])|([:,;.])|([^\s\w#"'()[\]{}:,;.]+)/g;

  let lastIndex = 0;
  let html = '';
  let match: RegExpExecArray | null;
  let afterDefKeyword = false;

  while ((match = tokenRegex.exec(code)) !== null) {
    const textBetween = code.substring(lastIndex, match.index);
    if (textBetween) {
      html += escapeHtml(textBetween);
      if (!isOnlyWhitespace(textBetween)) {
        afterDefKeyword = false;
      }
    } else if (match.index > 0) {
      afterDefKeyword = false;
    }
    lastIndex = tokenRegex.lastIndex;

    const [
      fullMatch,
      strMatch,
      commentMatch,
      wordMatch,
      numMatch,
      opMatch,
      bracketMatch,
      punctMatch
    ] = match;

    if (strMatch) {
      html += `<span class="tok-str">${escapeHtml(strMatch)}</span>`;
      afterDefKeyword = false;
    } else if (commentMatch) {
      html += `<span class="tok-comment">${escapeHtml(commentMatch)}</span>`;
      afterDefKeyword = false;
    } else if (wordMatch) {
      if (KEYWORDS.has(wordMatch)) {
        html += `<span class="tok-kw">${escapeHtml(wordMatch)}</span>`;
        afterDefKeyword = wordMatch === 'def';
      } else if (CONSTANTS.has(wordMatch)) {
        html += `<span class="tok-const">${escapeHtml(wordMatch)}</span>`;
        afterDefKeyword = false;
      } else if (BUILTINS.has(wordMatch)) {
        html += `<span class="tok-builtin">${escapeHtml(wordMatch)}</span>`;
        afterDefKeyword = false;
      } else if (wordMatch === 'self') {
        html += `<span class="tok-self">${escapeHtml(wordMatch)}</span>`;
        afterDefKeyword = false;
      } else {
        if (afterDefKeyword) {
          html += `<span class="tok-fn-decl">${escapeHtml(wordMatch)}</span>`;
        } else if (isNextNonSpaceParen(code, lastIndex)) {
          html += `<span class="tok-fn-call">${escapeHtml(wordMatch)}</span>`;
        } else {
          html += `<span class="tok-var">${escapeHtml(wordMatch)}</span>`;
        }
        afterDefKeyword = false;
      }
    } else if (numMatch) {
      html += `<span class="tok-num">${escapeHtml(numMatch)}</span>`;
      afterDefKeyword = false;
    } else if (opMatch) {
      html += `<span class="tok-op">${escapeHtml(opMatch)}</span>`;
      afterDefKeyword = false;
    } else if (bracketMatch) {
      html += `<span class="tok-bracket">${escapeHtml(bracketMatch)}</span>`;
      afterDefKeyword = false;
    } else if (punctMatch) {
      html += `<span class="tok-punct">${escapeHtml(punctMatch)}</span>`;
      afterDefKeyword = false;
    } else {
      html += escapeHtml(fullMatch);
      afterDefKeyword = false;
    }
  }

  if (lastIndex < code.length) {
    html += escapeHtml(code.substring(lastIndex));
  }

  if (code.endsWith('\n')) {
    html += '\n';
  }

  return html;
}

const PSEUDO_KEYWORDS = new Set([
  'algorithm', 'procedure', 'function', 'return', 'if', 'then', 'else', 'elif',
  'endif', 'for', 'each', 'to', 'downto', 'do', 'endfor', 'while', 'endwhile', 'repeat',
  'until', 'let', 'input', 'output', 'invariant', 'and', 'or', 'not', 'true',
  'false', 'nil', 'null', 'in', 'is',
  // Spanish academic pseudocode keywords:
  'algoritmo', 'procedimiento', 'funcion', 'función', 'retornar', 'devolver',
  'si', 'entonces', 'sino', 'finsi', 'fin_si', 'para', 'cada', 'hasta', 'hacer',
  'finpara', 'fin_para', 'mientras', 'finmientras', 'fin_mientras', 'repetir',
  'entrada', 'salida', 'invariante', 'sea', 'verdadero', 'falso', 'nulo', 'en'
]);

/**
 * Tokenizes and highlights formal academic pseudocode to sanitized HTML in O(n) time.
 */
export function highlightPseudocode(code: string): string {
  if (!code) return '';

  const tokenRegex = /(#[^\n]*|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b[a-zA-Z_áéíóúÁÉÍÓÚñÑ]\w*\b)|(\b\d+(?:\.\d+)?\b)|(==|!=|<=|>=|<-|:=|->|\+=|-=|\*=|\/=|←|≤|≥|≠|∈|∉|[+\-*/%<>=&|^~])|([()[\]{}])|([:,;.])|([^\s\w#"'()[\]{}:,;./←≤≥≠∈∉]+)/g;

  let lastIndex = 0;
  let html = '';
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(code)) !== null) {
    const textBetween = code.substring(lastIndex, match.index);
    if (textBetween) {
      html += escapeHtml(textBetween);
    }
    lastIndex = tokenRegex.lastIndex;

    const [
      fullMatch,
      commentMatch,
      strMatch,
      wordMatch,
      numMatch,
      opMatch,
      bracketMatch,
      punctMatch
    ] = match;

    if (commentMatch) {
      html += `<span class="tok-comment">${escapeHtml(commentMatch)}</span>`;
    } else if (strMatch) {
      html += `<span class="tok-str">${escapeHtml(strMatch)}</span>`;
    } else if (wordMatch) {
      const lower = wordMatch.toLowerCase();
      if (PSEUDO_KEYWORDS.has(lower)) {
        html += `<span class="tok-kw">${escapeHtml(wordMatch)}</span>`;
      } else if (isNextNonSpaceParen(code, lastIndex)) {
        html += `<span class="tok-fn-call">${escapeHtml(wordMatch)}</span>`;
      } else {
        html += `<span class="tok-var">${escapeHtml(wordMatch)}</span>`;
      }
    } else if (numMatch) {
      html += `<span class="tok-num">${escapeHtml(numMatch)}</span>`;
    } else if (opMatch) {
      html += `<span class="tok-op">${escapeHtml(opMatch)}</span>`;
    } else if (bracketMatch) {
      html += `<span class="tok-bracket">${escapeHtml(bracketMatch)}</span>`;
    } else if (punctMatch) {
      html += `<span class="tok-punct">${escapeHtml(punctMatch)}</span>`;
    } else {
      html += escapeHtml(fullMatch);
    }
  }

  if (lastIndex < code.length) {
    html += escapeHtml(code.substring(lastIndex));
  }

  if (code.endsWith('\n')) {
    html += '\n';
  }

  return html;
}
