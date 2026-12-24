export type AngleUnit = 'DEG' | 'RAD';
export type PercentMode = 'value' | 'ratio';

export interface EvalResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
}

export interface ExpressionToken {
  text: string;
  kind: 'number' | 'operator' | 'paren' | 'func';
}

const OPERATORS = new Set(['+', '−', '×', '÷', '^']);
const OPERATOR_CHARS = new Set(['+', '−', '-', '×', '*', '÷', '/', '^']);

export function isOperatorChar(ch: string): boolean {
  return OPERATOR_CHARS.has(ch);
}

export function normalizeInputChar(ch: string): string {
  if (ch === '-') return '−';
  if (ch === '*') return '×';
  if (ch === '/') return '÷';
  if (ch === '.') return ',';
  return ch;
}

/**
 * Splits an expression string into styled segments so operators render in royal blue
 * and numbers/parentheses render in high-contrast ink.
 */
export function tokenizeForDisplay(
  expr: string,
  useThousandSeparator: boolean
): ExpressionToken[] {
  if (!expr) return [];
  const tokens: ExpressionToken[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    // Named functions: sin(, cos(, tan(, log(, ln(
    const rest = expr.slice(i);
    const fnMatch = rest.match(/^(sin|cos|tan|log|ln)\(/);
    if (fnMatch) {
      tokens.push({ text: fnMatch[1], kind: 'func' });
      tokens.push({ text: '(', kind: 'paren' });
      i += fnMatch[0].length;
      continue;
    }

    if (ch === '√') {
      tokens.push({ text: '√', kind: 'operator' });
      i += 1;
      continue;
    }

    if (ch === 'π' || ch === 'e') {
      tokens.push({ text: ch, kind: 'number' });
      i += 1;
      continue;
    }

    if (OPERATORS.has(ch)) {
      tokens.push({ text: ch, kind: 'operator' });
      i += 1;
      continue;
    }

    if (ch === '%' || ch === '!') {
      tokens.push({ text: ch, kind: 'operator' });
      i += 1;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ text: ch, kind: 'paren' });
      i += 1;
      continue;
    }

    // Number literal (digits and comma)
    if ((ch >= '0' && ch <= '9') || ch === ',') {
      let numStr = '';
      while (i < expr.length && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === ',')) {
        numStr += expr[i];
        i += 1;
      }
      tokens.push({
        text: useThousandSeparator ? formatRawNumberSegment(numStr) : numStr,
        kind: 'number',
      });
      continue;
    }

    tokens.push({ text: ch, kind: 'number' });
    i += 1;
  }

  return tokens;
}

function formatRawNumberSegment(raw: string): string {
  const parts = raw.split(',');
  const intPart = parts[0];
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (parts.length > 1) {
    return `${formattedInt},${parts.slice(1).join('')}`;
  }
  return formattedInt;
}

export function formatNumber(value: number, useThousandSeparator = true): string {
  if (!Number.isFinite(value)) {
    return 'Kesalahan';
  }
  if (Object.is(value, -0)) {
    return '0';
  }

  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
    const exp = value.toExponential(6).replace('.', ',');
    return exp.replace(/,?0+e/, 'e');
  }

  // Clean IEEE-754 floating point noise
  const cleaned = Number(value.toPrecision(12));
  const rawStr = cleaned.toString();
  const [intRaw, decRaw] = rawStr.split('.');

  const intFormatted = useThousandSeparator
    ? intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    : intRaw;

  if (decRaw !== undefined) {
    return `${intFormatted},${decRaw}`;
  }
  return intFormatted;
}

export function determineSmartParenthesis(expr: string): '(' | ')' {
  let openCount = 0;
  for (const ch of expr) {
    if (ch === '(') openCount++;
    else if (ch === ')') openCount--;
  }
  const last = expr.slice(-1);
  if (
    openCount > 0 &&
    last !== '' &&
    last !== '(' &&
    !OPERATORS.has(last)
  ) {
    return ')';
  }
  return '(';
}

export function hasPendingOperator(expr: string): boolean {
  if (!expr) return false;
  const last = expr.slice(-1);
  return OPERATORS.has(last) || last === '(' || last === '√';
}

