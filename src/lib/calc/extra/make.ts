import { fail, num, sel, type CalcDef, type Faq, type Field, type GroupId, type Result, type Values } from '../types';

/**
 * A compact way to define the many single-formula calculators (electricity, lighting, wire, maths). One `Spec` gives the whole page:
 * the answer-first text, the worked example, the step-by-step working, the shortcut example buttons, the reference table and the
 * FAQs are all built from the spec and from the calculator itself, so no number on a page can drift from what the tool computes.
 * Every calculator made here is English only (see CalcDef.englishOnly).
 */
export { fail, num, sel };

/** A number with up to 6 significant digits: 2300 -> "2,300", 0.0435 -> "0.0435", 1.602e-19 -> "1.60218e-19". */
export function sig(x: number): string {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e-4 && a < 1e12) return x.toLocaleString('en-US', { maximumSignificantDigits: 6 }).replace('-', '−');
  return x.toExponential(5).replace(/\.?0+e/, 'e').replace('e+', 'e').replace('-', '−');
}

export interface Out {
  /** "Power (W)": the unit in brackets is shown after the number in sentences. */
  label: string;
  value: number;
}

export interface Spec {
  slug: string;
  name: string;
  group: GroupId;
  emoji: string;
  summary: string;
  /** How the topic reads in "How is {topic} calculated?" */
  topic: string;
  /** One plain sentence saying what this is (about 15 to 25 words). */
  what: string;
  keywords: string;
  title?: string;
  description?: string;
  fields: Field[];
  /** The results (the first is the headline), or a plain error message. */
  solve: (v: Values) => Out[] | string;
  /** One line per step; the first line is the headline formula, with no full stop at the end. */
  formula: string[];
  how?: string[];
  /** Working lines for the "Step by step" box; the default shows the formula, the values and the result. */
  steps?: (v: Values, out: Out[]) => string[];
  /** Shortcut examples: overrides of the default values. */
  examples: Values[];
  /** Two or three questions specific to this calculator. */
  faqs: Faq[];
  related: [string, string, string];
  /** A reference table: vary one field over `values`, show these results (all of them by default). */
  ref: { question: string; note: string; field: string; values: number[]; show?: number[] };
  /** Known answers to check in the unit tests: first result for the default values or the given overrides. */
  checks?: { values?: Values; first: number }[];
}

export const CHECKS: { slug: string; values: Values; first: number }[] = [];

const split = (label: string): { name: string; unit: string } => {
  const m = /^(.*?)\s*\(([^)]+)\)$/.exec(label);
  return m ? { name: m[1]!, unit: m[2]! } : { name: label, unit: '' };
};
const lc = (s: string) => (/^[A-Z]{2}/.test(s) || s.length === 0 ? s : s[0]!.toLowerCase() + s.slice(1));
const say = (label: string, value: string) => {
  const { name, unit } = split(label);
  return unit ? `${lc(name)} ${value} ${unit}` : `${lc(name)} ${value}`;
};
const joinAnd = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const valueText = (f: Field, v: Values): string => {
  const x = v[f.id];
  if (f.kind === 'select') return f.options.find((o) => o.value === x)?.label ?? String(x);
  if (f.kind === 'number') return sig(Number(x));
  return String(x);
};
/** "current 10 A, voltage 230 V": the inputs as words. */
export function inputsText(fields: readonly Field[], v: Values): string {
  return joinAnd(
    fields.map((f) => {
      if (f.kind === 'select') return lc(valueText(f, v));
      return say(f.label, valueText(f, v));
    }),
  );
}
const outText = (o: Out) => {
  const { name, unit } = split(o.label);
  return `the ${lc(name)} is ${sig(o.value)}${unit ? ' ' + unit : ''}`;
};

