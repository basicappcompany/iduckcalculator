import { describe, expect, it } from 'vitest';
import { CALCULATORS, calcBySlug, defaultValues } from '../../src/lib/calc';
import { CHECKS, sig } from '../../src/lib/calc/extra/make';

/** The first (headline) result of each new calculator, for the default values or the stated change, against hand-worked answers. */
const text = (slug: string, over: Record<string, string | number> = {}) => {
  const def = calcBySlug(slug)!;
  const r = def.compute({ ...defaultValues(def), ...over });
  expect(r.error, `${slug}: ${r.error}`).toBeUndefined();
  return String(r.metrics[0]!.value);
};
const first = (slug: string, over: Record<string, string | number> = {}) => {
  const def = calcBySlug(slug)!;
  const r = def.compute({ ...defaultValues(def), ...over });
  expect(r.error, `${slug}: ${r.error}`).toBeUndefined();
  return Number(String(r.metrics[0]!.value).replace(/,/g, '').replace('−', '-'));
};

describe('the English-only calculators', () => {
  it('give the hand-worked answers', () => {
    expect(CHECKS.length).toBeGreaterThan(40);
    for (const c of CHECKS) {
      const label = `${c.slug} ${JSON.stringify(c.values)}`;
      if (c.text !== undefined) expect(text(c.slug, c.values), label).toBe(c.text);
      else expect(first(c.slug, c.values), label).toBeCloseTo(c.first!, 1);
    }
  });
  it('are all marked English only, and have steps, example buttons and a reference table', () => {
    const extra = CALCULATORS.filter((c) => c.englishOnly);
    expect(extra.length).toBeGreaterThanOrEqual(40);
    for (const c of extra) {
      expect(c.meta, c.slug).toBeDefined();
      expect(c.referenceTable!.rows.length, `${c.slug} rows`).toBeGreaterThanOrEqual(3);
      expect(c.examples!.length, `${c.slug} examples`).toBeGreaterThanOrEqual(2);
      const r = c.compute(defaultValues(c));
      expect(r.steps!.length, `${c.slug} steps`).toBeGreaterThanOrEqual(2);
      for (const e of c.examples!) {
        const out = c.compute({ ...defaultValues(c), ...e.values });
        expect(out.error, `${c.slug} example "${e.label}": ${out.error}`).toBeUndefined();
      }
    }
  });
  it('formats numbers with up to 8 significant digits', () => {
    expect(sig(2300)).toBe('2,300');
    expect(sig(0.0435)).toBe('0.0435');
    expect(sig(1.602176634e-19)).toBe('1.6021766e−19');
    expect(sig(0)).toBe('0');
    expect(sig(479001600)).toBe('479,001,600');
    expect(sig(0.1 + 0.2)).toBe('0.3');
    expect(sig(-7.5)).toBe('−7.5');
  });
});
