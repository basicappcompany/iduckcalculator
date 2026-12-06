import { describe, expect, it } from 'vitest';
import { calcBySlug, defaultValues } from '../../src/lib/calc';
import { GUIDES_EXTRA } from '../../src/lib/extra-guides';
import { guidesFor } from '../../src/lib/guides';

/** The metric values a calculator gives, as numbers in label order. */
const out = (slug: string, over: Record<string, string | number> = {}): number[] => {
  const d = calcBySlug(slug)!;
  const r = d.compute({ ...defaultValues(d), ...over });
  expect(r.error, slug).toBeUndefined();
  return r.metrics.map((m) => Number(String(m.value).replace(/,/g, '').replace('−', '-')));
};
const text = (slug: string) => JSON.stringify(GUIDES_EXTRA.find((g) => g.slug === slug));
const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

describe('the English-only guides', () => {
  it('are marked English only and left out of the other languages', () => {
    for (const g of GUIDES_EXTRA) {
      expect(g.englishOnly, g.slug).toBe(true);
      expect(guidesFor('de').map((x) => x.slug)).not.toContain(g.slug);
      expect(guidesFor('en').map((x) => x.slug)).toContain(g.slug);
      for (const r of g.related) expect(GUIDES_EXTRA.map((x) => x.slug), `${g.slug} -> ${r}`).toContain(r);
      for (const c of g.calcs) expect(calcBySlug(c)?.englishOnly, `${g.slug} -> ${c}`).toBe(true);
    }
  });

  it('amps to watts', () => {
    const t = text('how-to-convert-amps-to-watts');
    expect(t).toContain(fmt(out('amps-to-watts-calculator', { i: 20, v: 120, sys: 'dc' })[0]!));
    expect(t).toContain(fmt(out('amps-to-watts-calculator', { i: 16, v: 230, sys: 'ac1', pf: 0.9 })[0]!));
    expect(t).toContain(fmt(out('amps-to-watts-calculator', { i: 16, v: 230, sys: 'ac1', pf: 0.9 })[2]!));
    expect(t).toContain(fmt(out('amps-to-watts-calculator', { i: 10, v: 120, sys: 'dc' })[0]!));
    expect(t).toContain(fmt(out('amps-to-watts-calculator', { i: 10, v: 230, sys: 'dc' })[0]!));
    const three = out('amps-to-watts-calculator', { i: 10, v: 400, sys: 'ac3ll', pf: 0.8 });
    expect(t).toContain(fmt(three[0]!));
    expect(t).toContain(fmt(three[1]!, 2));
  });

  it('Ohm’s law', () => {
    const t = text('ohms-law-explained');
    expect(out('ohms-law-calculator', { v: 12, i: 0, r: 6, p: 0 }).slice(1)).toEqual([2, 6, 24]);
    const h = out('ohms-law-calculator', { v: 230, i: 10, r: 0, p: 0 });
    expect(h.slice(2)).toEqual([23, 2300]);
    const l = out('ohms-law-calculator', { v: 0, i: 0, r: 8, p: 100 });
    expect(t).toContain(fmt(l[0]!, 2));
    expect(t).toContain(fmt(l[1]!, 2));
    expect(230 ** 2 / 100).toBeCloseTo(529, 5);
    expect(t).toContain('529 Ω');
  });

  it('kVA, kW and the power factor', () => {
    const t = text('kva-vs-kw-and-power-factor');
    expect(out('kva-to-kw-calculator', { p: 100, pf: 0.8 })[0]).toBe(80);
    expect(fmt(out('kw-to-kva-calculator', { p: 40, pf: 0.9 })[0]!, 1)).toBe('44.4');
    const pf = out('power-factor-calculator', { p: 1840, s: 2300 });
    expect(pf[0]).toBeCloseTo(0.8, 6);
    expect(fmt(pf[1]!, 1)).toBe('36.9');
    expect(pf[2]).toBeCloseTo(1380, 6);
    expect(fmt(out('kva-to-amps-calculator', { p: 100, v: 400, sys: 'ac3ll' })[0]!, 1)).toBe('144.3');
    for (const s of ['80 kW', '44.4 kVA', '1,380 VAR', '36.9 degrees', '144.3 A']) expect(t, s).toContain(s);
  });

  it('electricity cost', () => {
    const t = text('how-to-calculate-electricity-cost');
    const c = out('energy-cost-calculator', { p: 2000, h: 1.5, rate: 12 });
    for (const n of c) expect(t).toContain(fmt(n));
    expect(2 * 1.5).toBe(3);
    const lamp = out('energy-cost-calculator', { p: 10, h: 24, rate: 8 });
    expect(lamp[0]).toBeCloseTo(1.92, 6);
    expect(t).toContain('1.92');
  });

  it('wire gauge and voltage drop', () => {
    const t = text('wire-gauge-and-voltage-drop');
    const a10 = out('awg-to-mm-calculator', { g: 10 });
    const a14 = out('awg-to-mm-calculator', { g: 14 });
    const a12 = out('awg-to-mm-calculator', { g: 12 });
    expect(t).toContain(fmt(a10[0]!, 2));
    expect(t).toContain(fmt(a14[0]!, 2));
    expect(t).toContain(fmt(a14[1]!, 2));
    expect(t).toContain(fmt(a10[1]!, 2));
    expect(t).toContain(fmt(a12[1]!, 2));
    const d14 = out('voltage-drop-calculator', { i: 15, l: 20, g: 14 });
    expect(t).toContain(fmt(d14[0]!, 2));
    expect(t).toContain(fmt(d14[1]!, 1));
    const d10 = out('voltage-drop-calculator', { i: 10, l: 30, g: 10 });
    expect(t).toContain(fmt(d10[0]!, 2));
    expect(t).toContain(fmt(d10[1]!, 2));
    const d12 = out('voltage-drop-calculator', { i: 10, l: 30, g: 12 });
    expect(t).toContain(fmt(d12[0]!, 2));
    expect(t).toContain(fmt(d12[1]!, 2));
    const al = out('voltage-drop-calculator', { i: 30, l: 50, g: 8, mat: 'al' });
    expect(t).toContain(fmt(al[0]!, 1));
    expect(t).toContain(fmt(al[1]!, 1));
  });

  it('lumens, lux and watts', () => {
    const t = text('lumens-lux-and-watts');
    expect(out('lumens-to-lux-calculator', { lm: 1000, a: 10 })[0]).toBe(100);
    const l = out('lumens-to-lux-calculator', { lm: 3000, a: 15 });
    expect(l[0]).toBe(200);
    expect(t).toContain(fmt(l[1]!, 1));
    expect(out('lumens-to-watts-calculator', { lm: 800, eff: 80 })[0]).toBe(10);
    expect(fmt(out('lumens-to-watts-calculator', { lm: 800, eff: 15 })[0]!)).toBe('53');
  });

  it('quadratic, Pythagoras and standard deviation', () => {
    const t = text('quadratic-formula-and-standard-deviation');
    expect(out('quadratic-equation-solver', { a: 1, b: -3, c: 2 })).toEqual([2, 1, 1, 1.5, -0.25]);
    const q = out('quadratic-equation-solver', { a: 2, b: 5, c: -3 });
    expect(q).toEqual([0.5, -3, 49, -1.25, -6.125]);
    expect(out('pythagorean-theorem-calculator', { mode: 'hyp', x: 5, y: 12 })[0]).toBe(13);
    expect(out('pythagorean-theorem-calculator', { mode: 'leg', x: 8, y: 17 })).toEqual([15, 60, 40]);
    expect(out('standard-deviation-calculator', { x: '2, 4, 4, 4, 5, 5, 7, 9', kind: 'pop' })).toEqual([2, 4, 5, 8]);
    const s = out('standard-deviation-calculator', { x: '10, 12, 23, 23, 16, 23, 21, 16', kind: 'sample' });
    expect(s[2]).toBe(18);
    expect(fmt(s[1]!, 2)).toBe('27.43');
    expect(fmt(s[0]!, 2)).toBe('5.24');
    for (const x of ['27.43', '5.24', 'x = −1.25', '−12', '1.732i']) expect(t, x).toContain(x);
  });
});