export function make(spec: Spec): CalcDef {
  const defaults: Values = Object.fromEntries(spec.fields.map((f) => [f.id, f.default]));
  const run = (v: Values): Out[] | string => {
    let out: Out[] | string;
    try {
      out = spec.solve(v);
    } catch {
      return 'Those numbers cannot be used. Check each box.';
    }
    if (typeof out === 'string') return out;
    if (out.some((o) => !Number.isFinite(o.value))) return 'Those numbers give no real answer. Check each box.';
    return out;
  };
  const base = run(defaults);
  if (typeof base === 'string') throw new Error(`${spec.slug}: the default values give an error: ${base}`);
  const sentence = `With ${inputsText(spec.fields, defaults)}, ${outText(base[0]!)}.`;
  const stepsFor = (v: Values, out: Out[]): string[] =>
    spec.steps
      ? spec.steps(v, out)
      : [`Formula: ${spec.formula[0]}.`, `Your values: ${inputsText(spec.fields, v)}.`, `Result: ${out.map((o) => `${o.label} = ${sig(o.value)}`).join('; ')}.`];

  const compute = (v: Values): Result => {
    const out = run(v);
    if (typeof out === 'string') return fail(out);
    return {
      metrics: out.map((o, i) => ({ label: o.label, value: sig(o.value), kind: 'text' as const, ...(i === 0 ? { big: true } : {}) })),
      steps: stepsFor(v, out),
    };
  };

  const chipLabel = (over: Values): string =>
    joinAnd(
      Object.entries(over).map(([id, x]) => {
        const f = spec.fields.find((q) => q.id === id)!;
        if (f.kind === 'select') return valueText(f, { [id]: x });
        const { name, unit } = split(f.label);
        return unit ? `${sig(Number(x))} ${unit}` : `${lc(name)} ${sig(Number(x))}`;
      }),
    ).replace(/ and /g, ', ');

  const refRows = spec.ref.values.map((x) => {
    const out = run({ ...defaults, [spec.ref.field]: x });
    if (typeof out === 'string') throw new Error(`${spec.slug}: reference value ${x}: ${out}`);
    const show = spec.ref.show ?? out.map((_, i) => i);
    return [sig(x), ...show.map((i) => sig(out[i]!.value))];
  });
  const refField = spec.fields.find((f) => f.id === spec.ref.field)!;
  const show = spec.ref.show ?? base.map((_, i) => i);

  const exampleSteps = stepsFor(defaults, base).join(' ');
  const inputsNeeded = joinAnd(spec.fields.map((f) => lc(split(f.label).name)));
  const faqs: Faq[] = [
    { q: `What do I enter in the ${spec.name.toLowerCase()}?`, a: `Enter ${inputsNeeded}. The calculator returns ${joinAnd(base.map((o) => lc(split(o.label).name)))} straight away, and everything is worked out in your browser.` },
    { q: `What is the answer for the example values?`, a: sentence },
    ...spec.faqs,
  ].slice(0, 6);

  const title = spec.title ?? (`${spec.name}: formula and worked examples`.length <= 59 ? `${spec.name}: formula and worked examples` : `${spec.name}: formula and examples`.length <= 59 ? `${spec.name}: formula and examples` : spec.name);
  const description = spec.description ?? `Free ${spec.name.toLowerCase()}. ${spec.summary}`;

  return {
    slug: spec.slug,
    name: spec.name,
    group: spec.group,
    emoji: spec.emoji,
    summary: spec.summary,
    quick: `Enter the values and read the answer. ${sentence}`,
    keywords: `${spec.keywords} ${spec.slug.replace(/-/g, ' ')}`,
    title,
    description,
    fields: spec.fields,
    compute,
    formula: spec.formula,
    example: `${sentence} The working: ${exampleSteps}`,
    how: spec.how ?? [
      `${spec.what} Enter your numbers and the result updates as you type, with the working shown step by step.`,
      `The formula is ${spec.formula[0]}. Use the example buttons to fill in typical values, or change any box to try your own.`,
    ],
    faqs,
    related: spec.related,
    englishOnly: true,
    meta: { topic: spec.topic, what: spec.what },
    referenceTable: { question: spec.ref.question, note: spec.ref.note, columns: [refField.label, ...show.map((i) => base[i]!.label)], rows: refRows },
    examples: spec.examples.map((over) => ({ label: chipLabel(over), values: over })),
  };
}

/** Make a calculator and register its known answers for the unit tests. */
export function build(spec: Spec): CalcDef {
  for (const c of spec.checks ?? []) CHECKS.push({ slug: spec.slug, values: c.values ?? {}, first: c.first });
  return make(spec);
}
