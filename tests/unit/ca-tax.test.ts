import { describe, expect, it } from 'vitest';
import { calcBySlug, defaultValues } from '../../src/lib/calc';
import { CA_BANDS, CA_PROVINCES, caEmployeeTax, caFederalTax, caPayroll, caProvincialTax, canadaBasicPersonalAmount, type CaProvince } from '../../src/lib/calc/defs/ca-tax';
import type { Values } from '../../src/lib/calc/types';

/**
 * Known answers for the Canada calculators, worked by hand from the CRA figures read on 2026-11-15 (current-year rates page, the indexation
 * page, the CPP, CPP2 and EI pages, and the T4127 payroll formulas, 122nd edition).
 */
const run = (slug: string, over: Values) => {
  const def = calcBySlug(slug)!;
  const r = def.compute({ ...defaultValues(def), ...over });
  expect(r.error).toBeUndefined();
  return r;
};
const metric = (slug: string, over: Values, label: string): number => Number(run(slug, over).metrics.find((m) => m.label.startsWith(label))!.value);

describe('Canada federal income tax', () => {
  it('the 2026 brackets are the CRA figures', () => {
    expect(CA_BANDS.map((b) => b[0])).toEqual([58_523, 117_045, 181_440, 258_482, Infinity]);
    expect(CA_BANDS.map((b) => b[1])).toEqual([0.14, 0.205, 0.26, 0.29, 0.33]);
  });

  it('the basic personal amount is $16,452, falls in a straight line from $181,440 and is $14,829 from $258,482', () => {
    expect(canadaBasicPersonalAmount(0)).toBe(16_452);
    expect(canadaBasicPersonalAmount(181_440)).toBe(16_452);
    expect(canadaBasicPersonalAmount(258_482)).toBe(14_829);
    expect(canadaBasicPersonalAmount(300_000)).toBe(14_829);
    // The CRA formula: 16,452 − (NI − 181,440) × (1,623 / 77,042). Half way is half of the $1,623 reduction.
    expect(canadaBasicPersonalAmount((181_440 + 258_482) / 2)).toBeCloseTo(16_452 - 811.5, 6);
    expect(canadaBasicPersonalAmount(200_000)).toBeCloseTo(16_452 - (200_000 - 181_440) * (1_623 / 77_042), 8);
  });

  it('$60,000 owes $6,192.73 before provincial tax (the worked example)', () => {
    const r = caFederalTax(60_000, 16_452);
    expect(r.gross).toBeCloseTo(8_496.005, 6);
    expect(r.credits).toBeCloseTo(2_303.28, 6);
    expect(r.tax).toBeCloseTo(6_192.725, 6);
    expect(r.marginal).toBe(0.205);
    expect(r.bands.map((b) => [b.rate, b.income])).toEqual([[0.14, 58_523], [0.205, 1_477]]);
  });

  it('the tax never goes below zero and a bracket top is worked out band by band', () => {
    expect(caFederalTax(10_000, 16_452).tax).toBe(0);
    expect(caFederalTax(0, 16_452).marginal).toBe(0);
    // Tax at the top of the 26% bracket: 14% × 58,523 + 20.5% × 58,522 + 26% × 64,395
    expect(caFederalTax(181_440, 0).gross).toBeCloseTo(0.14 * 58_523 + 0.205 * 58_522 + 0.26 * 64_395, 6);
    expect(caFederalTax(300_000, 0).marginal).toBe(0.33);
  });

  it('the calculator page reports the same figures', () => {
    expect(metric('ca-income-tax-calculator', {}, 'Federal income tax')).toBeCloseTo(6_192.725, 6);
    expect(metric('ca-income-tax-calculator', {}, 'Effective federal tax rate')).toBeCloseTo(10.3212, 3);
    expect(metric('ca-income-tax-calculator', {}, 'Federal rate on your next dollar')).toBe(20.5);
    expect(metric('ca-income-tax-calculator', {}, 'Basic personal amount')).toBe(16_452);
    expect(metric('ca-income-tax-calculator', { income: 200_000 }, 'Basic personal amount')).toBeCloseTo(16_061.0, 0);
    expect(run('ca-income-tax-calculator', {}).table?.rows).toHaveLength(2);
    expect(run('ca-income-tax-calculator', { income: 0 }).table).toBeUndefined();
    const def = calcBySlug('ca-income-tax-calculator')!;
    expect(def.compute({ ...defaultValues(def), income: -1 }).error).toBeTruthy();
  });
});

