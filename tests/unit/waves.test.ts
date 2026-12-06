import { describe, expect, it } from 'vitest';
import { CALCULATORS, calcPath } from '../../src/lib/calc';
import { GUIDES, guidePath } from '../../src/lib/guides';
import { CALC_WAVES, GUIDE_WAVES, RELEASED_WAVE, WAVE_1_EXTRAS, isHeldBack, waveOfPath } from '../../src/lib/waves';

describe('phased release waves', () => {
  it('give every English-only calculator exactly one wave, and name only calculators that exist', () => {
    const waved = Object.values(CALC_WAVES).flat();
    expect(new Set(waved).size, 'a slug is in two waves').toBe(waved.length);
    for (const s of waved) expect(CALCULATORS.some((c) => c.slug === s), s).toBe(true);
    for (const s of WAVE_1_EXTRAS) {
      expect(CALCULATORS.some((c) => c.slug === s), s).toBe(true);
      expect(waved, `${s} is in wave 1 and a later wave`).not.toContain(s);
    }
    for (const c of CALCULATORS.filter((x) => x.englishOnly)) expect(waved.includes(c.slug) || WAVE_1_EXTRAS.includes(c.slug), c.slug).toBe(true);
  });

  it('keep every calculator that is not English only, and every guide not listed, in wave 1', () => {
    for (const c of CALCULATORS.filter((x) => !x.englishOnly)) expect(waveOfPath(calcPath(c.slug)), c.slug).toBe(1);
    for (const [slug, w] of Object.entries(GUIDE_WAVES)) {
      const g = GUIDES.find((x) => x.slug === slug);
      expect(g?.englishOnly, slug).toBe(true);
      expect(waveOfPath(guidePath(slug))).toBe(w);
    }
    for (const g of GUIDES.filter((x) => !x.englishOnly)) expect(waveOfPath(guidePath(g.slug)), g.slug).toBe(1);
  });

  it('never release a guide before the calculators it is about', () => {
    for (const g of GUIDES.filter((x) => x.englishOnly)) {
      const earliest = Math.min(...g.calcs.map((c) => waveOfPath(calcPath(c))));
      expect(waveOfPath(guidePath(g.slug)), g.slug).toBeGreaterThanOrEqual(earliest);
    }
  });

  it('hold back only pages of waves that are not released', () => {
    expect(RELEASED_WAVE).toBeGreaterThanOrEqual(1);
    expect(isHeldBack('/')).toBe(false);
    expect(isHeldBack('/emi-calculator/')).toBe(false);
    expect(isHeldBack('/ohms-law-calculator/')).toBe(RELEASED_WAVE < 1);
    expect(isHeldBack(calcPath('standard-deviation-calculator'))).toBe(RELEASED_WAVE < 5);
    expect(waveOfPath('/guides/lumens-lux-and-watts/')).toBe(4);
  });
});

describe('wave 2 pages have a real scenario, a common mistake and a check', () => {
  it('say so in "How it works", with the result worked out by the calculator', async () => {
    const { calcBySlug } = await import('../../src/lib/calc');
    for (const slug of CALC_WAVES[2]!) {
      const how = calcBySlug(slug)!.how.join(' ');
      expect(how, `${slug} scenario`).toMatch(/ With .+, the .+ is /);
      expect(how, `${slug} mistake`).toContain('A common mistake:');
      expect(how, `${slug} check`).toContain('Check your answer:');
    }
  });
});
