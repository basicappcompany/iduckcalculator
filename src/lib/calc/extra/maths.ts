import { n, s, type CalcDef } from '../types';
import { build, list, num, sel, sig, txt, type Out, type Spec } from './make';

/** Maths calculators in the style of a worksheet: type the numbers, see the answer and the working. All maths is plain IEEE arithmetic in the browser. */
const spec = (x: Spec): CalcDef => build(x);
const tidy = (x: number) => Math.round(x * 1e12) / 1e12;
const gcd2 = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd2(b, a % b));
const lcm2 = (a: number, b: number) => Math.abs(a * b) / gcd2(a, b);
const rad = (x: number, unit: string) => (unit === 'deg' ? (x * Math.PI) / 180 : x);
const ANGLE = () => sel('unit', 'Angle unit', 'deg', [['deg', 'Degrees'], ['rad', 'Radians']]);
const group = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 10 }).replace('-', '−');

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs: number[]) => {
  const a = [...xs].sort((p, q) => p - q);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2;
};
const modes = (xs: number[]) => {
  const c = new Map<number, number>();
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
  const top = Math.max(...c.values());
  return top === 1 ? [] : [...c].filter(([, k]) => k === top).map(([x]) => x).sort((p, q) => p - q);
};
const sumSq = (xs: number[]) => {
  const m = mean(xs);
  return xs.reduce((a, b) => a + (b - m) ** 2, 0);
};
const DATA = '2, 4, 4, 4, 5, 5, 7, 9';
const dataIn = (label = 'Numbers') => txt('x', `${label} (separated by commas or spaces)`, DATA, 'You can drop a text or CSV file onto the box.');
const fmtList = (xs: number[]) => xs.map((x) => sig(x)).join(', ');
const intIn = (v: Record<string, string | number>, id: string) => (Number.isInteger(n(v, id)) ? null : 'Enter a whole number.');

const TRIG = (name: string, slug: string, fn: (r: number) => number, check: number, what: string, formula: string, kw: string): CalcDef =>
  spec({
    slug,
    name,
    group: 'maths',
    emoji: '📐',
    summary: `Find the ${name.replace(' calculator', '').toLowerCase()} of an angle in degrees or radians.`,
    topic: `the ${name.replace(' calculator', '').toLowerCase()} of an angle`,
    what,
    keywords: kw,
    fields: [num('a', 'Angle', slug.startsWith('sin') ? 30 : slug.startsWith('cos') ? 60 : 45, { step: 1 }), ANGLE()],
    solve: (v) => {
      const r = rad(n(v, 'a'), s(v, 'unit'));
      if (slug.startsWith('tan') && Math.abs(Math.cos(r)) < 1e-12) return 'The tangent is undefined at this angle (90°, 270° and so on).';
      return [{ label: `${name.replace(' calculator', '')} result`, value: tidy(fn(r)) }, { label: 'Angle in radians', value: r }, { label: 'Angle in degrees', value: (r * 180) / Math.PI }];
    },
    formula: [formula],
    examples: [{ a: 0 }, { a: 90 }, { a: Math.PI / 2, unit: 'rad' }, { a: 180 }].filter((e) => !(slug.startsWith('tan') && (e.a === 90 || e.unit === 'rad'))),
    faqs: [
      { q: `How do I find the ${name.replace(' calculator', '').toLowerCase()} of an angle?`, a: 'Enter the angle and choose degrees or radians. The calculator converts to radians and applies the function.' },
      { q: 'Should I use degrees or radians?', a: 'Use the unit your problem is written in. School geometry is usually degrees; calculus and programming use radians. 180° = π radians.' },
    ],
    related: ['trigonometry-calculator', 'pythagorean-theorem-calculator', 'scientific-calculator'],
    ref: { question: `What is the ${name.replace(' calculator', '').toLowerCase()} of common angles?`, note: 'Angles in degrees, results rounded to 12 decimal places.', field: 'a', values: [0, 30, 45, 60, 90].filter((a) => !(slug.startsWith('tan') && a === 90)), show: [0] },
    checks: [{ first: check }],
  });

const INV = (name: string, slug: string, fn: (x: number) => number, check: number, input: number, what: string, formula: string, kw: string, lo: number, hi: number): CalcDef =>
  spec({
    slug,
    name,
    group: 'maths',
    emoji: '📐',
    summary: `Find the angle, in degrees and radians, whose ${name.replace(/^Arc/, '').replace(' calculator', '').toLowerCase().replace(/^(sin|cos|tan)$/, (m) => ({ sin: 'sine', cos: 'cosine', tan: 'tangent' })[m]!)} is a given value.`,
    topic: `${name.replace(' calculator', '').toLowerCase()}`,
    what,
    keywords: kw,
    fields: [num('x', 'Value', input, { step: 0.1, ...(lo > -Infinity ? { min: lo } : {}), ...(hi < Infinity ? { max: hi } : {}) })],
    solve: (v) => (n(v, 'x') < lo || n(v, 'x') > hi ? `The value must be between ${lo} and ${hi}.` : [{ label: 'Angle (degrees)', value: tidy((fn(n(v, 'x')) * 180) / Math.PI) }, { label: 'Angle (radians)', value: fn(n(v, 'x')) }]),
    formula: [formula],
    examples: lo === -Infinity ? [{ x: 0 }, { x: 1 }, { x: -1 }, { x: 10 }] : [{ x: 0 }, { x: 1 }, { x: -1 }, { x: 0.5 }],
    faqs: [
      { q: `What does ${name.replace(' calculator', '').toLowerCase()} mean?`, a: 'It is the inverse function: it takes the ratio and gives back the angle that produces it.' },
      { q: 'Why does the answer have a limited range?', a: 'Several angles share the same ratio, so the inverse returns one standard value: −90° to 90° for arcsin and arctan, 0° to 180° for arccos.' },
    ],
    related: ['trigonometry-calculator', 'pythagorean-theorem-calculator', 'scientific-calculator'],
    ref: { question: `What is the ${name.replace(' calculator', '').toLowerCase()} of common values?`, note: 'Angles in degrees.', field: 'x', values: lo === -Infinity ? [-1, 0, 0.5, 1, 2, 10] : [-1, -0.5, 0, 0.5, 1], show: [0] },
    checks: [{ first: check }],
  });