describe('Canada CPP, EI and take-home pay', () => {
  it('uses the 2026 CPP, CPP2 and EI limits and their maximums', () => {
    const top = caPayroll(200_000);
    expect(top.cpp).toBeCloseTo(4_230.45, 6); // CRA maximum employee CPP contribution
    expect(top.cpp2).toBeCloseTo(416, 6); // CRA maximum CPP2
    expect(top.ei).toBeCloseTo(1_123.07, 2); // CRA maximum employee EI premium
    expect(top.cppBase).toBeCloseTo(3_519.45, 6); // T4127 base CPP maximum
    expect(top.cppEnhanced).toBeCloseTo(711, 6); // T4127 first additional maximum
    const low = caPayroll(3_500);
    expect([low.cpp, low.cpp2]).toEqual([0, 0]);
    expect(caPayroll(60_000).cpp).toBeCloseTo(3_361.75, 6);
    expect(caPayroll(60_000).ei).toBeCloseTo(978, 6);
    expect(caPayroll(80_000).cpp2).toBeCloseTo(216, 6);
  });

  it('$60,000 takes home about $50,322 a year before provincial tax (the worked example)', () => {
    const e = caEmployeeTax(60_000);
    expect(e.taxable).toBeCloseTo(59_435, 6);
    expect(e.gross).toBeCloseTo(8_380.18, 6);
    expect(e.credits).toBeCloseTo(3_041.885, 6);
    expect(e.tax).toBeCloseTo(5_338.295, 6);
    expect(metric('ca-take-home-pay-calculator', {}, 'Take-home pay per year')).toBeCloseTo(50_321.955, 6);
    expect(metric('ca-take-home-pay-calculator', {}, 'Take-home pay per month')).toBeCloseTo(4_193.496, 2);
    expect(metric('ca-take-home-pay-calculator', {}, 'CPP and EI')).toBeCloseTo(4_339.75, 6);
    expect(metric('ca-take-home-pay-calculator', {}, 'Share of your pay')).toBeCloseTo(83.8699, 3);
  });

  it('the table adds up: gross minus the charges is the take-home pay', () => {
    const rows = run('ca-take-home-pay-calculator', { salary: 90_000 }).table!.rows;
    const yearly = rows.map((r) => Number(r[1]));
    expect(yearly[0]! + yearly[1]! + yearly[2]! + yearly[3]! + yearly[4]!).toBeCloseTo(yearly[5]!, 6);
  });
});

describe('Canada pages use dollars whatever the visitor chose in Settings', () => {
  it('both calculators pin CAD and are marked as Canada', () => {
    for (const slug of ['ca-income-tax-calculator', 'ca-take-home-pay-calculator']) {
      const def = calcBySlug(slug)!;
      expect(def.country).toBe('ca');
      expect(def.currency).toBe('CAD');
      expect(def.rules?.sources.length).toBeGreaterThan(2);
      expect(def.rules?.asOf).toBe('2026-11-29');
    }
  });
});

/**
 * Provincial and territorial tax, 2026. The thresholds and constants below are T4127 Table 8.22 as printed (A and KP); the rates are Table 8.1's.
 * KP is the constant that makes a flat "rate times income minus KP" formula equal the bracket sum, so it must equal the sum of
 * (rate - the previous rate) times each threshold, rounded to a whole dollar: that ties our brackets to the printed constants.
 */