/**
 * Checks whether an expression contains at least one operation or function
 * so live preview can decide whether to show a live result.
 */
export function isEvaluatableForPreview(expr: string): boolean {
  if (!expr) return false;
  return /[+−×÷^%!(πe√]|sin|cos|tan|log|ln/.test(expr);
}

// --- Recursive Descent Math Parser ---

type LexToken =
  | { type: 'num'; value: number }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'func'; value: string }
  | { type: 'percent' }
  | { type: 'fact' };

function lex(expr: string): LexToken[] | null {
  const tokens: LexToken[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }

    const rest = expr.slice(i);
    const fnMatch = rest.match(/^(sin|cos|tan|log|ln)/);
    if (fnMatch) {
      tokens.push({ type: 'func', value: fnMatch[1] });
      i += fnMatch[1].length;
      continue;
    }

    if (ch === '√') {
      tokens.push({ type: 'func', value: 'sqrt' });
      i++;
      continue;
    }

    if (ch === 'π') {
      tokens.push({ type: 'num', value: Math.PI });
      i++;
      continue;
    }

    if (ch === 'e') {
      tokens.push({ type: 'num', value: Math.E });
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || ch === ',') {
      let numStr = '';
      let commaCount = 0;
      while (
        i < expr.length &&
        ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === ',')
      ) {
        if (expr[i] === ',') {
          commaCount++;
          if (commaCount > 1) return null;
          numStr += '.';
        } else {
          numStr += expr[i];
        }
        i++;
      }
      if (numStr === '.') numStr = '0.';
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) return null;
      tokens.push({ type: 'num', value: parsed });
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if (ch === '%') {
      tokens.push({ type: 'percent' });
      i++;
      continue;
    }

    if (ch === '!') {
      tokens.push({ type: 'fact' });
      i++;
      continue;
    }

    if (OPERATORS.has(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    return null;
  }

  // Insert implicit multiplication tokens where needed:
  // e.g. 2(3), )(, 2π, )2, 2sin(30), 5%2
  const expanded: LexToken[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        prev.type === 'percent' ||
        prev.type === 'fact';
      const currStartsValue =
        curr.type === 'num' || curr.type === 'lparen' || curr.type === 'func';
      if (prevEndsValue && currStartsValue) {
        expanded.push({ type: 'op', value: '×' });
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function evaluateExpression(
  rawExpr: string,
  options: {
    angleUnit?: AngleUnit;
    useThousandSeparator?: boolean;
    forLivePreview?: boolean;
    percentMode?: PercentMode;
  } = {}
): EvalResult {
  const {
    angleUnit = 'DEG',
    useThousandSeparator = true,
    forLivePreview = false,
    percentMode = 'value',
  } = options;

  let expr = rawExpr.trim();
  if (!expr) {
    return { ok: false };
  }

  if (forLivePreview) {
    // Strip trailing incomplete operators or open parens for smooth live preview
    while (expr.length > 0 && (OPERATORS.has(expr.slice(-1)) || expr.slice(-1) === '(' || expr.slice(-1) === '√')) {
      expr = expr.slice(0, -1);
    }
    // Strip trailing unfinished function name like "si" or "sin("
    expr = expr.replace(/(sin|cos|tan|log|ln)\(?$/, '');
    if (!expr) return { ok: false };

    // Auto-close open parentheses for live preview
    let balance = 0;
    for (const ch of expr) {
      if (ch === '(') balance++;
      else if (ch === ')') balance--;
    }
    if (balance > 0) {
      expr += ')'.repeat(balance);
    }
  } else {
    // On final evaluation, also auto-close unclosed parentheses if valid content exists
    let balance = 0;
    for (const ch of expr) {
      if (ch === '(') balance++;
      else if (ch === ')') balance--;
    }
    if (balance > 0) {
      expr += ')'.repeat(balance);
    }
  }

  const tokens = lex(expr);
  if (!tokens || tokens.length === 0) {
    return { ok: false, error: 'Ekspresi tidak valid' };
  }

  let pos = 0;
  let divisionByZero = false;
  let domainError = false;

  const peek = (): LexToken | undefined => tokens[pos];
  const consume = (): LexToken => tokens[pos++];

  interface TermResult {
    value: number;
    isPercent?: boolean;
  }

  function parseAddSub(): number {
    let left = parseMulDiv().value;

    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '−')) {
        consume();
        const rightTerm = parseMulDiv();
        const rightVal =
          percentMode === 'ratio' && rightTerm.isPercent
            ? left * rightTerm.value
            : rightTerm.value;
        left = t.value === '+' ? left + rightVal : left - rightVal;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): TermResult {
    let leftTerm = parsePower();
    let left = leftTerm.value;
    let isPercent = leftTerm.isPercent;

    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '×' || t.value === '÷')) {
        consume();
        const right = parsePower().value;
        if (t.value === '×') {
          left = left * right;
        } else {
          if (right === 0) {
            divisionByZero = true;
            return { value: NaN };
          }
          left = left / right;
        }
        isPercent = false;
      } else {
        break;
      }
    }
    return { value: left, isPercent };
  }

  function parsePower(): TermResult {
    const base = parseUnary();
    const t = peek();
    if (t?.type === 'op' && t.value === '^') {
      consume();
      const exponent = parsePower().value;
      return { value: Math.pow(base.value, exponent), isPercent: false };
    }
    return base;
  }

  function parseUnary(): TermResult {
    const t = peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '−')) {
      consume();
      const inner = parseUnary();
      return {
        value: t.value === '−' ? -inner.value : inner.value,
        isPercent: inner.isPercent,
      };
    }
    return parsePostfix();
  }

  function parsePostfix(): TermResult {
    let val = parsePrimary();
    let isPercent = false;

    while (true) {
      const t = peek();
      if (t?.type === 'percent') {
        consume();
        val = val / 100;
        isPercent = true;
      } else if (t?.type === 'fact') {
        consume();
        val = factorial(val);
        if (Number.isNaN(val)) domainError = true;
        isPercent = false;
      } else {
        break;
      }
    }
    return { value: val, isPercent };
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) {
      domainError = true;
      return NaN;
    }

    if (t.type === 'num') {
      consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      consume();
      const val = parseAddSub();
      if (peek()?.type === 'rparen') {
        consume();
      } else {
        domainError = true;
      }
      return val;
    }

    if (t.type === 'func') {
      consume();
      let arg: number;
      if (peek()?.type === 'lparen') {
        consume();
        arg = parseAddSub();
        if (peek()?.type === 'rparen') {
          consume();
        } else {
          domainError = true;
        }
      } else {
        arg = parseUnary().value;
      }

      const toRad = (deg: number) => (deg * Math.PI) / 180;
      switch (t.value) {
        case 'sqrt':
          if (arg < 0) {
            domainError = true;
            return NaN;
          }
          return Math.sqrt(arg);
        case 'sin':
          return Math.sin(angleUnit === 'DEG' ? toRad(arg) : arg);
        case 'cos':
          return Math.cos(angleUnit === 'DEG' ? toRad(arg) : arg);
        case 'tan': {
          const rad = angleUnit === 'DEG' ? toRad(arg) : arg;
          if (Math.abs(Math.cos(rad)) < 1e-12) {
            domainError = true;
            return NaN;
          }
          return Math.tan(rad);
        }
        case 'log':
          if (arg <= 0) {
            domainError = true;
            return NaN;
          }
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) {
            domainError = true;
            return NaN;
          }
          return Math.log(arg);
        default:
          domainError = true;
          return NaN;
      }
    }

    domainError = true;
    return NaN;
  }

  const result = parseAddSub();

  if (divisionByZero) {
    return { ok: false, error: 'Tidak dapat dibagi 0' };
  }
  if (domainError || pos !== tokens.length || !Number.isFinite(result)) {
    return { ok: false, error: 'Ekspresi tidak valid' };
  }

  // Normalize tiny trig values like sin(180°) -> 0
  const normalized = Math.abs(result) < 1e-13 ? 0 : result;

  return {
    ok: true,
    value: normalized,
    formatted: formatNumber(normalized, useThousandSeparator),
  };
}
