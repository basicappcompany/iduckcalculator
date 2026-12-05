import { n, s, type CalcDef } from '../types';
import { build, list, num, sel, sig, txt, type Spec } from './make';

/** Money and school calculators (mortgage, effective interest rate, VAT, grades). Country-neutral: amounts follow the currency chosen in Settings. */
const spec = (x: Spec): CalcDef => build(x);
const pmt = (loan: number, annualPct: number, years: number) => {
  const r = annualPct / 1200;
  const m = years * 12;
  return r === 0 ? loan / m : (loan * r) / (1 - (1 + r) ** -m);
};
const LETTERS: [number, string][] = [[4, 'A'], [3.7, 'A−'], [3.3, 'B+'], [3, 'B'], [2.7, 'B−'], [2.3, 'C+'], [2, 'C'], [1.7, 'C−'], [1.3, 'D+'], [1, 'D'], [0, 'F']];
const letterFor = (gpa: number) => LETTERS.reduce((best, cur) => (Math.abs(cur[0] - gpa) < Math.abs(best[0] - gpa) - 1e-9 ? cur : best))[1];
const pctLetter = (p: number) => (p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : 'F');

export const MONEY_GRADES: CalcDef[] = [
  spec({
    slug: 'mortgage-calculator',
    name: 'Mortgage calculator',
    group: 'loans',
    emoji: '🏠',
    summary: 'Work out the monthly mortgage payment with property tax and insurance.',
    topic: 'a mortgage payment',
    what: 'A mortgage payment repays the loan with interest every month, plus property tax and insurance.',
    keywords: 'mortgage calculator monthly payment home loan down payment property tax insurance principal interest',
    fields: [
      num('price', 'Price', 400000, { unit: 'money', min: 0, step: 5000 }),
      num('down', 'Down payment', 20, { unit: 'percent', min: 0, max: 100, step: 1 }),
      num('rate', 'Rate', 6.5, { unit: 'percent', min: 0, step: 0.1, hint: 'Interest rate for a year.' }),
      num('years', 'Term', 30, { unit: 'years', min: 1, max: 50, step: 1, hint: 'Loan term in years.' }),
      num('tax', 'Tax', 1.2, { unit: 'percent', min: 0, step: 0.1, hint: 'Property tax for a year, as a percent of the price.' }),
      num('ins', 'Insurance', 1200, { unit: 'money', min: 0, step: 100, hint: 'Home insurance for a year.' }),
    ],
    solve: (v) => {
      const loan = n(v, 'price') * (1 - n(v, 'down') / 100);
      if (!(n(v, 'price') > 0) || !(n(v, 'years') > 0)) return 'Enter the home price and the loan term.';
      if (n(v, 'down') >= 100) return 'The down payment must be below 100%.';
      const pi = pmt(loan, n(v, 'rate'), n(v, 'years'));
      const tax = (n(v, 'price') * n(v, 'tax')) / 1200;
      const ins = n(v, 'ins') / 12;
      return [
        { label: 'Total monthly payment', value: pi + tax + ins, money: true },
        { label: 'Principal and interest', value: pi, money: true },
        { label: 'Property tax (a month)', value: tax, money: true },
        { label: 'Insurance (a month)', value: ins, money: true },
        { label: 'Loan amount', value: loan, money: true },
        { label: 'Total interest over the loan', value: pi * n(v, 'years') * 12 - loan, money: true },
      ];
    },
    formula: ['M = L × r ÷ (1 − (1 + r)^−n)', 'r = rate ÷ 12 ÷ 100 and n = years × 12'],
    examples: [{ price: 300000, down: 10, rate: 7 }, { price: 500000, down: 25, years: 15 }, { price: 250000, down: 5, rate: 5.5, tax: 0.8, ins: 900 }],
    faqs: [
      { q: 'How is a mortgage payment calculated?', a: 'The loan amount, the monthly rate and the number of months go into M = L × r ÷ (1 − (1 + r)^−n). A 320,000 loan at 6.5% over 30 years is 2,022.62 a month before tax and insurance.' },
      { q: 'What does the down payment change?', a: 'A bigger down payment means a smaller loan, so a lower payment and less interest. Under 20% down, lenders often add mortgage insurance, which this calculator leaves out.' },
      { q: 'Does it include other costs?', a: 'It includes property tax and home insurance. It leaves out mortgage insurance, HOA fees and closing costs.' },
    ],
    related: ['home-loan-emi-calculator', 'emi-calculator', 'loan-prepayment-calculator'],
    ref: { question: 'How does the interest rate change the payment on a 320,000 loan?', note: '30 years, principal and interest only, plus tax and insurance as set above.', field: 'rate', values: [4, 5, 6, 6.5, 7, 8], show: [0, 1] },
    checks: [{ first: 2522.6177 }],
  }),
  spec({
    slug: 'effective-interest-rate-calculator',
    name: 'Effective interest rate calculator',
    group: 'savings',
    emoji: '💹',
    summary: 'Convert a nominal rate to the effective annual rate for any compounding.',
    topic: 'the effective interest rate',
    what: 'The effective annual rate is the true yearly interest once compounding is counted, so it is higher than the stated rate whenever interest compounds more than once a year.',
    keywords: 'effective interest rate calculator apy ear annual percentage yield nominal apr compounding',
    fields: [num('r', 'Nominal rate (a year)', 12, { unit: 'percent', min: 0, step: 0.25 }), sel('m', 'Compounded', '12', [['1', 'Yearly'], ['2', 'Half-yearly'], ['4', 'Quarterly'], ['12', 'Monthly'], ['52', 'Weekly'], ['365', 'Daily'], ['0', 'Continuously']]), num('p', 'Amount for the example', 10000, { unit: 'money', min: 0, step: 1000 })],
    solve: (v) => {
      const r = n(v, 'r') / 100;
      const m = n(v, 'm');
      const ear = m === 0 ? Math.exp(r) - 1 : (1 + r / m) ** m - 1;
      return [{ label: 'Effective annual rate (%)', value: ear * 100 }, { label: 'Difference from the nominal rate (%)', value: ear * 100 - n(v, 'r') }, { label: 'Interest in one year', value: n(v, 'p') * ear, money: true }, { label: 'Balance after one year', value: n(v, 'p') * (1 + ear), money: true }];
    },
    formula: ['Effective rate = (1 + r ÷ m)^m − 1', 'Continuous compounding: eʳ − 1'],
    examples: [{ r: 12, m: '12' }, { r: 6, m: '365' }, { r: 8, m: '4' }, { r: 5, m: '0' }],
    faqs: [
      { q: 'What is the difference between nominal and effective rate?', a: 'The nominal rate is the quoted one. The effective rate adds the effect of compounding. 12% compounded monthly is 12.6825% effective.' },
      { q: 'Is the effective rate the same as APY?', a: 'Yes. APY (annual percentage yield) and EAR (effective annual rate) are the same idea.' },
    ],
    related: ['compound-interest-calculator', 'simple-interest-calculator', 'cagr-calculator'],
    ref: { question: 'What is the effective rate of a 12% nominal rate at each compounding?', note: 'Nominal 12% a year.', columns: ['Compounded', 'Effective rate'], rows: () => [['Yearly', 1], ['Half-yearly', 2], ['Quarterly', 4], ['Monthly', 12], ['Weekly', 52], ['Daily', 365]].map(([name, m]) => [name as string, `${sig(((1 + 0.12 / (m as number)) ** (m as number) - 1) * 100)}%`]) },
    checks: [{ first: 12.6825 }],
  }),
  spec({
    slug: 'vat-calculator',
    name: 'VAT calculator',
    group: 'maths',
    emoji: '🧾',
    summary: 'Add VAT to a price, or take it out of a price that already includes it.',
    topic: 'VAT',
    what: 'VAT is a percentage added to a price. To add it, multiply by one plus the rate; to remove it, divide the price by that same number.',
    keywords: 'vat calculator value added tax add remove inclusive exclusive net gross sales tax',
    fields: [sel('mode', 'What is the amount?', 'add', [['add', 'A price without VAT (add VAT)'], ['remove', 'A price with VAT included (remove VAT)']]), num('amt', 'Amount', 100, { unit: 'money', min: 0, step: 10 }), num('rate', 'VAT rate', 20, { unit: 'percent', min: 0, step: 1 })],
    solve: (v) => {
      const f = 1 + n(v, 'rate') / 100;
      const add = s(v, 'mode') === 'add';
      const net = add ? n(v, 'amt') : n(v, 'amt') / f;
      const gross = add ? n(v, 'amt') * f : n(v, 'amt');
      return [add ? { label: 'Price with VAT', value: gross, money: true } : { label: 'Price without VAT', value: net, money: true }, { label: 'VAT amount', value: gross - net, money: true }, add ? { label: 'Price without VAT', value: net, money: true } : { label: 'Price with VAT', value: gross, money: true }];
    },
    formula: ['Price with VAT = price × (1 + rate ÷ 100)', 'Price without VAT = price with VAT ÷ (1 + rate ÷ 100)'],
    examples: [{ mode: 'add', amt: 100, rate: 20 }, { mode: 'remove', amt: 120, rate: 20 }, { mode: 'add', amt: 49.99, rate: 5 }, { mode: 'remove', amt: 1000, rate: 19 }],
    faqs: [
      { q: 'How do I add VAT to a price?', a: 'Multiply by 1 plus the rate. At 20%, 100 becomes 100 × 1.2 = 120, of which 20 is VAT.' },
      { q: 'How do I take VAT out of a price?', a: 'Divide by 1 plus the rate, not by subtracting the percentage. 120 at 20% is 120 ÷ 1.2 = 100, not 96.' },
      { q: 'What VAT rate should I use?', a: 'Use the rate that applies to your goods in your country. Rates differ by country and by product type; this calculator does not assume one.' },
    ],
    related: ['gst-calculator', 'discount-calculator', 'percentage-calculator'],
    ref: { question: 'What is a price of 100 with VAT at different rates?', note: 'Price without VAT: 100.', field: 'rate', values: [5, 7, 10, 15, 19, 20, 25], show: [0, 1] },
    checks: [{ first: 120 }, { values: { mode: 'remove', amt: 120 }, first: 100 }],
  }),

  spec({
    slug: 'final-grade-calculator',
    name: 'Final grade calculator',
    group: 'students',
    emoji: '🎓',
    summary: 'Find the score you need on the final exam to reach your target grade.',
    topic: 'the score needed on a final exam',
    what: 'The score needed on a final is the target minus your current share of the grade, divided by the final’s weight.',
    keywords: 'final grade calculator what do i need on my final exam target grade weight percent',
    fields: [num('cur', 'Current', 82, { unit: 'percent', min: 0, step: 1, hint: 'Your grade now, before the final.' }), num('want', 'Target', 85, { unit: 'percent', min: 0, step: 1, hint: 'The grade you want for the course.' }), num('w', 'Final weight', 30, { unit: 'percent', min: 0, max: 100, step: 5, hint: 'How much of the course grade the final is worth.' })],
    solve: (v) => {
      const w = n(v, 'w') / 100;
      if (!(w > 0) || w > 1) return 'The final exam weight must be between 0% and 100%.';
      const need = (n(v, 'want') - n(v, 'cur') * (1 - w)) / w;
      return [{ label: 'Score needed on the final (%)', value: need }, { label: 'Grade without the final counted (%)', value: n(v, 'cur') * (1 - w) }];
    },
    formula: ['Needed = (target − current × (1 − weight)) ÷ weight'],
    steps: (v, o) => [`Weight of the final: ${sig(n(v, 'w'))}%, so the rest of the course is ${sig(100 - n(v, 'w'))}%.`, `Points already earned: ${sig(n(v, 'cur'))}% × ${sig(1 - n(v, 'w') / 100)} = ${sig(o[1]!.value)}.`, `Needed on the final = (${sig(n(v, 'want'))} − ${sig(o[1]!.value)}) ÷ ${sig(n(v, 'w') / 100)} = ${sig(o[0]!.value)}%.`],
    examples: [{ cur: 90, want: 90, w: 20 }, { cur: 70, want: 80, w: 40 }, { cur: 85, want: 70, w: 25 }],
    faqs: [
      { q: 'How do I find what I need on my final?', a: 'Subtract your current grade’s share from the target and divide by the final’s weight. With 82% now, a target of 85% and a final worth 30%, you need 92%.' },
      { q: 'What if the answer is over 100?', a: 'Then the target is out of reach with this final alone, unless extra credit is offered. A negative answer means you already have enough.' },
    ],
    related: ['grade-calculator', 'weighted-average-calculator', 'gpa-calculator'],
    ref: { question: 'What do you need on the final for each target?', note: 'Current grade 82%, final worth 30%.', field: 'want', values: [70, 75, 80, 85, 90, 95], show: [0] },
    checks: [{ first: 92 }],
  }),
  spec({
    slug: 'grade-calculator',
    name: 'Grade calculator',
    group: 'students',
    emoji: '📝',
    summary: 'Turn points earned out of points possible into a percentage and letter grade.',
    topic: 'a grade',
    what: 'A grade is the points earned divided by the points possible, as a percentage.',
    keywords: 'grade calculator percentage points earned possible letter grade score assignments',
    fields: [txt('e', 'Earned', '18, 25, 40', 'Points earned on each item, separated by commas or spaces.'), txt('p', 'Possible', '20, 30, 50', 'Points possible on each item, in the same order.')],
    solve: (v) => {
      const e = list(s(v, 'e'));
      const p = list(s(v, 'p'));
      if (typeof e === 'string') return e;
      if (typeof p === 'string') return p;
      if (e.length !== p.length) return `You entered ${e.length} scores and ${p.length} maximums. They must match.`;
      const [te, tp] = [e.reduce((a, b) => a + b, 0), p.reduce((a, b) => a + b, 0)];
      if (!(tp > 0)) return 'The points possible must add up to more than zero.';
      return [{ label: 'Grade (%)', value: (te / tp) * 100 }, { label: 'Letter grade', value: (te / tp) * 100, text: pctLetter((te / tp) * 100) }, { label: 'Points earned', value: te }, { label: 'Points possible', value: tp }];
    },
    formula: ['Grade (%) = points earned ÷ points possible × 100', 'A 90+, B 80 to 89, C 70 to 79, D 60 to 69, F below 60'],
    examples: [{ e: '9, 8, 10', p: '10, 10, 10' }, { e: '45, 38', p: '50, 50' }, { e: '70', p: '100' }],
    faqs: [
      { q: 'How do I calculate my grade?', a: 'Add up the points you earned, add up the points possible, divide and multiply by 100. 83 out of 100 is 83%.' },
      { q: 'Which letter scale does it use?', a: 'The common US scale: A from 90, B from 80, C from 70, D from 60. Your school may use a different one.' },
    ],
    related: ['final-grade-calculator', 'marks-percentage-calculator', 'gpa-to-letter-grade-calculator'],
    ref: { question: 'What letter grade is each percentage?', note: 'Common US scale.', columns: ['Percentage', 'Letter grade'], rows: () => [95, 90, 85, 80, 75, 70, 65, 60, 55].map((p) => [`${p}%`, pctLetter(p)]) },
    checks: [{ first: 83 }, { values: { e: '9, 8, 10', p: '10, 10, 10' }, first: 90 }],
  }),
  spec({
    slug: 'gpa-to-letter-grade-calculator',
    name: 'GPA to letter grade calculator',
    group: 'students',
    emoji: '🎓',
    summary: 'Convert a GPA on the 4.0 scale to the nearest letter grade.',
    topic: 'a GPA to a letter grade',
    what: 'On the 4.0 scale each letter grade has a grade-point value, and a GPA maps to the nearest one.',
    keywords: 'gpa to letter grade calculator convert 4.0 scale a b c d f',
    fields: [num('g', 'GPA (0 to 4.0)', 3.5, { min: 0, max: 4, step: 0.1 })],
    solve: (v) => (n(v, 'g') < 0 || n(v, 'g') > 4 ? 'Enter a GPA between 0 and 4.0.' : [{ label: 'Letter grade', value: n(v, 'g'), text: letterFor(n(v, 'g')) }, { label: 'GPA entered', value: n(v, 'g') }]),
    formula: ['Letter grade = the grade with the nearest points', 'A 4.0, A− 3.7, B+ 3.3, B 3.0, B− 2.7, C+ 2.3, C 2.0, C− 1.7, D+ 1.3, D 1.0, F 0'],
    examples: [{ g: 4 }, { g: 3 }, { g: 2.5 }, { g: 1.2 }],
    faqs: [
      { q: 'What letter grade is a 3.5 GPA?', a: 'It sits between A− (3.7) and B+ (3.3), and the calculator rounds ties up, so 3.5 is A−.' },
      { q: 'Do all schools use the same scale?', a: 'No. Some give A+ 4.3 or have no plus and minus grades. Use the scale your school publishes.' },
    ],
    related: ['letter-grade-to-gpa-calculator', 'gpa-calculator', 'grade-calculator'],
    ref: { question: 'What letter grade is each GPA?', note: 'Nearest grade on the 4.0 scale.', columns: ['GPA', 'Letter grade'], rows: () => [4, 3.7, 3.5, 3.3, 3, 2.5, 2, 1.5, 1, 0.5, 0].map((g) => [g.toFixed(1), letterFor(g)]) },
    checks: [{ text: 'A−' }, { values: { g: 3 }, text: 'B' }, { values: { g: 0.4 }, text: 'F' }],
  }),
  spec({
    slug: 'letter-grade-to-gpa-calculator',
    name: 'Letter grade to GPA calculator',
    group: 'students',
    emoji: '🎓',
    summary: 'Convert a letter grade to grade points on the 4.0 scale.',
    topic: 'a letter grade to GPA points',
    what: 'On the 4.0 scale each letter grade is worth fixed grade points, from A at 4.0 down to F at 0.',
    keywords: 'letter grade to gpa calculator convert 4.0 scale grade points',
    fields: [sel('l', 'Letter grade', 'B+', LETTERS.map(([, l]) => [l, l] as const))],
    solve: (v) => {
      const hit = LETTERS.find(([, l]) => l === s(v, 'l'));
      return hit ? [{ label: 'Grade points', value: hit[0] }] : 'Pick a letter grade.';
    },
    formula: ['Grade points = the value of the letter on the 4.0 scale', 'A 4.0, A− 3.7, B+ 3.3, B 3.0, B− 2.7, C+ 2.3, C 2.0, C− 1.7, D+ 1.3, D 1.0, F 0'],
    examples: [{ l: 'A' }, { l: 'B−' }, { l: 'C+' }, { l: 'F' }],
    faqs: [
      { q: 'What GPA is a B+?', a: '3.3 on the common 4.0 scale.' },
      { q: 'How do I find a GPA from several grades?', a: 'Average the grade points, weighting each by the course credits. The GPA calculator does that.' },
    ],
    related: ['gpa-to-letter-grade-calculator', 'gpa-calculator', 'grade-calculator'],
    ref: { question: 'How many grade points is each letter grade?', note: 'Common 4.0 scale.', columns: ['Letter grade', 'Grade points'], rows: () => LETTERS.map(([p, l]) => [l, p.toFixed(1)]) },
    checks: [{ first: 3.3 }, { values: { l: 'F' }, first: 0 }],
  }),
];
