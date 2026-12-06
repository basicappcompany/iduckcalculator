/**
 * Phased release to search engines. Nothing is removed: every page is live and works for visitors from the first day. A page that belongs
 * to a wave that is not released yet says `noindex,follow` and stays out of the sitemap and llms.txt; when its wave is released (one
 * number below, changed in a pull request) it becomes indexable. Every page not listed here is in wave 1.
 *
 * Why: a new domain that publishes hundreds of similar pages at once looks like scaled content to Google (docs/google-search-rules.md).
 * Releasing in waves lets each group be read, improved and measured first. Release the next wave only when the previous one is indexed and
 * shows impressions in Search Console (Pages report, then Performance), and not sooner than two weeks after the last release.
 *
 * This file imports nothing, so scripts/seo-audit.mjs can read it directly.
 */
export const RELEASED_WAVE: number = 1;

/** Calculator slugs by wave (2 and later). The first wave is every calculator not listed, plus the few extra ones in WAVE_1_EXTRAS. */
export const CALC_WAVES: Record<number, string[]> = {
  2: [
    'amps-to-kva-calculator',
    'amps-to-va-calculator',
    'amps-to-volts-calculator',
    'watts-to-volts-calculator',
    'watts-to-va-calculator',
    'watts-to-kva-calculator',
    'watts-to-joules-calculator',
    'volts-to-amps-calculator',
    'volts-to-watts-calculator',
    'volts-to-kw-calculator',
    'volts-to-joules-calculator',
    'volts-to-ev-calculator',
    'ev-to-volts-calculator',
    'kw-to-amps-calculator',
    'kw-to-volts-calculator',
    'kw-to-kwh-calculator',
    'kw-to-va-calculator',
    'kva-to-amps-calculator',
    'kva-to-watts-calculator',
    'kva-to-va-calculator',
    'va-to-amps-calculator',
    'va-to-watts-calculator',
    'va-to-kw-calculator',
    'va-to-kva-calculator',
    'kwh-to-kw-calculator',
    'kwh-to-watts-calculator',
    'joules-to-watts-calculator',
    'joules-to-volts-calculator',
    'voltage-divider-calculator',
    'energy-consumption-calculator',
  ],
  3: [
    'amps-to-ohms-calculator',
    'volts-to-ohms-calculator',
    'ohms-to-amps-calculator',
    'ohms-to-volts-calculator',
    'ma-to-amps-calculator',
    'amps-to-ma-calculator',
    'ah-to-mah-calculator',
    'mah-to-ah-calculator',
    'mah-to-wh-calculator',
    'wh-to-mah-calculator',
    'watts-to-wh-calculator',
    'kw-to-wh-calculator',
    'wh-to-watts-calculator',
    'wh-to-kw-calculator',
    'watts-to-kj-calculator',
    'kw-to-joules-calculator',
    'kw-to-kj-calculator',
    'kj-to-watts-calculator',
    'kj-to-kw-calculator',
    'joules-to-kw-calculator',
    'db-converter',
    'dbm-to-watts-calculator',
    'watts-to-dbm-calculator',
  ],
  4: [
    'lumens-to-watts-calculator',
    'watts-to-lumens-calculator',
    'lumens-to-lux-calculator',
    'lux-to-lumens-calculator',
    'lux-to-watts-calculator',
    'watts-to-lux-calculator',
    'lumens-to-candela-calculator',
    'candela-to-lumens-calculator',
    'candela-to-lux-calculator',
    'lux-to-candela-calculator',
    'lux-to-footcandles-calculator',
    'footcandles-to-lux-calculator',
    'lumens-to-millicandela-calculator',
    'millicandela-to-lumens-calculator',
    'awg-to-mm-calculator',
    'swg-to-mm-calculator',
    'wire-diameter-to-awg-calculator',
    'voltage-drop-calculator',
    'effective-interest-rate-calculator',
    'gpa-to-letter-grade-calculator',
    'letter-grade-to-gpa-calculator',
  ],
  5: [
    'sine-calculator',
    'cosine-calculator',
    'tangent-calculator',
    'arcsin-calculator',
    'arccos-calculator',
    'arctan-calculator',
    'addition-calculator',
    'subtraction-calculator',
    'multiplication-calculator',
    'division-calculator',
    'remainder-calculator',
    'trigonometry-calculator',
    'circle-calculator',
    'pythagorean-theorem-calculator',
    'triangle-calculator',
    'exponent-calculator',
    'factorial-calculator',
    'gcf-calculator',
    'lcm-calculator',
    'ln-calculator',
    'log-calculator',
    'root-calculator',
    'square-root-calculator',
    'scientific-notation-calculator',
    'simplifying-fractions-calculator',
    'percent-error-calculator',
    'exponential-growth-calculator',
    'quadratic-equation-solver',
    'standard-deviation-calculator',
    'variance-calculator',
    'statistics-calculator',
    'weighted-average-calculator',
    'convolution-calculator',
    'random-number-generator',
    'complex-number-calculator',
    'hex-calculator',
  ],
};

/** Guides of the English-only calculators that are held back (guides not listed are in wave 1). */
export const GUIDE_WAVES: Record<string, number> = {
  'wire-gauge-and-voltage-drop': 4,
  'lumens-lux-and-watts': 4,
  'quadratic-formula-and-standard-deviation': 5,
};

/** The extra calculators that are already in wave 1 (for the tests). */
export const WAVE_1_EXTRAS: string[] = [
  'ohms-law-calculator',
  'amps-to-watts-calculator',
  'watts-to-amps-calculator',
  'amps-to-kw-calculator',
  'kva-to-kw-calculator',
  'kw-to-kva-calculator',
  'power-factor-calculator',
  'energy-cost-calculator',
  'electricity-bill-calculator',
  'watts-to-kwh-calculator',
  'mortgage-calculator',
  'vat-calculator',
  'grade-calculator',
  'final-grade-calculator',
];

const SLUG_WAVE = new Map<string, number>();
for (const [w, list] of Object.entries(CALC_WAVES)) for (const s of list) SLUG_WAVE.set(s, Number(w));

/** The wave of an English page path such as "/amps-to-watts-calculator/" or "/guides/ohms-law-explained/". */
export function waveOfPath(path: string): number {
  const m = /^\/guides\/([^/]+)\/?$/.exec(path);
  if (m) return GUIDE_WAVES[m[1]!] ?? 1;
  const slug = path.replace(/^\/|\/$/g, '');
  return SLUG_WAVE.get(slug) ?? 1;
}

/** True when the page is live for visitors but not offered to search engines yet. */
export const isHeldBack = (path: string): boolean => waveOfPath(path) > RELEASED_WAVE;