describe('Canada provincial and territorial tax (2026)', () => {
  const PRINTED: Record<string, { a: number[]; kp: number[]; bpa: number }> = {
    sk: { a: [54_532, 155_805], kp: [1_091, 4_207], bpa: 20_381 },
    nb: { a: [52_333, 104_666, 193_861], kp: [2_407, 4_501, 11_286], bpa: 13_664 },
    nl: { a: [44_678, 89_354, 159_528, 223_340, 285_319, 570_638, 1_141_275], kp: [2_591, 3_753, 6_943, 11_410, 14_263, 17_117, 22_823], bpa: 13_094 },
    ns: { a: [30_995, 61_991, 97_417, 157_124], kp: [1_909, 2_976, 3_784, 9_283], bpa: 11_932 },
    pe: { a: [33_928, 65_820, 106_890, 142_520, 200_000], kp: [1_347, 3_407, 4_497, 6_464, 8_464], bpa: 15_000 },
    nt: { a: [53_003, 106_009, 172_346], kp: [1_431, 5_247, 8_436], bpa: 18_198 },
    nu: { a: [55_801, 111_602, 181_439], kp: [1_674, 3_906, 8_442], bpa: 19_659 },
  };

  it('the thresholds, basic amounts and constants match the printed tables', () => {
    for (const [code, p] of Object.entries(PRINTED)) {
      const def = CA_PROVINCES[code as CaProvince];
      expect(def.bands.slice(0, -1).map((b) => b[0]), code).toEqual(p.a);
      expect(def.basicAmount, code).toBe(p.bpa);
      let kp = 0;
      p.a.forEach((threshold, i) => {
        kp += (def.bands[i + 1]![1] - def.bands[i]![1]) * threshold;
        expect(Math.round(kp), `${code} band ${i + 2}`).toBe(p.kp[i]);
      });
    }
  });

  it('the lowest rates are the printed ones (these set the credit value)', () => {
    expect(Object.fromEntries(Object.entries(CA_PROVINCES).map(([k, v]) => [k, v.bands[0]![1]]))).toEqual({
      sk: 0.105, nb: 0.094, nl: 0.087, ns: 0.0879, pe: 0.095, nt: 0.059, nu: 0.04,
    });
  });

  // $60,000 of taxable income, worked by hand: bracket tax minus (basic amount x lowest rate).
  it.each([
    ['sk', 6_409.36, 2_140.005, 4_269.355], // 54,532 x 10.5% + 5,468 x 12.5%
    ['nb', 5_992.682, 1_284.416, 4_708.266], // 52,333 x 9.4% + 7,667 x 14%
    ['nl', 6_108.676, 1_139.178, 4_969.498], // 44,678 x 8.7% + 15,322 x 14.5%
    ['ns', 7_060.708, 1_048.8228, 6_011.8852], // 30,995 x 8.79% + 29,005 x 14.95%
    ['pe', 6_735.0584, 1_425, 5_310.0584], // 33,928 x 9.5% + 26,072 x 13.47%
    ['nt', 3_728.919, 1_073.682, 2_655.237], // 53,003 x 5.9% + 6,997 x 8.6%
    ['nu', 2_525.97, 786.36, 1_739.61], // 55,801 x 4% + 4,199 x 7%
  ] as const)('%s: $60,000 of taxable income', (code, gross, credits, tax) => {
    const r = caProvincialTax(code, 60_000);
    expect(r.gross).toBeCloseTo(gross, 6);
    expect(r.credits).toBeCloseTo(credits, 6);
    expect(r.tax).toBeCloseTo(tax, 6);
  });

  it('never goes below zero and has no tax on nothing', () => {
    expect(caProvincialTax('sk', 0).tax).toBe(0);
    expect(caProvincialTax('nu', 10_000).tax).toBe(0);
  });

  it('the income tax page adds the province to the federal tax and keeps the federal-only answer by default', () => {
    expect(metric('ca-income-tax-calculator', {}, 'Federal income tax')).toBeCloseTo(6_192.725, 6);
    const total = metric('ca-income-tax-calculator', { province: 'sk' }, 'Federal and provincial income tax');
    expect(total).toBeCloseTo(6_192.725 + 4_269.355, 6);
    expect(metric('ca-income-tax-calculator', { province: 'sk' }, 'Provincial or territorial income tax')).toBeCloseTo(4_269.355, 6);
    expect(metric('ca-income-tax-calculator', { province: 'sk' }, 'Combined rate')).toBeCloseTo(20.5 + 12.5, 6);
  });

  // Take-home pay, Saskatchewan, $60,000: taxable income 59,435 (the extra 1% CPP, $565, is deducted); credits are the basic amount, base CPP
  // 2,796.75 and EI 978 at 10.5%; tax 54,532 x 10.5% + 4,903 x 12.5% = 6,338.735, less 24,155.75 x 10.5% = 2,536.35375.
  it('take-home pay in Saskatchewan on $60,000', () => {
    const prov = metric('ca-take-home-pay-calculator', { province: 'sk' }, 'Provincial or territorial income tax');
    expect(prov).toBeCloseTo(3_802.38125, 5);
    const fed = caEmployeeTax(60_000).tax;
    const takeHome = metric('ca-take-home-pay-calculator', { province: 'sk' }, 'Take-home pay per year');
    expect(takeHome).toBeCloseTo(60_000 - fed - 3_802.38125 - 3_361.75 - 978, 4);
    expect(metric('ca-take-home-pay-calculator', {}, 'Take-home pay per year')).toBeCloseTo(50_321.96, 1);
  });
});