export const MATHS_EXTRA: CalcDef[] = [
  // ---------------------------------------------------------------- arithmetic
  spec({
    slug: 'addition-calculator',
    name: 'Addition calculator',
    group: 'maths',
    emoji: '➕',
    summary: 'Add a list of numbers and see the sum, count and mean.',
    topic: 'a sum',
    what: 'Addition finds the total of a list of numbers, including decimals and negatives, and the mean is the total divided by how many there are.',
    keywords: 'add numbers sum total plus adding calculator list',
    fields: [txt('x', 'Numbers to add (separated by commas or spaces)', '12, 7.5, 30, 0.5', 'You can drop a text or CSV file onto the box.')],
    solve: (v) => {
      const xs = list(s(v, 'x'));
      return typeof xs === 'string' ? xs : [{ label: 'Sum', value: tidy(xs.reduce((a, b) => a + b, 0)) }, { label: 'Count', value: xs.length }, { label: 'Mean', value: tidy(mean(xs)) }];
    },
    formula: ['Sum = a + b + c + …'],
    steps: (v, o) => [`Numbers: ${fmtList(list(s(v, 'x')) as number[])}.`, `Sum = ${(list(s(v, 'x')) as number[]).map((x) => sig(x)).join(' + ')} = ${sig(o[0]!.value)}`, `Mean = ${sig(o[0]!.value)} ÷ ${o[1]!.value} = ${sig(o[2]!.value)}`],
    examples: [{ x: '1, 2, 3, 4, 5' }, { x: '0.1, 0.2' }, { x: '-5, 12, -3.5' }, { x: '100 250 75' }],
    faqs: [
      { q: 'How do I add several numbers at once?', a: 'Type them separated by commas or spaces. 12, 7.5, 30 and 0.5 add up to 50.' },
      { q: 'Does it add decimals and negatives?', a: 'Yes. 0.1 + 0.2 shows as 0.3, and −5 + 12 − 3.5 is 3.5.' },
    ],
    related: ['subtraction-calculator', 'multiplication-calculator', 'average-calculator'],
    ref: { question: 'What are some quick sums?', note: 'Worked by this calculator.', columns: ['Numbers', 'Sum'], rows: () => ['1, 2, 3, 4, 5', '10, 20, 30', '0.5, 0.25, 0.25', '99, 1', '7, 14, 21, 28'].map((t) => [t, sig((list(t) as number[]).reduce((a, b) => a + b, 0))]) },
    checks: [{ first: 50 }, { values: { x: '0.1, 0.2' }, first: 0.3 }],
  }),
  spec({
    slug: 'subtraction-calculator',
    name: 'Subtraction calculator',
    group: 'maths',
    emoji: '➖',
    summary: 'Subtract numbers from the first one, with the working shown.',
    topic: 'a difference',
    what: 'Subtraction takes each later number away from the first one, so a − b − c is the first number minus the sum of the others.',
    keywords: 'subtract minus difference take away subtraction calculator',
    fields: [txt('x', 'Numbers (the first minus the rest)', '100, 25, 10.5')],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      return typeof xs === 'string' ? xs : [{ label: 'Difference', value: tidy(xs.slice(1).reduce((a, b) => a - b, xs[0]!)) }];
    },
    formula: ['Difference = a − b − c − …'],
    examples: [{ x: '10, 4' }, { x: '5, 8' }, { x: '1000, 250, 250, 100' }],
    faqs: [
      { q: 'How do I subtract more than two numbers?', a: 'Enter them in order. The first is the starting amount and each later number is taken away: 100 − 25 − 10.5 = 64.5.' },
      { q: 'What if the answer is negative?', a: 'It is shown with a minus sign. 5 − 8 is −3.' },
    ],
    related: ['addition-calculator', 'percentage-change-calculator', 'basic-calculator'],
    ref: { question: 'What are some quick differences?', note: 'The first number minus the second.', columns: ['Numbers', 'Difference'], rows: () => ['100, 1', '50, 25', '10, 12.5', '1000, 999', '0, 7'].map((t) => { const [a, b] = list(t) as number[]; return [t, sig(tidy(a! - b!))]; }) },
    checks: [{ first: 64.5 }],
  }),
  spec({
    slug: 'multiplication-calculator',
    name: 'Multiplication calculator',
    group: 'maths',
    emoji: '✖️',
    summary: 'Multiply a list of numbers and see the product.',
    topic: 'a product',
    what: 'Multiplication repeats addition: the product is the result of multiplying every number in the list together.',
    keywords: 'multiply times product multiplication calculator numbers',
    fields: [txt('x', 'Numbers to multiply (separated by commas or spaces)', '2, 3.5, 4')],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      return typeof xs === 'string' ? xs : [{ label: 'Product', value: tidy(xs.reduce((a, b) => a * b, 1)) }, { label: 'Count of numbers', value: xs.length }];
    },
    formula: ['Product = a × b × c × …'],
    examples: [{ x: '12, 12' }, { x: '0.5, 0.5, 0.5' }, { x: '-3, 4, 5' }],
    faqs: [
      { q: 'How do I multiply several numbers?', a: 'List them with commas or spaces. 2 × 3.5 × 4 = 28.' },
      { q: 'What is a negative times a negative?', a: 'A positive. −3 × −4 = 12, and an odd count of negatives makes the product negative.' },
    ],
    related: ['division-calculator', 'addition-calculator', 'exponent-calculator'],
    ref: { question: 'What does the 12 times table give?', note: 'Multiplication table of 12.', columns: ['Sum', 'Product'], rows: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => [`12 × ${k}`, sig(12 * k)]) },
    checks: [{ first: 28 }],
  }),
  spec({
    slug: 'division-calculator',
    name: 'Division calculator',
    group: 'maths',
    emoji: '➗',
    summary: 'Divide two numbers and see the quotient, remainder and decimal.',
    topic: 'a division',
    what: 'Division splits a number into equal parts. It gives a whole quotient and a remainder, or a decimal answer.',
    keywords: 'divide division quotient remainder decimal long division calculator',
    fields: [num('a', 'Dividend (the number being divided)', 100, { step: 1 }), num('b', 'Divisor (divide by)', 7, { step: 1 })],
    solve: (v) => (n(v, 'b') === 0 ? 'You cannot divide by zero.' : [
      { label: 'Decimal answer', value: tidy(n(v, 'a') / n(v, 'b')) },
      { label: 'Whole quotient', value: Math.trunc(n(v, 'a') / n(v, 'b')) },
      { label: 'Remainder', value: tidy(n(v, 'a') - Math.trunc(n(v, 'a') / n(v, 'b')) * n(v, 'b')) },
    ]),
    formula: ['a ÷ b = quotient with a remainder', 'a = b × quotient + remainder'],
    examples: [{ a: 100, b: 7 }, { a: 1, b: 3 }, { a: 144, b: 12 }, { a: 5, b: 8 }],
    faqs: [
      { q: 'How do I divide with a remainder?', a: 'Find how many whole times the divisor fits, then what is left over. 100 ÷ 7 is 14 remainder 2.' },
      { q: 'Why can I not divide by zero?', a: 'No number multiplied by 0 gives a non-zero total, so the division has no answer.' },
    ],
    related: ['remainder-calculator', 'fraction-calculator', 'multiplication-calculator'],
    ref: { question: 'What is 100 divided by each number?', note: 'Decimal answer, quotient and remainder.', field: 'b', values: [2, 3, 4, 6, 7, 8, 9], show: [0, 1, 2] },
    checks: [{ first: 14.2857 }],
  }),
  spec({
    slug: 'remainder-calculator',
    name: 'Remainder calculator',
    group: 'maths',
    emoji: '➗',
    summary: 'Find the remainder (modulo) when one whole number is divided by another.',
    topic: 'a remainder',
    what: 'The remainder is what is left after dividing one whole number by another as many whole times as it fits. It is also written a mod b.',
    keywords: 'remainder modulo mod modulus division leftover calculator',
    fields: [num('a', 'Dividend', 47, { step: 1 }), num('b', 'Divisor', 5, { step: 1 })],
    solve: (v) => intIn(v, 'a') ?? intIn(v, 'b') ?? (n(v, 'b') === 0 ? 'The divisor cannot be zero.' : [{ label: 'Remainder', value: n(v, 'a') - Math.floor(n(v, 'a') / n(v, 'b')) * n(v, 'b') }, { label: 'Whole quotient', value: Math.floor(n(v, 'a') / n(v, 'b')) }]),
    formula: ['a = b × quotient + remainder', 'remainder = a − b × ⌊a ÷ b⌋'],
    examples: [{ a: 17, b: 5 }, { a: 100, b: 7 }, { a: 20, b: 4 }],
    faqs: [
      { q: 'How do I find a remainder?', a: 'Divide, drop the decimals to get the whole quotient, multiply it back and subtract. 47 ÷ 5 is 9 whole times, 5 × 9 = 45, so the remainder is 2.' },
      { q: 'What is modulo used for?', a: 'Checking odd or even (n mod 2), clock arithmetic, and wrapping values in programming.' },
    ],
    related: ['division-calculator', 'gcf-calculator', 'lcm-calculator'],
    ref: { question: 'What is the remainder of 47 divided by each number?', note: '47 mod b, the remainder of 47 ÷ b.', field: 'b', values: [2, 3, 4, 5, 6, 7, 8], show: [0] },
    checks: [{ first: 2 }],
  }),

  // ---------------------------------------------------------------- trigonometry
  TRIG('Sine calculator', 'sine-calculator', Math.sin, 0.5, 'The sine of an angle is the ratio of the opposite side to the hypotenuse in a right triangle, and it runs between −1 and 1.', 'sin θ = opposite ÷ hypotenuse', 'sin sine angle degrees radians trigonometry'),
  TRIG('Cosine calculator', 'cosine-calculator', Math.cos, 0.5, 'The cosine of an angle is the ratio of the adjacent side to the hypotenuse in a right triangle, and it runs between −1 and 1.', 'cos θ = adjacent ÷ hypotenuse', 'cos cosine angle degrees radians trigonometry'),
  TRIG('Tangent calculator', 'tangent-calculator', Math.tan, 1, 'The tangent of an angle is the ratio of the opposite side to the adjacent side, which equals the sine divided by the cosine.', 'tan θ = opposite ÷ adjacent = sin θ ÷ cos θ', 'tan tangent angle degrees radians trigonometry'),
  INV('Arcsin calculator', 'arcsin-calculator', Math.asin, 30, 0.5, 'Arcsin is the inverse of sine: it returns the angle whose sine is the number you enter, which must be between −1 and 1.', 'θ = arcsin(x), so sin θ = x', 'arcsin inverse sine asin angle', -1, 1),
  INV('Arccos calculator', 'arccos-calculator', Math.acos, 60, 0.5, 'Arccos is the inverse of cosine: it returns the angle whose cosine is the number you enter, which must be between −1 and 1.', 'θ = arccos(x), so cos θ = x', 'arccos inverse cosine acos angle', -1, 1),
  INV('Arctan calculator', 'arctan-calculator', Math.atan, 45, 1, 'Arctan is the inverse of tangent: it returns the angle whose tangent is the number you enter, and any number is allowed, so it never gives a domain error.', 'θ = arctan(x), so tan θ = x', 'arctan inverse tangent atan angle slope', -Infinity, Infinity),
  spec({
    slug: 'trigonometry-calculator',
    name: 'Trigonometry calculator',
    group: 'maths',
    emoji: '📐',
    summary: 'Find sine, cosine, tangent and their reciprocals for any angle.',
    topic: 'trigonometric functions',
    what: 'The six trigonometric functions relate an angle to the sides of a right triangle: sine, cosine and tangent, and their reciprocals cosecant, secant and cotangent.',
    keywords: 'trigonometry sin cos tan csc sec cot angle degrees radians calculator',
    fields: [num('a', 'Angle', 30, { step: 1 }), ANGLE()],
    solve: (v) => {
      const r = rad(n(v, 'a'), s(v, 'unit'));
      const sn = tidy(Math.sin(r));
      const cs = tidy(Math.cos(r));
      const rec = (x: number): Out => (x === 0 ? { label: '', value: NaN, text: 'undefined' } : { label: '', value: tidy(1 / x) });
      return [
        { label: 'sin', value: sn },
        { label: 'cos', value: cs },
        { label: 'tan', value: cs === 0 ? NaN : tidy(sn / cs), ...(cs === 0 ? { text: 'undefined' } : {}) },
        { ...rec(sn), label: 'csc (1 ÷ sin)' },
        { ...rec(cs), label: 'sec (1 ÷ cos)' },
        { label: 'cot (1 ÷ tan)', value: sn === 0 ? NaN : tidy(cs / sn), ...(sn === 0 ? { text: 'undefined' } : {}) },
      ];
    },
    formula: ['tan θ = sin θ ÷ cos θ', 'csc θ = 1 ÷ sin θ, sec θ = 1 ÷ cos θ, cot θ = 1 ÷ tan θ'],
    examples: [{ a: 30 }, { a: 45 }, { a: 60 }, { a: 90 }],
    faqs: [
      { q: 'What are sin, cos and tan?', a: 'In a right triangle: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.' },
      { q: 'Why is tan 90° undefined?', a: 'Because cos 90° is 0 and tan is sin ÷ cos, so the division has no answer.' },
    ],
    related: ['sine-calculator', 'cosine-calculator', 'tangent-calculator'],
    ref: { question: 'What are the trig values of the common angles?', note: 'Angles in degrees.', field: 'a', values: [0, 30, 45, 60, 120, 180], show: [0, 1, 2] },
    checks: [{ first: 0.5 }],
  }),

  // ---------------------------------------------------------------- shapes
  spec({
    slug: 'circle-calculator',
    name: 'Circle calculator',
    group: 'maths',
    emoji: '⭕',
    summary: 'Find a circle’s radius, diameter, circumference and area from any one of them.',
    topic: 'a circle',
    what: 'A circle’s measurements all follow from one: the diameter is twice the radius, the circumference is π times the diameter and the area is π times the radius squared.',
    keywords: 'circle radius diameter circumference area pi calculator',
    fields: [sel('known', 'What do you know?', 'r', [['r', 'Radius'], ['d', 'Diameter'], ['c', 'Circumference'], ['a', 'Area']]), num('x', 'Value', 5, { min: 0, step: 1 })],
    solve: (v) => {
      const x = n(v, 'x');
      if (!(x > 0)) return 'Enter a value above zero.';
      const k = s(v, 'known');
      const r = k === 'r' ? x : k === 'd' ? x / 2 : k === 'c' ? x / (2 * Math.PI) : Math.sqrt(x / Math.PI);
      return [{ label: 'Area', value: Math.PI * r * r }, { label: 'Circumference', value: 2 * Math.PI * r }, { label: 'Radius', value: r }, { label: 'Diameter', value: 2 * r }];
    },
    formula: ['Area = π × r²', 'Circumference = 2 × π × r', 'Diameter = 2 × r'],
    examples: [{ known: 'r', x: 10 }, { known: 'd', x: 12 }, { known: 'c', x: 100 }, { known: 'a', x: 50 }],
    faqs: [
      { q: 'How do I find the area of a circle?', a: 'Square the radius and multiply by π. A radius of 5 gives π × 25 = 78.54.' },
      { q: 'How do I find the radius from the circumference?', a: 'Divide the circumference by 2π. A circumference of 100 gives a radius of 15.915.' },
    ],
    related: ['pythagorean-theorem-calculator', 'triangle-calculator', 'square-root-calculator'],
    ref: { question: 'What are the area and circumference for each radius?', note: 'π taken as 3.14159265….', field: 'x', values: [1, 2, 3, 5, 10, 20], show: [0, 1] },
    checks: [{ first: 78.54 }, { values: { known: 'd', x: 10 }, first: 78.54 }],
  }),
  spec({
    slug: 'pythagorean-theorem-calculator',
    name: 'Pythagorean theorem calculator',
    group: 'maths',
    emoji: '📐',
    summary: 'Find the hypotenuse or a missing leg of a right triangle.',
    topic: 'the Pythagorean theorem',
    what: 'In a right triangle the square of the hypotenuse equals the sum of the squares of the other two sides: a² + b² = c².',
    keywords: 'pythagorean theorem hypotenuse right triangle leg a squared b squared c squared calculator',
    fields: [sel('mode', 'Find', 'hyp', [['hyp', 'The hypotenuse (both legs known)'], ['leg', 'A missing leg (hypotenuse and one leg known)']]), num('x', 'Leg a', 3, { min: 0, step: 1 }), num('y', 'Leg b, or the hypotenuse c when finding a leg', 4, { min: 0, step: 1 })],
    solve: (v) => {
      const x = n(v, 'x');
      const y = n(v, 'y');
      if (!(x > 0) || !(y > 0)) return 'Enter values above zero.';
      if (s(v, 'mode') === 'hyp') {
        const c = Math.hypot(x, y);
        return [{ label: 'Hypotenuse c', value: c }, { label: 'Area of the triangle', value: (x * y) / 2 }, { label: 'Perimeter', value: x + y + c }];
      }
      if (y <= x) return 'The hypotenuse must be longer than the leg.';
      const b = Math.sqrt(y * y - x * x);
      return [{ label: 'Missing leg b', value: b }, { label: 'Area of the triangle', value: (x * b) / 2 }, { label: 'Perimeter', value: x + b + y }];
    },
    formula: ['c² = a² + b²', 'c = √(a² + b²) and b = √(c² − a²)'],
    examples: [{ mode: 'hyp', x: 3, y: 4 }, { mode: 'hyp', x: 5, y: 12 }, { mode: 'leg', x: 8, y: 17 }, { mode: 'hyp', x: 1, y: 1 }],
    faqs: [
      { q: 'How do I use the Pythagorean theorem?', a: 'Square the two shorter sides, add them, and take the square root. Legs 3 and 4 give √25 = 5.' },
      { q: 'What are Pythagorean triples?', a: 'Whole-number sets that fit the theorem, such as 3-4-5, 5-12-13 and 8-15-17.' },
    ],
    related: ['triangle-calculator', 'square-root-calculator', 'circle-calculator'],
    ref: { question: 'What is the hypotenuse for common leg pairs?', note: 'Legs a = 3 and b as shown.', field: 'y', values: [4, 5, 6, 7, 8, 10], show: [0] },
    checks: [{ first: 5 }, { values: { mode: 'leg', x: 8, y: 17 }, first: 15 }],
  }),
  spec({
    slug: 'triangle-calculator',
    name: 'Triangle calculator',
    group: 'maths',
    emoji: '🔺',
    summary: 'Find the area, perimeter and angles of a triangle from its three sides.',
    topic: 'a triangle',
    what: 'Given three sides, Heron’s formula gives a triangle’s area and the law of cosines gives its angles, as long as the sides can close up.',
    keywords: 'triangle calculator area perimeter angles sides heron law of cosines',
    fields: [num('a', 'Side a', 3, { min: 0, step: 1 }), num('b', 'Side b', 4, { min: 0, step: 1 }), num('c', 'Side c', 5, { min: 0, step: 1 })],
    solve: (v) => {
      const [a, b, c] = [n(v, 'a'), n(v, 'b'), n(v, 'c')];
      if (!(a > 0 && b > 0 && c > 0)) return 'Enter three sides above zero.';
      if (a + b <= c || a + c <= b || b + c <= a) return 'These sides cannot form a triangle: each side must be shorter than the other two added together.';
      const p = (a + b + c) / 2;
      const deg = (x: number) => (Math.acos(Math.max(-1, Math.min(1, x))) * 180) / Math.PI;
      return [
        { label: 'Area', value: Math.sqrt(p * (p - a) * (p - b) * (p - c)) },
        { label: 'Perimeter', value: a + b + c },
        { label: 'Angle A (degrees)', value: deg((b * b + c * c - a * a) / (2 * b * c)) },
        { label: 'Angle B (degrees)', value: deg((a * a + c * c - b * b) / (2 * a * c)) },
        { label: 'Angle C (degrees)', value: deg((a * a + b * b - c * c) / (2 * a * b)) },
      ];
    },
    formula: ['s = (a + b + c) ÷ 2', 'Area = √(s × (s − a) × (s − b) × (s − c))', 'cos A = (b² + c² − a²) ÷ (2bc)'],
    examples: [{ a: 3, b: 4, c: 5 }, { a: 5, b: 5, c: 5 }, { a: 7, b: 8, c: 9 }, { a: 2, b: 2, c: 3 }],
    faqs: [
      { q: 'How do I find the area from three sides?', a: 'Use Heron’s formula: with s as half the perimeter, area = √(s(s−a)(s−b)(s−c)). Sides 3, 4, 5 give 6.' },
      { q: 'When can three lengths make a triangle?', a: 'When each is shorter than the sum of the other two. 2, 3 and 6 cannot, because 2 + 3 is less than 6.' },
    ],
    related: ['pythagorean-theorem-calculator', 'circle-calculator', 'trigonometry-calculator'],
    ref: { question: 'What is the area of common triangles?', note: 'Equilateral triangles by side length.', columns: ['Side length', 'Area', 'Perimeter'], rows: () => [1, 2, 3, 5, 10].map((a) => [String(a), sig((Math.sqrt(3) / 4) * a * a), sig(3 * a)]) },
    checks: [{ first: 6 }],
  }),

  // ---------------------------------------------------------------- powers, roots, logs
  spec({
    slug: 'exponent-calculator',
    name: 'Exponent calculator',
    group: 'maths',
    emoji: '🔢',
    summary: 'Raise a number to a power, including negative and fractional powers.',
    topic: 'an exponent',
    what: 'An exponent says how many times to multiply a base by itself, so 2 to the power 10 is 2 multiplied by itself ten times.',
    keywords: 'exponent power calculator raise to the power base index powers negative fractional',
    fields: [num('b', 'Base', 2, { step: 1 }), num('e', 'Exponent', 10, { step: 1 })],
    solve: (v) => {
      const r = n(v, 'b') ** n(v, 'e');
      if (n(v, 'b') === 0 && n(v, 'e') < 0) return 'Zero cannot be raised to a negative power.';
      if (!Number.isFinite(r)) return 'That power has no real answer, or is too large to show.';
      return [{ label: 'Result', value: r }, { label: 'Reciprocal (1 ÷ result)', value: r === 0 ? NaN : 1 / r, ...(r === 0 ? { text: 'undefined' } : {}) }];
    },
    formula: ['bᵉ = b × b × … (e times)', 'b⁻ᵉ = 1 ÷ bᵉ and b^(1/2) = √b'],
    examples: [{ b: 2, e: 10 }, { b: 10, e: -3 }, { b: 9, e: 0.5 }, { b: -2, e: 3 }],
    faqs: [
      { q: 'What does a negative exponent mean?', a: 'It is the reciprocal: 10⁻³ = 1 ÷ 1,000 = 0.001.' },
      { q: 'What is a number to the power 0?', a: 'Always 1 (except that 0⁰ is left undefined). 7⁰ = 1.' },
    ],
    related: ['root-calculator', 'log-calculator', 'scientific-notation-calculator'],
    ref: { question: 'What are the powers of 2?', note: '2 raised to each exponent.', field: 'e', values: [1, 2, 3, 4, 5, 8, 10, 16], show: [0] },
    checks: [{ first: 1024 }, { values: { b: 10, e: -3 }, first: 0.001 }],
  }),
  spec({
    slug: 'factorial-calculator',
    name: 'Factorial calculator',
    group: 'maths',
    emoji: '❗',
    summary: 'Find n factorial (n!) for whole numbers up to 170.',
    topic: 'a factorial',
    what: 'The factorial of a whole number n, written n!, is the product of all the whole numbers from 1 up to n, and 0! is defined as 1.',
    keywords: 'factorial n! calculator permutations product whole numbers',
    fields: [num('n', 'n (a whole number from 0 to 170)', 10, { min: 0, max: 170, step: 1 })],
    solve: (v) => {
      const k = n(v, 'n');
      if (!Number.isInteger(k) || k < 0 || k > 170) return 'Enter a whole number from 0 to 170.';
      let f = 1n;
      for (let i = 2n; i <= BigInt(k); i++) f *= i;
      const text = f.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      let approx = 1;
      for (let i = 2; i <= k; i++) approx *= i;
      return [{ label: `${k}!`, value: approx, text: text.length > 40 ? `${text.slice(0, 41)}… (${f.toString().length} digits)` : text }, { label: 'Digits in the answer', value: f.toString().length }];
    },
    formula: ['n! = n × (n − 1) × (n − 2) × … × 2 × 1', '0! = 1'],
    examples: [{ n: 5 }, { n: 10 }, { n: 20 }, { n: 52 }],
    faqs: [
      { q: 'What is 5 factorial?', a: '5! = 5 × 4 × 3 × 2 × 1 = 120.' },
      { q: 'Why is 0! equal to 1?', a: 'There is exactly one way to arrange nothing, and it keeps formulas for permutations and combinations working.' },
      { q: 'Why does it stop at 170?', a: '171! is too large for ordinary computer numbers, but the calculator still shows every digit of the numbers up to 170!.' },
    ],
    related: ['exponent-calculator', 'scientific-notation-calculator', 'gcf-calculator'],
    ref: { question: 'What are the first factorials?', note: 'Factorial n! for each n.', field: 'n', values: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], show: [0] },
    checks: [{ text: '3,628,800' }, { values: { n: 0 }, text: '1' }, { values: { n: 5 }, text: '120' }],
  }),
  spec({
    slug: 'gcf-calculator',
    name: 'GCF calculator',
    group: 'maths',
    emoji: '🔢',
    summary: 'Find the greatest common factor (greatest common divisor) of a list of whole numbers.',
    topic: 'the greatest common factor',
    what: 'The greatest common factor is the largest whole number that divides every number in the list exactly, found with the Euclidean algorithm.',
    keywords: 'gcf gcd greatest common factor divisor highest common factor hcf calculator',
    fields: [txt('x', 'Whole numbers (separated by commas or spaces)', '48, 18, 30')],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      if (typeof xs === 'string') return xs;
      if (xs.some((x) => !Number.isInteger(x) || x <= 0)) return 'Use whole numbers above zero.';
      const g = xs.reduce(gcd2);
      return [{ label: 'Greatest common factor', value: g }, { label: 'Least common multiple', value: xs.reduce(lcm2) }];
    },
    formula: ['GCF(a, b) = GCF(b, a mod b), until the remainder is 0'],
    examples: [{ x: '12, 18' }, { x: '100, 75, 50' }, { x: '17, 5' }, { x: '84, 126' }],
    faqs: [
      { q: 'How do I find the GCF of two numbers?', a: 'Divide the larger by the smaller, then the smaller by the remainder, until the remainder is 0. The last divisor is the GCF: 48 and 18 give 6.' },
      { q: 'Is GCF the same as HCF or GCD?', a: 'Yes. Greatest common factor, highest common factor and greatest common divisor are the same thing.' },
    ],
    related: ['lcm-calculator', 'simplifying-fractions-calculator', 'remainder-calculator'],
    ref: { question: 'What is the GCF of common pairs?', note: 'Greatest common factor of two numbers.', columns: ['Numbers', 'GCF', 'LCM'], rows: () => [[12, 18], [8, 12], [15, 25], [24, 36], [7, 13], [100, 40]].map(([a, b]) => [`${a}, ${b}`, String(gcd2(a!, b!)), String(lcm2(a!, b!))]) },
    checks: [{ first: 6 }, { values: { x: '17, 5' }, first: 1 }],
  }),
  spec({
    slug: 'lcm-calculator',
    name: 'LCM calculator',
    group: 'maths',
    emoji: '🔢',
    summary: 'Find the least common multiple of a list of whole numbers.',
    topic: 'the least common multiple',
    what: 'The least common multiple is the smallest positive number that every number in the list divides exactly, found from the GCF.',
    keywords: 'lcm least common multiple lowest common multiple calculator denominators',
    fields: [txt('x', 'Whole numbers (separated by commas or spaces)', '4, 6, 10')],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      if (typeof xs === 'string') return xs;
      if (xs.some((x) => !Number.isInteger(x) || x <= 0)) return 'Use whole numbers above zero.';
      return [{ label: 'Least common multiple', value: xs.reduce(lcm2) }, { label: 'Greatest common factor', value: xs.reduce(gcd2) }];
    },
    formula: ['LCM(a, b) = a × b ÷ GCF(a, b)'],
    examples: [{ x: '4, 6' }, { x: '3, 5, 7' }, { x: '12, 18, 24' }],
    faqs: [
      { q: 'How do I find the LCM?', a: 'Multiply the two numbers and divide by their GCF. For 4 and 6 that is 24 ÷ 2 = 12; adding 10 gives 60.' },
      { q: 'What is the LCM used for?', a: 'Finding a common denominator to add fractions, and when events repeat on different cycles.' },
    ],
    related: ['gcf-calculator', 'fraction-calculator', 'simplifying-fractions-calculator'],
    ref: { question: 'What is the LCM of common pairs?', note: 'Least common multiple of two numbers.', columns: ['Numbers', 'LCM'], rows: () => [[2, 3], [4, 6], [6, 8], [9, 12], [5, 7], [12, 15]].map(([a, b]) => [`${a}, ${b}`, String(lcm2(a!, b!))]) },
    checks: [{ first: 60 }],
  }),
  spec({
    slug: 'ln-calculator',
    name: 'Natural log (ln) calculator',
    group: 'maths',
    emoji: '🔢',
    summary: 'Find the natural logarithm of a positive number.',
    topic: 'the natural logarithm',
    what: 'The natural logarithm ln(x) is the power to which e, about 2.71828, must be raised to give x, and it only exists for positive numbers.',
    keywords: 'ln natural log logarithm base e calculator',
    fields: [num('x', 'Number', 10, { min: 0, step: 1 })],
    solve: (v) => (n(v, 'x') > 0 ? [{ label: 'ln(x)', value: Math.log(n(v, 'x')) }, { label: 'log₁₀(x)', value: Math.log10(n(v, 'x')) }, { label: 'log₂(x)', value: Math.log2(n(v, 'x')) }] : 'The natural log is only defined for numbers above zero.'),
    formula: ['ln(x) = y means eʸ = x', 'ln(a × b) = ln(a) + ln(b)'],
    examples: [{ x: 1 }, { x: 2.718281828459045 }, { x: 100 }, { x: 0.5 }],
    faqs: [
      { q: 'What is ln(e)?', a: 'Exactly 1, because e raised to the power 1 is e.' },
      { q: 'Why can I not take the ln of zero or a negative?', a: 'No power of e gives zero or a negative number, so ln is undefined there.' },
    ],
    related: ['log-calculator', 'exponent-calculator', 'scientific-calculator'],
    ref: { question: 'What is ln of common numbers?', note: 'Natural logarithm, base e.', field: 'x', values: [0.5, 1, 2, 3, 5, 10, 100], show: [0] },
    checks: [{ first: 2.302585 }, { values: { x: 1 }, first: 0 }],
  }),
  spec({
    slug: 'log-calculator',
    name: 'Log calculator',
    group: 'maths',
    emoji: '🔢',
    summary: 'Find the logarithm of a number to any base, such as 10, 2 or e.',
    topic: 'a logarithm',
    what: 'A logarithm answers how many times you multiply the base to reach a number, so log base 10 of 1,000 is 3.',
    keywords: 'log logarithm base calculator log10 log2 change of base',
    fields: [num('x', 'Number', 1000, { min: 0, step: 1 }), num('b', 'Base', 10, { min: 0, step: 1 })],
    solve: (v) => (n(v, 'x') > 0 && n(v, 'b') > 0 && n(v, 'b') !== 1 ? [{ label: 'Logarithm', value: tidy(Math.log(n(v, 'x')) / Math.log(n(v, 'b'))) }] : 'The number must be above zero and the base must be above zero and not 1.'),
    formula: ['logᵦ(x) = y means bʸ = x', 'logᵦ(x) = ln(x) ÷ ln(b)'],
    examples: [{ x: 1000, b: 10 }, { x: 8, b: 2 }, { x: 81, b: 3 }, { x: 2, b: 2.718281828459045 }],
    faqs: [
      { q: 'How do I calculate a log to any base?', a: 'Divide the natural log of the number by the natural log of the base. log₂(8) = ln 8 ÷ ln 2 = 3.' },
      { q: 'What is log base 10 of 1000?', a: '3, because 10 × 10 × 10 = 1,000.' },
    ],
    related: ['ln-calculator', 'exponent-calculator', 'scientific-calculator'],
    ref: { question: 'What are the logs of powers of 10?', note: 'Logarithm base 10 of each number.', field: 'x', values: [1, 10, 100, 1000, 10000, 1000000], show: [0] },
    checks: [{ first: 3 }, { values: { x: 8, b: 2 }, first: 3 }],
  }),
  spec({
    slug: 'root-calculator',
    name: 'Root calculator',
    group: 'maths',
    emoji: '√',
    summary: 'Find the square root, cube root or any nth root of a number.',
    topic: 'a root',
    what: 'The nth root of a number is the value that gives the number when multiplied by itself n times, so the cube root of 27 is 3.',
    keywords: 'root calculator nth root cube root fourth root radical',
    fields: [num('x', 'Number', 27, { step: 1 }), num('r', 'Root (n)', 3, { min: 1, step: 1 })],
    solve: (v) => {
      const x = n(v, 'x');
      const r = n(v, 'r');
      if (!(r >= 1) || !Number.isInteger(r)) return 'Enter a whole root of 1 or more.';
      if (x < 0 && r % 2 === 0) return 'An even root of a negative number is not a real number.';
      const val = x < 0 ? -((-x) ** (1 / r)) : x ** (1 / r);
      return [{ label: `${sig(r)}th root`.replace('1th', '1st').replace('2th', '2nd').replace('3th', '3rd'), value: tidy(val) }];
    },
    formula: ['ⁿ√x = x^(1 ÷ n)', 'ⁿ√x = y means yⁿ = x'],
    examples: [{ x: 27, r: 3 }, { x: 16, r: 4 }, { x: 2, r: 2 }, { x: -8, r: 3 }],
    faqs: [
      { q: 'How do I find a cube root?', a: 'Use a root of 3. The cube root of 27 is 3 because 3 × 3 × 3 = 27.' },
      { q: 'Can I take a root of a negative number?', a: 'An odd root, yes: the cube root of −8 is −2. An even root of a negative is not a real number.' },
    ],
    related: ['square-root-calculator', 'exponent-calculator', 'log-calculator'],
    ref: { question: 'What is the cube root of common numbers?', note: 'Perfect cubes and their roots.', field: 'x', values: [1, 8, 27, 64, 125, 216, 1000], show: [0] },
    checks: [{ first: 3 }],
  }),
  spec({
    slug: 'square-root-calculator',
    name: 'Square root calculator',
    group: 'maths',
    emoji: '√',
    summary: 'Find the square root of a number and its simplest radical form.',
    topic: 'a square root',
    what: 'The square root of a number is the value that multiplied by itself gives the number, so the square root of 144 is 12.',
    keywords: 'square root sqrt calculator radical simplify perfect square',
    fields: [num('x', 'Number', 72, { min: 0, step: 1 })],
    solve: (v) => {
      const x = n(v, 'x');
      if (x < 0) return 'The square root of a negative number is not a real number.';
      let out = 1;
      let rest = x;
      if (Number.isInteger(x) && x > 0 && x < 1e12) {
        for (let k = 2; k * k <= rest; k++) while (rest % (k * k) === 0) { rest /= k * k; out *= k; }
      } else {
        out = 1;
        rest = x;
      }
      const radical = rest === 1 ? String(out) : out === 1 ? `√${group(rest)}` : `${out}√${group(rest)}`;
      return [{ label: 'Square root', value: Math.sqrt(x) }, { label: 'Simplest radical form', value: Math.sqrt(x), text: Number.isInteger(x) ? radical : sig(Math.sqrt(x)) }, { label: 'x squared', value: x * x }];
    },
    formula: ['√x = y means y × y = x', '√(a × b) = √a × √b'],
    examples: [{ x: 144 }, { x: 2 }, { x: 50 }, { x: 0.25 }],
    faqs: [
      { q: 'How do I simplify a square root?', a: 'Pull out the largest perfect square: √72 = √(36 × 2) = 6√2.' },
      { q: 'What is the square root of 2?', a: 'About 1.41421356, an irrational number that never ends or repeats.' },
    ],
    related: ['root-calculator', 'pythagorean-theorem-calculator', 'exponent-calculator'],
    ref: { question: 'What are the square roots of the perfect squares?', note: 'Perfect squares from 1 to 400.', field: 'x', values: [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 144, 196, 400], show: [0] },
    checks: [{ first: 8.4853 }, { values: { x: 144 }, first: 12 }],
  }),
  spec({
    slug: 'scientific-notation-calculator',
    name: 'Scientific notation calculator',
    group: 'maths',
    emoji: '🔬',
    summary: 'Convert a number to scientific, E and engineering notation.',
    topic: 'scientific notation',
    what: 'Scientific notation writes a number as a coefficient between 1 and 10 times a power of ten, which keeps very large and very small numbers short.',
    keywords: 'scientific notation calculator standard form e notation engineering notation exponent',
    fields: [num('x', 'Number', 123456, { step: 1 })],
    solve: (v) => {
      const x = n(v, 'x');
      if (x === 0) return [{ label: 'Scientific notation', value: 0, text: '0 × 10⁰' }, { label: 'E notation', value: 0, text: '0e0' }];
      const exp = Math.floor(Math.log10(Math.abs(x)));
      const coef = Number((x / 10 ** exp).toPrecision(12));
      const sup = (e: number) => String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'[c === '-' ? 0 : Number(c) + 1]!);
      const eng = Math.floor(exp / 3) * 3;
      const engCoef = Number((x / 10 ** eng).toPrecision(12));
      return [
        { label: 'Scientific notation', value: coef, text: `${group(coef)} × 10${sup(exp)}` },
        { label: 'E notation', value: x, text: `${group(coef).replace(/,/g, '')}e${exp}` },
        { label: 'Engineering notation', value: engCoef, text: `${group(engCoef)} × 10${sup(eng)}` },
        { label: 'Exponent', value: exp },
      ];
    },
    formula: ['x = a × 10ⁿ, with 1 ≤ |a| < 10 and n a whole number'],
    examples: [{ x: 0.00052 }, { x: 6.022e23 }, { x: 1500000 }, { x: -42 }],
    faqs: [
      { q: 'How do I write a number in scientific notation?', a: 'Move the decimal point until one non-zero digit is before it, and count the moves as the exponent. 123,456 becomes 1.23456 × 10⁵.' },
      { q: 'What is E notation?', a: 'The plain-text form calculators and spreadsheets use: 1.23456e5 means 1.23456 × 10⁵.' },
    ],
    related: ['exponent-calculator', 'log-calculator', 'scientific-calculator'],
    ref: { question: 'How are common numbers written in scientific notation?', note: 'Coefficient times a power of ten.', columns: ['Number', 'Scientific notation'], rows: () => [[1000, '1 × 10³'], [0.001, '1 × 10⁻³'], [123456, '1.23456 × 10⁵'], [0.00052, '5.2 × 10⁻⁴'], [6.022e23, '6.022 × 10²³']].map(([x, t]) => [group(x as number), t as string]) },
    checks: [{ text: '1.23456 × 10⁵' }, { values: { x: 0.00052 }, text: '5.2 × 10⁻⁴' }],
  }),
  spec({
    slug: 'simplifying-fractions-calculator',
    name: 'Simplifying fractions calculator',
    group: 'maths',
    emoji: '➗',
    summary: 'Reduce a fraction to lowest terms and see it as a mixed number and decimal.',
    topic: 'simplifying a fraction',
    what: 'Simplifying a fraction divides the top and the bottom by their greatest common factor until no common factor is left.',
    keywords: 'simplify fractions reduce lowest terms calculator numerator denominator mixed number',
    fields: [num('a', 'Numerator (top)', 18, { step: 1 }), num('b', 'Denominator (bottom)', 24, { step: 1 })],
    solve: (v) => {
      const [a, b] = [n(v, 'a'), n(v, 'b')];
      if (!Number.isInteger(a) || !Number.isInteger(b)) return 'Use whole numbers for the top and the bottom.';
      if (b === 0) return 'The denominator cannot be zero.';
      const g = gcd2(a, b) || 1;
      const sign = b < 0 ? -1 : 1;
      const [p, q] = [(a / g) * sign, Math.abs(b / g)];
      const whole = Math.trunc(p / q);
      const mixed = q === 1 ? String(p) : Math.abs(p) > q ? `${whole} ${Math.abs(p) % q}/${q}` : `${p}/${q}`;
      return [{ label: 'Simplified fraction', value: p / q, text: q === 1 ? String(p) : `${p}/${q}` }, { label: 'Mixed number', value: p / q, text: mixed }, { label: 'Decimal', value: tidy(p / q) }, { label: 'Greatest common factor used', value: g }];
    },
    formula: ['a/b = (a ÷ GCF) / (b ÷ GCF)'],
    examples: [{ a: 18, b: 24 }, { a: 100, b: 250 }, { a: 7, b: 3 }, { a: 5, b: 13 }],
    faqs: [
      { q: 'How do I simplify a fraction?', a: 'Divide the top and bottom by their greatest common factor. 18/24 has a GCF of 6, so it becomes 3/4.' },
      { q: 'How do I know a fraction is fully simplified?', a: 'When the top and bottom share no factor other than 1, their GCF is 1.' },
    ],
    related: ['fraction-calculator', 'gcf-calculator', 'ratio-calculator'],
    ref: { question: 'What do common fractions simplify to?', note: 'Each fraction in lowest terms.', columns: ['Fraction', 'Simplified'], rows: () => [[2, 4], [3, 9], [6, 8], [10, 15], [12, 16], [18, 24], [25, 100]].map(([a, b]) => { const g = gcd2(a!, b!); return [`${a}/${b}`, `${a! / g}/${b! / g}`]; }) },
    checks: [{ text: '3/4' }, { values: { a: 8, b: 4 }, text: '2' }],
  }),
  spec({
    slug: 'percent-error-calculator',
    name: 'Percent error calculator',
    group: 'maths',
    emoji: '🎯',
    summary: 'Find the percent error between a measured value and the true value.',
    topic: 'percent error',
    what: 'Percent error compares a measured value with the true one: the difference divided by the true value, shown as a percentage.',
    keywords: 'percent error percentage error experimental theoretical accepted value measurement',
    fields: [num('m', 'Measured (experimental) value', 48, { step: 1 }), num('t', 'True (accepted) value', 50, { step: 1 })],
    solve: (v) => (n(v, 't') === 0 ? 'The true value cannot be zero.' : [{ label: 'Percent error (%)', value: (Math.abs(n(v, 'm') - n(v, 't')) / Math.abs(n(v, 't'))) * 100 }, { label: 'Error', value: n(v, 'm') - n(v, 't') }, { label: 'Signed percent error (%)', value: ((n(v, 'm') - n(v, 't')) / Math.abs(n(v, 't'))) * 100 }]),
    formula: ['Percent error = |measured − true| ÷ |true| × 100'],
    examples: [{ m: 9.5, t: 9.81 }, { m: 102, t: 100 }, { m: 48, t: 50 }],
    faqs: [
      { q: 'How do I calculate percent error?', a: 'Subtract the true value from your measurement, ignore the sign, divide by the true value and multiply by 100. 48 against 50 is 2 ÷ 50 × 100 = 4%.' },
      { q: 'Is a high percent error bad?', a: 'It means your result is far from the accepted value. Under 5% is often fine in school labs, but it depends on the experiment.' },
    ],
    related: ['percentage-change-calculator', 'percentage-calculator', 'average-calculator'],
    ref: { question: 'What is the percent error for different measurements of 50?', note: 'The true value is 50 in every row.', field: 'm', values: [45, 48, 49, 50, 51, 52, 55], show: [0] },
    checks: [{ first: 4 }],
  }),
  spec({
    slug: 'exponential-growth-calculator',
    name: 'Exponential growth calculator',
    group: 'maths',
    emoji: '📈',
    summary: 'Find a value after steady percentage growth or decay over time.',
    topic: 'exponential growth',
    what: 'Exponential growth multiplies a value by the same factor each period, so it grows slowly at first and then faster.',
    keywords: 'exponential growth decay calculator rate doubling time population compound',
    fields: [num('x0', 'Starting value', 100, { step: 1 }), num('r', 'Growth rate per period (%, negative for decay)', 5, { step: 0.5 }), num('t', 'Number of periods', 10, { min: 0, step: 1 })],
    solve: (v) => {
      const f = 1 + n(v, 'r') / 100;
      if (f <= 0) return 'The rate must be above −100%.';
      return [
        { label: 'Value after the periods', value: n(v, 'x0') * f ** n(v, 't') },
        { label: 'Growth factor per period', value: f },
        { label: 'Total change (%)', value: (f ** n(v, 't') - 1) * 100 },
        ...(f > 1 ? [{ label: 'Doubling time (periods)', value: Math.log(2) / Math.log(f) }] : f < 1 ? [{ label: 'Half-life (periods)', value: Math.log(0.5) / Math.log(f) }] : []),
      ];
    },
    formula: ['x(t) = x₀ × (1 + r)ᵗ', 'Doubling time = ln 2 ÷ ln(1 + r)'],
    examples: [{ x0: 100, r: 5, t: 10 }, { x0: 1000, r: -10, t: 5 }, { x0: 2, r: 100, t: 8 }],
    faqs: [
      { q: 'What is the exponential growth formula?', a: 'x(t) = x₀(1 + r)ᵗ: the starting value times the growth factor raised to the number of periods.' },
      { q: 'How long does it take to double?', a: 'ln 2 ÷ ln(1 + r). At 5% that is about 14.2 periods. The rule of 72 gives roughly 72 ÷ 5 = 14.4.' },
    ],
    related: ['compound-interest-calculator', 'cagr-calculator', 'exponent-calculator'],
    ref: { question: 'What is 100 worth after growing at each rate for 10 periods?', note: 'Starting value 100.', field: 'r', values: [1, 2, 5, 7, 10, 15], show: [0] },
    checks: [{ first: 162.89 }],
  }),
  spec({
    slug: 'quadratic-equation-solver',
    name: 'Quadratic equation solver',
    group: 'maths',
    emoji: '📈',
    summary: 'Solve ax² + bx + c = 0 and see the roots, discriminant and vertex.',
    topic: 'a quadratic equation',
    what: 'A quadratic equation ax² + bx + c = 0 has up to two solutions, found with the quadratic formula from the discriminant b² − 4ac.',
    keywords: 'quadratic equation solver roots discriminant formula vertex parabola ax2 bx c',
    fields: [num('a', 'a (the x² coefficient, not zero)', 1, { step: 1 }), num('b', 'b (the x coefficient)', -3, { step: 1 }), num('c', 'c (the constant)', 2, { step: 1 })],
    solve: (v) => {
      const [a, b, c] = [n(v, 'a'), n(v, 'b'), n(v, 'c')];
      if (a === 0) return 'The x² coefficient a cannot be zero. With a = 0 the equation is linear.';
      const d = b * b - 4 * a * c;
      const vertex = { label: 'Vertex (x)', value: -b / (2 * a) };
      const apex = { label: 'Vertex (y)', value: c - (b * b) / (4 * a) };
      if (d >= 0) {
        const r = Math.sqrt(d);
        return [{ label: 'Root x₁', value: tidy((-b + r) / (2 * a)) }, { label: 'Root x₂', value: tidy((-b - r) / (2 * a)) }, { label: 'Discriminant', value: d }, vertex, apex];
      }
      const re = tidy(-b / (2 * a));
      const im = tidy(Math.sqrt(-d) / (2 * Math.abs(a)));
      return [{ label: 'Root x₁', value: re, text: `${sig(re)} + ${sig(im)}i` }, { label: 'Root x₂', value: re, text: `${sig(re)} − ${sig(im)}i` }, { label: 'Discriminant', value: d }, vertex, apex];
    },
    formula: ['x = (−b ± √(b² − 4ac)) ÷ 2a', 'Discriminant D = b² − 4ac'],
    examples: [{ a: 1, b: -3, c: 2 }, { a: 1, b: 2, c: 1 }, { a: 1, b: 0, c: 4 }, { a: 2, b: 5, c: -3 }],
    faqs: [
      { q: 'How do I solve a quadratic equation?', a: 'Use x = (−b ± √(b² − 4ac)) ÷ 2a. For x² − 3x + 2 = 0 the discriminant is 1, so x = (3 ± 1) ÷ 2, giving 2 and 1.' },
      { q: 'What does the discriminant tell me?', a: 'Above zero: two real roots. Zero: one repeated root. Below zero: two complex roots, shown here as a + bi.' },
    ],
    related: ['square-root-calculator', 'exponent-calculator', 'pythagorean-theorem-calculator'],
    ref: { question: 'What are the roots of common quadratics?', note: 'x² + bx + 2 = 0 for each b.', field: 'b', values: [-5, -4, -3, -2, 3, 4], show: [0, 1] },
    checks: [{ first: 2 }, { values: { a: 1, b: 0, c: 4 }, text: '0 + 2i' }],
  }),

  // ---------------------------------------------------------------- statistics
  spec({
    slug: 'standard-deviation-calculator',
    name: 'Standard deviation calculator',
    group: 'maths',
    emoji: '📊',
    summary: 'Find the population or sample standard deviation of a list of numbers.',
    topic: 'standard deviation',
    what: 'Standard deviation measures how spread out numbers are around their mean: the square root of the average squared distance from the mean.',
    keywords: 'standard deviation calculator population sample sd sigma spread data variance',
    fields: [dataIn(), sel('kind', 'Data is a', 'pop', [['pop', 'Population (divide by n)'], ['sample', 'Sample (divide by n − 1)']])],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      if (typeof xs === 'string') return xs;
      const ss = sumSq(xs);
      const div = s(v, 'kind') === 'sample' ? xs.length - 1 : xs.length;
      return [{ label: 'Standard deviation', value: tidy(Math.sqrt(ss / div)) }, { label: 'Variance', value: tidy(ss / div) }, { label: 'Mean', value: tidy(mean(xs)) }, { label: 'Count', value: xs.length }];
    },
    formula: ['σ = √(Σ(x − mean)² ÷ n) for a population', 's = √(Σ(x − mean)² ÷ (n − 1)) for a sample'],
    examples: [{ x: '2, 4, 4, 4, 5, 5, 7, 9' }, { x: '10, 12, 23, 23, 16, 23, 21, 16', kind: 'sample' }, { x: '1, 1, 1, 1' }],
    faqs: [
      { q: 'What is the difference between population and sample standard deviation?', a: 'Use population when you have every value; divide by n. Use sample when the data is a part of a bigger group; divide by n − 1 to correct the bias.' },
      { q: 'What is the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9?', a: 'The mean is 5 and the squared distances add to 32, so the population standard deviation is √(32 ÷ 8) = 2.' },
    ],
    related: ['variance-calculator', 'statistics-calculator', 'average-calculator'],
    ref: { question: 'What is the standard deviation of simple data sets?', note: 'Population standard deviation.', columns: ['Numbers', 'Mean', 'Standard deviation'], rows: () => ['1, 2, 3, 4, 5', '10, 10, 10', '2, 4, 4, 4, 5, 5, 7, 9', '1, 3, 5, 7, 9'].map((t) => { const xs = list(t) as number[]; return [t, sig(mean(xs)), sig(Math.sqrt(sumSq(xs) / xs.length))]; }) },
    checks: [{ first: 2 }, { values: { kind: 'sample' }, first: 2.13809 }],
  }),
  spec({
    slug: 'variance-calculator',
    name: 'Variance calculator',
    group: 'maths',
    emoji: '📊',
    summary: 'Find the population or sample variance of a list of numbers.',
    topic: 'variance',
    what: 'Variance is the average of the squared distances from the mean, and the standard deviation is its square root.',
    keywords: 'variance calculator population sample variance data spread squared deviation',
    fields: [dataIn(), sel('kind', 'Data is a', 'pop', [['pop', 'Population (divide by n)'], ['sample', 'Sample (divide by n − 1)']])],
    solve: (v) => {
      const xs = list(s(v, 'x'), 2);
      if (typeof xs === 'string') return xs;
      const ss = sumSq(xs);
      const div = s(v, 'kind') === 'sample' ? xs.length - 1 : xs.length;
      return [{ label: 'Variance', value: tidy(ss / div) }, { label: 'Standard deviation', value: tidy(Math.sqrt(ss / div)) }, { label: 'Mean', value: tidy(mean(xs)) }, { label: 'Sum of squared deviations', value: tidy(ss) }];
    },
    formula: ['σ² = Σ(x − mean)² ÷ n for a population', 's² = Σ(x − mean)² ÷ (n − 1) for a sample'],
    examples: [{ x: '2, 4, 4, 4, 5, 5, 7, 9' }, { x: '1, 2, 3, 4, 5', kind: 'sample' }, { x: '6, 6, 6' }],
    faqs: [
      { q: 'How do I calculate variance?', a: 'Find the mean, square each number’s distance from it, add them up and divide by n (population) or n − 1 (sample).' },
      { q: 'Why is variance in squared units?', a: 'Because the distances are squared. Take the square root for the standard deviation, which is in the original units.' },
    ],
    related: ['standard-deviation-calculator', 'statistics-calculator', 'average-calculator'],
    ref: { question: 'What is the variance of simple data sets?', note: 'Population variance.', columns: ['Numbers', 'Mean', 'Variance'], rows: () => ['1, 2, 3, 4, 5', '10, 10, 10', '2, 4, 4, 4, 5, 5, 7, 9', '1, 3, 5, 7, 9'].map((t) => { const xs = list(t) as number[]; return [t, sig(mean(xs)), sig(sumSq(xs) / xs.length)]; }) },
    checks: [{ first: 4 }, { values: { x: '1, 2, 3, 4, 5', kind: 'sample' }, first: 2.5 }],
  }),
  spec({
    slug: 'statistics-calculator',
    name: 'Statistics calculator',
    group: 'maths',
    emoji: '📊',
    summary: 'Find the count, sum, mean, median, mode, range and spread of a data set.',
    topic: 'descriptive statistics',
    what: 'Descriptive statistics summarise a list of numbers by its centre (mean, median, mode) and its spread (range, variance, standard deviation).',
    keywords: 'statistics calculator mean median mode range quartiles standard deviation variance data set',
    fields: [dataIn('Data')],
    solve: (v) => {
      const xs = list(s(v, 'x'));
      if (typeof xs === 'string') return xs;
      const sorted = [...xs].sort((p, q) => p - q);
      const m = modes(xs);
      const pv = sumSq(xs) / xs.length;
      return [
        { label: 'Mean', value: tidy(mean(xs)) },
        { label: 'Median', value: median(xs) },
        { label: 'Mode', value: m.length ? m[0]! : 0, text: m.length ? fmtList(m) : 'none' },
        { label: 'Count', value: xs.length },
        { label: 'Sum', value: tidy(xs.reduce((a, b) => a + b, 0)) },
        { label: 'Minimum', value: sorted[0]! },
        { label: 'Maximum', value: sorted[sorted.length - 1]! },
        { label: 'Range', value: sorted[sorted.length - 1]! - sorted[0]! },
        { label: 'Population variance', value: tidy(pv) },
        { label: 'Population standard deviation', value: tidy(Math.sqrt(pv)) },
        ...(xs.length > 1 ? [{ label: 'Sample standard deviation', value: tidy(Math.sqrt(sumSq(xs) / (xs.length - 1))) }] : []),
      ];
    },
    formula: ['Mean = sum ÷ count', 'Median = the middle value of the sorted list', 'Range = maximum − minimum'],
    examples: [{ x: '2, 4, 4, 4, 5, 5, 7, 9' }, { x: '12, 15, 11, 18, 15, 20' }, { x: '1, 2, 3, 4, 100' }],
    faqs: [
      { q: 'What is the difference between mean, median and mode?', a: 'The mean is the average, the median is the middle value and the mode is the most common. For 1, 2, 3, 4, 100 the mean is 22 but the median is 3.' },
      { q: 'What if there is no mode?', a: 'When every value appears once there is no mode, and the calculator says none.' },
    ],
    related: ['standard-deviation-calculator', 'variance-calculator', 'average-calculator'],
    ref: { question: 'What do the statistics of small data sets look like?', note: 'Mean, median and range.', columns: ['Numbers', 'Mean', 'Median', 'Range'], rows: () => ['1, 2, 3, 4, 5', '2, 4, 4, 4, 5, 5, 7, 9', '10, 20, 30, 40', '3, 3, 9'].map((t) => { const xs = list(t) as number[]; return [t, sig(mean(xs)), sig(median(xs)), sig(Math.max(...xs) - Math.min(...xs))]; }) },
    checks: [{ first: 5 }],
  }),
  spec({
    slug: 'weighted-average-calculator',
    name: 'Weighted average calculator',
    group: 'maths',
    emoji: '⚖️',
    summary: 'Find a weighted average from values and their weights.',
    topic: 'a weighted average',
    what: 'A weighted average counts some values more than others: multiply each value by its weight, add them up and divide by the total weight.',
    keywords: 'weighted average calculator weighted mean grades weights values',
    fields: [txt('x', 'Values (separated by commas or spaces)', '90, 80, 70'), txt('w', 'Weights, in the same order', '50, 30, 20')],
    solve: (v) => {
      const xs = list(s(v, 'x'));
      const ws = list(s(v, 'w'));
      if (typeof xs === 'string') return xs;
      if (typeof ws === 'string') return ws;
      if (xs.length !== ws.length) return `You entered ${xs.length} values and ${ws.length} weights. They must match.`;
      const tw = ws.reduce((a, b) => a + b, 0);
      if (tw === 0) return 'The weights cannot add up to zero.';
      return [{ label: 'Weighted average', value: tidy(xs.reduce((a, x, i) => a + x * ws[i]!, 0) / tw) }, { label: 'Total weight', value: tw }, { label: 'Plain average (no weights)', value: tidy(mean(xs)) }];
    },
    formula: ['Weighted average = Σ(value × weight) ÷ Σ(weight)'],
    examples: [{ x: '85, 92, 78', w: '30, 50, 20' }, { x: '4, 3, 2', w: '3, 4, 2' }, { x: '10, 20', w: '1, 3' }],
    faqs: [
      { q: 'How do I calculate a weighted average?', a: 'Multiply each value by its weight, add the results and divide by the total of the weights. 90, 80, 70 with weights 50, 30 and 20 gives 8,300 ÷ 100 = 83.' },
      { q: 'Do the weights need to add up to 100?', a: 'No. Any weights work, because the total is divided out. Percentages are just a common choice.' },
    ],
    related: ['average-calculator', 'grade-calculator', 'gpa-calculator'],
    ref: { question: 'How do weights change the average of 90, 80 and 70?', note: 'Weight on the first value, the other two weighted equally.', columns: ['Weights', 'Weighted average'], rows: () => ['1, 1, 1', '2, 1, 1', '3, 1, 1', '5, 3, 2', '1, 1, 3'].map((w) => { const xs = [90, 80, 70]; const ws = list(w) as number[]; return [w, sig(xs.reduce((a, x, i) => a + x * ws[i]!, 0) / ws.reduce((a, b) => a + b, 0))]; }) },
    checks: [{ first: 83 }],
  }),
  spec({
    slug: 'convolution-calculator',
    name: 'Convolution calculator',
    group: 'maths',
    emoji: '〰️',
    summary: 'Convolve two number sequences and see each term of the result.',
    topic: 'convolution',
    what: 'Discrete convolution slides one sequence across another and adds the products at each position, a basic step in signal processing.',
    keywords: 'convolution calculator discrete sequences signal processing filter polynomial multiplication',
    fields: [txt('x', 'Sequence x (separated by commas or spaces)', '1, 2, 3'), txt('h', 'Sequence h', '0, 1, 0.5')],
    solve: (v) => {
      const x = list(s(v, 'x'));
      const h = list(s(v, 'h'));
      if (typeof x === 'string') return x;
      if (typeof h === 'string') return h;
      if (x.length > 200 || h.length > 200) return 'Use up to 200 numbers in each sequence.';
      const y = new Array<number>(x.length + h.length - 1).fill(0);
      for (let i = 0; i < x.length; i++) for (let j = 0; j < h.length; j++) y[i + j]! += x[i]! * h[j]!;
      const ys = y.map(tidy);
      return [{ label: 'Convolution x ∗ h', value: ys[0]!, text: ys.map((q) => sig(q)).join(', ') }, { label: 'Length of the result', value: y.length }, { label: 'Sum of the result', value: tidy(y.reduce((a, b) => a + b, 0)) }];
    },
    formula: ['y[n] = Σ x[k] × h[n − k]', 'Length of the result = length of x + length of h − 1'],
    examples: [{ x: '1, 2, 3', h: '0, 1, 0.5' }, { x: '1, 1, 1', h: '1, 1, 1' }, { x: '1, 2', h: '3, 4' }],
    faqs: [
      { q: 'What is convolution?', a: 'A way of combining two sequences: flip one, slide it along the other, and add the products at each position.' },
      { q: 'How is it related to multiplying polynomials?', a: 'The coefficients of a product of two polynomials are the convolution of their coefficient lists. (1 + 2x) × (3 + 4x) gives 3, 10, 8.' },
    ],
    related: ['statistics-calculator', 'weighted-average-calculator', 'addition-calculator'],
    ref: { question: 'What are some simple convolutions?', note: 'Each result has length x + h − 1.', columns: ['x', 'h', 'x ∗ h'], rows: () => [['1, 2', '3, 4'], ['1, 1', '1, 1'], ['1, 2, 3', '1, 0, 1'], ['2', '1, 2, 3']].map(([a, b]) => { const x = list(a!) as number[]; const h = list(b!) as number[]; const y = new Array<number>(x.length + h.length - 1).fill(0); x.forEach((p, i) => h.forEach((q, j) => { y[i + j]! += p * q; })); return [a!, b!, y.join(', ')]; }) },
    checks: [{ text: '0, 1, 2.5, 4, 1.5' }, { values: { x: '1, 2', h: '3, 4' }, text: '3, 10, 8' }],
  }),
  spec({
    slug: 'random-number-generator',
    name: 'Random number generator',
    group: 'maths',
    emoji: '🎲',
    summary: 'Generate random whole numbers in a range, repeatable with a seed.',
    topic: 'random numbers',
    what: 'A random number generator picks whole numbers in a range, and the same seed repeats the same list.',
    keywords: 'random number generator rng pick number between range dice lottery seed',
    fields: [num('min', 'Lowest', 1, { step: 1 }), num('max', 'Highest', 100, { step: 1 }), num('count', 'Count', 5, { min: 1, max: 100, step: 1, hint: 'How many numbers, from 1 to 100.' }), num('seed', 'Seed', 1, { step: 1, hint: 'Change the seed for a new list; the same seed repeats the same list.' })],
    solve: (v) => {
      const [lo, hi, k] = [n(v, 'min'), n(v, 'max'), n(v, 'count')];
      if (![lo, hi, k, n(v, 'seed')].every(Number.isInteger)) return 'Use whole numbers in every box.';
      if (hi < lo) return 'The highest number must not be below the lowest.';
      if (k < 1 || k > 100) return 'Choose between 1 and 100 numbers.';
      let a = (n(v, 'seed') >>> 0) + 0x6d2b79f5;
      const next = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const xs = Array.from({ length: k }, () => lo + Math.floor(next() * (hi - lo + 1)));
      return [{ label: 'Random numbers', value: xs[0]!, text: xs.join(', ') }, { label: 'Smallest drawn', value: Math.min(...xs) }, { label: 'Largest drawn', value: Math.max(...xs) }];
    },
    formula: ['n = lowest + ⌊random × (highest − lowest + 1)⌋'],
    examples: [{ min: 1, max: 6, count: 2, seed: 7 }, { min: 1, max: 49, count: 6, seed: 2026 }, { min: 0, max: 1, count: 10, seed: 3 }],
    faqs: [
      { q: 'How do I get a different list?', a: 'Change the seed. The same seed, range and count always give the same numbers, which makes a draw repeatable.' },
      { q: 'Is it truly random?', a: 'It is pseudo-random: good for games, picking and classroom use, but not for security, lotteries or cryptography.' },
    ],
    related: ['statistics-calculator', 'average-calculator', 'factorial-calculator'],
    ref: { question: 'How many outcomes does each range have?', note: 'Whole numbers from 1 to the highest.', columns: ['Highest', 'Possible outcomes', 'Chance of one number'], rows: () => [2, 6, 10, 20, 52, 100].map((m) => [String(m), String(m), `${sig(100 / m)}%`]) },
  }),

  // ---------------------------------------------------------------- complex, hex
  spec({
    slug: 'complex-number-calculator',
    name: 'Complex number calculator',
    group: 'maths',
    emoji: '🧮',
    summary: 'Add, subtract, multiply or divide complex numbers.',
    topic: 'complex numbers',
    what: 'A complex number is written a + bi, with a real part a and an imaginary part b, where i is the square root of −1.',
    keywords: 'complex number calculator imaginary i add multiply divide magnitude phase polar',
    fields: [sel('op', 'Operation', 'mul', [['add', 'Add (+)'], ['sub', 'Subtract (−)'], ['mul', 'Multiply (×)'], ['div', 'Divide (÷)']]), num('a', 'a', 3, { step: 1, hint: 'First number, real part.' }), num('b', 'b', 4, { step: 1, hint: 'First number, imaginary part (a + bi).' }), num('c', 'c', 1, { step: 1, hint: 'Second number, real part.' }), num('d', 'd', 2, { step: 1, hint: 'Second number, imaginary part (c + di).' })],
    solve: (v) => {
      const [a, b, c, d] = [n(v, 'a'), n(v, 'b'), n(v, 'c'), n(v, 'd')];
      let re: number;
      let im: number;
      switch (s(v, 'op')) {
        case 'add': [re, im] = [a + c, b + d]; break;
        case 'sub': [re, im] = [a - c, b - d]; break;
        case 'mul': [re, im] = [a * c - b * d, a * d + b * c]; break;
        default: {
          const den = c * c + d * d;
          if (den === 0) return 'You cannot divide by 0 + 0i.';
          [re, im] = [(a * c + b * d) / den, (b * c - a * d) / den];
        }
      }
      re = tidy(re);
      im = tidy(im);
      const text = im === 0 ? sig(re) : re === 0 ? `${sig(im)}i` : `${sig(re)} ${im < 0 ? '−' : '+'} ${sig(Math.abs(im))}i`;
      return [{ label: 'Result', value: re, text }, { label: 'Real part', value: re }, { label: 'Imaginary part', value: im }, { label: 'Magnitude |z|', value: Math.hypot(re, im) }, { label: 'Angle (degrees)', value: (Math.atan2(im, re) * 180) / Math.PI }];
    },
    formula: ['(a + bi)(c + di) = (ac − bd) + (ad + bc)i', '(a + bi) ÷ (c + di) = ((ac + bd) + (bc − ad)i) ÷ (c² + d²)'],
    examples: [{ op: 'mul', a: 3, b: 4, c: 1, d: 2 }, { op: 'add', a: 2, b: 3, c: 4, d: -5 }, { op: 'div', a: 1, b: 1, c: 1, d: -1 }],
    faqs: [
      { q: 'How do I multiply complex numbers?', a: 'Expand like brackets and use i² = −1. (3 + 4i)(1 + 2i) = 3 + 6i + 4i + 8i² = −5 + 10i.' },
      { q: 'What is the magnitude of a complex number?', a: 'Its distance from zero on the complex plane, √(a² + b²). For 3 + 4i that is 5.' },
    ],
    related: ['quadratic-equation-solver', 'square-root-calculator', 'trigonometry-calculator'],
    ref: { question: 'What are the powers of i?', note: 'i is the square root of −1.', columns: ['Power', 'Value'], rows: () => [['i¹', 'i'], ['i²', '−1'], ['i³', '−i'], ['i⁴', '1'], ['i⁵', 'i']] },
    checks: [{ text: '−5 + 10i' }, { values: { op: 'add', a: 2, b: 3, c: 4, d: -5 }, text: '6 − 2i' }],
  }),
  spec({
    slug: 'hex-calculator',
    name: 'Hex calculator',
    group: 'maths',
    emoji: '🔣',
    summary: 'Add, subtract, multiply or divide hexadecimal numbers.',
    topic: 'hexadecimal arithmetic',
    what: 'Hexadecimal is base 16, using the digits 0 to 9 and A to F. This calculator does arithmetic on hex numbers and shows decimal and binary too.',
    keywords: 'hex calculator hexadecimal add subtract multiply divide base 16 binary decimal bitwise and or xor',
    fields: [txt('a', 'First hex number', 'FF'), sel('op', 'Operation', 'add', [['add', 'Add (+)'], ['sub', 'Subtract (−)'], ['mul', 'Multiply (×)'], ['div', 'Divide (whole quotient)'], ['mod', 'Remainder'], ['and', 'AND'], ['or', 'OR'], ['xor', 'XOR']]), txt('b', 'Second hex number', '1A')],
    solve: (v) => {
      const clean = (t: string) => t.trim().replace(/^0x/i, '');
      const [ta, tb] = [clean(s(v, 'a')), clean(s(v, 'b'))];
      if (!/^[0-9a-f]{1,30}$/i.test(ta) || !/^[0-9a-f]{1,30}$/i.test(tb)) return 'Use hex digits only: 0 to 9 and A to F (up to 30 digits).';
      const [a, b] = [BigInt('0x' + ta), BigInt('0x' + tb)];
      let r: bigint;
      switch (s(v, 'op')) {
        case 'add': r = a + b; break;
        case 'sub': r = a - b; break;
        case 'mul': r = a * b; break;
        case 'div': if (b === 0n) return 'You cannot divide by zero.'; r = a / b; break;
        case 'mod': if (b === 0n) return 'You cannot divide by zero.'; r = a % b; break;
        case 'and': r = a & b; break;
        case 'or': r = a | b; break;
        default: r = a ^ b;
      }
      const neg = r < 0n;
      const mag = neg ? -r : r;
      return [{ label: 'Result (hex)', value: Number(r), text: `${neg ? '−' : ''}${mag.toString(16).toUpperCase()}` }, { label: 'Result (decimal)', value: Number(r), text: r.toString().replace('-', '−') }, { label: 'Result (binary)', value: Number(r), text: `${neg ? '−' : ''}${mag.toString(2)}` }];
    },
    formula: ['Each hex digit is worth 16 times the digit to its right', 'A = 10, B = 11, C = 12, D = 13, E = 14, F = 15'],
    examples: [{ a: 'FF', op: 'add', b: '1' }, { a: '1A', op: 'mul', b: '10' }, { a: 'FF', op: 'and', b: '0F' }, { a: 'A', op: 'sub', b: 'FF' }],
    faqs: [
      { q: 'How do I add hex numbers?', a: 'Add digit by digit from the right and carry when a column passes F (15). FF + 1A = 119 in hex, which is 281 in decimal.' },
      { q: 'Why do programmers use hex?', a: 'Each hex digit is exactly four bits, so hex is a compact way to write binary values such as colours and memory addresses.' },
    ],
    related: ['scientific-calculator', 'basic-calculator', 'remainder-calculator'],
    ref: { question: 'What are the hex values of 0 to 15?', note: 'One hex digit holds four bits.', columns: ['Decimal', 'Hex', 'Binary'], rows: () => Array.from({ length: 16 }, (_, k) => [String(k), k.toString(16).toUpperCase(), k.toString(2).padStart(4, '0')]) },
    checks: [{ text: '119' }, { values: { op: 'mul', a: '1A', b: '10' }, text: '1A0' }],
  }),
];
