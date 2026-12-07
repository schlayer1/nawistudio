// Sicherer mathematischer Parser (ohne eval) für Funktionsgraphen, Wertetabellen & Transformationen

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
};

function normalizeExpression(raw: string): string {
  return raw
    .trim()
    .replace(/−|–/g, '-')
    .replace(/×|·/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/^y\s*=\s*/i, '')
    .replace(/^f\s*\(\s*x\s*\)\s*=\s*/i, '')
    .replace(/^g\s*\(\s*x\s*\)\s*=\s*/i, '');
}

function tokenize(expr: string): Token[] {
  const s = normalizeExpression(expr);
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/\d|\./.test(ch)) {
      let numStr = '';
      while (i < s.length && /[\d.]/.test(s[i])) {
        numStr += s[i++];
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error(`Ungültige Zahl: ${numStr}`);
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        ident += s[i++];
      }
      tokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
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
    throw new Error(`Unbekanntes Zeichen: ${ch}`);
  }

  // Implizite Multiplikation einfügen: 2x, 2(x+1), x(x+1), (x+1)(x-1), 2sin(x)
  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && !(prev.value in FUNCTIONS));
      const curStartsValue =
        cur.type === 'num' || cur.type === 'ident' || cur.type === 'lparen';
      if (prevIsValue && curStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

export function compileMathExpression(rawExpr: string): (x: number) => number {
  const tokens = tokenize(rawExpr);
  if (tokens.length === 0) {
    return () => NaN;
  }

  return (xVal: number) => {
    let pos = 0;

    function peek(): Token | undefined {
      return tokens[pos];
    }

    function consume(): Token {
      return tokens[pos++];
    }

    function parseExpr(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as any).value in { '+': 1, '-': 1 }) {
        const op = (consume() as any).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parsePower();
      while (peek()?.type === 'op' && (peek() as any).value in { '*': 1, '/': 1 }) {
        const op = (consume() as any).value;
        const right = parsePower();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parsePower(): number {
      const base = parseUnary();
      if (peek()?.type === 'op' && (peek() as any).value === '^') {
        consume();
        const exp = parsePower();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op' && (peek() as any).value === '-') {
        consume();
        return -parseUnary();
      }
      if (peek()?.type === 'op' && (peek() as any).value === '+') {
        consume();
        return parseUnary();
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('Unerwartetes Ausdrucksende');

      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      if (tok.type === 'lparen') {
        consume();
        const inner = parseExpr();
        if (peek()?.type === 'rparen') consume();
        return inner;
      }
      if (tok.type === 'ident') {
        consume();
        if (tok.value === 'x' || tok.value === 't') return xVal;
        if (tok.value in CONSTANTS) return CONSTANTS[tok.value];
        if (tok.value in FUNCTIONS) {
          let arg: number;
          if (peek()?.type === 'lparen') {
            consume();
            arg = parseExpr();
            if (peek()?.type === 'rparen') consume();
          } else {
            arg = parseUnary();
          }
          return FUNCTIONS[tok.value](arg);
        }
        throw new Error(`Unbekannter Bezeichner: ${tok.value}`);
      }
      throw new Error('Ungültiger Ausdruck');
    }

    try {
      const res = parseExpr();
      return Number.isFinite(res) ? res : NaN;
    } catch {
      return NaN;
    }
  };
}

export function formatGermanNumber(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '—';
  const rounded = Math.abs(val) < 1e-9 ? 0 : Number(val.toFixed(decimals));
  return String(rounded).replace('.', ',');
}

export function parseNumberList(raw: string): number[] {
  return raw
    .split(/[;\s]+|,(?!\d)/)
    .map((s) => s.trim().replace(',', '.'))
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}
