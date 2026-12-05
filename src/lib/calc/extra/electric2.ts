import { n, s, type CalcDef, type Faq, type Field, type Values } from '../types';
import { build, num, sel, type Out, type Spec } from './make';

/** More electricity conversions: Ohm's law pages, milliamps, amp-hours and watt-hours, kilojoules, decibels and dBm. */
type Rel = [string, string, string];
interface Simple {
  slug: string;
  name: string;
  summary: string;
  topic: string;
  what: string;
  keywords: string;
  fields: Field[];
  out: (v: Values) => Out[];
  formula: string[];
  examples: Values[];
  faqs: Faq[];
  related: Rel;
  ref: Spec['ref'];
  first: number;
  /** Any number is allowed, including zero and negatives. */
  free?: boolean;
}
const positive = (v: Values, fields: Field[]) => (fields.some((f) => f.kind === 'number' && !(n(v, f.id) > 0)) ? 'Enter values above zero.' : null);
const conv = (o: Simple): CalcDef =>
  build({
    slug: o.slug,
    name: o.name,
    group: 'electric',
    emoji: '⚡',
    summary: o.summary,
    topic: o.topic,
    what: o.what,
    keywords: o.keywords,
    fields: o.fields,
    solve: (v) => (o.free ? null : positive(v, o.fields)) ?? o.out(v),
    formula: o.formula,
    examples: o.examples,
    faqs: o.faqs,
    related: o.related,
    ref: o.ref,
    checks: [{ first: o.first }],
  });

const A = (d: number) => num('i', 'Current (A)', d, { min: 0, step: 0.5 });
const V = (d: number) => num('v', 'Voltage (V)', d, { min: 0, step: 1 });
const R = (d: number) => num('r', 'Resistance (Ω)', d, { min: 0, step: 1 });
const hrs = (d: number) => num('t', 'Time (hours)', d, { min: 0, step: 0.5 });
const sec = (d: number) => num('t', 'Time (seconds)', d, { min: 0, step: 1 });

export const ELECTRIC2: CalcDef[] = [
  conv({
    slug: 'amps-to-ohms-calculator', name: 'Amps to ohms calculator', summary: 'Find resistance in ohms from the current in amps and the voltage.', topic: 'amps to ohms',
    what: 'Resistance in ohms is the voltage divided by the current in amps, by Ohm’s law, so the same current at a higher voltage means a higher resistance.',
    keywords: 'amp to ohm resistance current voltage ohms law', fields: [A(2), V(12)],
    out: (v) => [{ label: 'Resistance (Ω)', value: n(v, 'v') / n(v, 'i') }, { label: 'Power (W)', value: n(v, 'v') * n(v, 'i') }],
    formula: ['R (Ω) = V (V) ÷ I (A)'], examples: [{ i: 0.5, v: 5 }, { i: 10, v: 230 }, { i: 0.02, v: 3.3 }],
    faqs: [{ q: 'How do I convert amps to ohms?', a: 'Divide the voltage by the current. 12 V at 2 A is 6 Ω.' }, { q: 'Can I convert amps to ohms without the voltage?', a: 'No. Amps and ohms are different quantities, so the voltage is needed to link them.' }],
    related: ['ohms-law-calculator', 'volts-to-ohms-calculator', 'ohms-to-amps-calculator'],
    ref: { question: 'What resistance gives each current at 12 volts?', note: 'R = 12 V ÷ current.', field: 'i', values: [0.1, 0.5, 1, 2, 5, 10], show: [0] }, first: 6,
  }),
  conv({
    slug: 'volts-to-ohms-calculator', name: 'Volts to ohms calculator', summary: 'Find resistance in ohms from the voltage and the current.', topic: 'volts to ohms',
    what: 'Resistance is the voltage across a part divided by the current through it, which is Ohm’s law rearranged as R = V ÷ I.',
    keywords: 'volt to ohm resistance voltage current ohms law', fields: [V(12), A(2)],
    out: (v) => [{ label: 'Resistance (Ω)', value: n(v, 'v') / n(v, 'i') }, { label: 'Power (W)', value: n(v, 'v') * n(v, 'i') }],
    formula: ['R (Ω) = V (V) ÷ I (A)'], examples: [{ v: 5, i: 0.5 }, { v: 230, i: 10 }, { v: 9, i: 0.03 }],
    faqs: [{ q: 'How do I convert volts to ohms?', a: 'Divide the volts by the amps. 12 V with 2 A flowing is 6 Ω.' }, { q: 'What if the current is zero?', a: 'Then the resistance is undefined (infinite), which the calculator asks you to correct.' }],
    related: ['ohms-law-calculator', 'amps-to-ohms-calculator', 'ohms-to-volts-calculator'],
    ref: { question: 'What resistance gives 2 amps at each voltage?', note: 'R = voltage ÷ 2 A.', field: 'v', values: [1.5, 5, 9, 12, 24, 230], show: [0] }, first: 6,
  }),
  conv({
    slug: 'ohms-to-amps-calculator', name: 'Ohms to amps calculator', summary: 'Find the current in amps from the voltage and the resistance in ohms.', topic: 'ohms to amps',
    what: 'The current through a resistance is the voltage divided by the resistance in ohms, by Ohm’s law, so doubling the resistance at the same voltage halves the current.',
    keywords: 'ohm to amp current resistance voltage ohms law', fields: [R(6), V(12)],
    out: (v) => [{ label: 'Current (A)', value: n(v, 'v') / n(v, 'r') }, { label: 'Power (W)', value: n(v, 'v') ** 2 / n(v, 'r') }],
    formula: ['I (A) = V (V) ÷ R (Ω)'], examples: [{ r: 100, v: 5 }, { r: 50, v: 230 }, { r: 10000, v: 12 }],
    faqs: [{ q: 'How do I convert ohms to amps?', a: 'Divide the voltage by the resistance. 12 V across 6 Ω is 2 A.' }, { q: 'Why does more resistance mean less current?', a: 'Resistance opposes the flow, so the same voltage pushes less current through a higher resistance.' }],
    related: ['ohms-law-calculator', 'ohms-to-volts-calculator', 'amps-to-ohms-calculator'],
    ref: { question: 'What current flows through each resistance at 12 volts?', note: 'I = 12 V ÷ the resistance.', field: 'r', values: [1, 2, 6, 12, 100, 1000], show: [0] }, first: 2,
  }),
  conv({
    slug: 'ohms-to-volts-calculator', name: 'Ohms to volts calculator', summary: 'Find the voltage from the current and the resistance in ohms.', topic: 'ohms to volts',
    what: 'The voltage across a resistance is the current through it multiplied by the resistance in ohms, by Ohm’s law.',
    keywords: 'ohm to volt voltage resistance current ohms law', fields: [R(6), A(2)],
    out: (v) => [{ label: 'Voltage (V)', value: n(v, 'i') * n(v, 'r') }, { label: 'Power (W)', value: n(v, 'i') ** 2 * n(v, 'r') }],
    formula: ['V (V) = I (A) × R (Ω)'], examples: [{ r: 100, i: 0.05 }, { r: 8, i: 3 }, { r: 1000, i: 0.01 }],
    faqs: [{ q: 'How do I convert ohms to volts?', a: 'Multiply the resistance by the current. 6 Ω carrying 2 A drops 12 V.' }, { q: 'What is a voltage drop?', a: 'The voltage lost across a resistance when current flows through it.' }],
    related: ['ohms-law-calculator', 'ohms-to-amps-calculator', 'volts-to-ohms-calculator'],
    ref: { question: 'What voltage appears across 6 ohms at each current?', note: 'V = current × 6 Ω.', field: 'i', values: [0.1, 0.5, 1, 2, 5, 10], show: [0] }, first: 12,
  }),
  conv({
    slug: 'ma-to-amps-calculator', name: 'mA to amps calculator', summary: 'Convert milliamps (mA) to amps (A) by dividing by 1,000.', topic: 'milliamps to amps',
    what: 'A milliamp is one thousandth of an amp, so converting milliamps to amps means dividing by 1,000. Small devices such as LEDs and sensors are usually rated in milliamps.',
    keywords: 'ma to amp milliamp milliampere ampere convert', fields: [num('ma', 'Current (mA)', 500, { min: 0, step: 10 })],
    out: (v) => [{ label: 'Current (A)', value: n(v, 'ma') / 1000 }, { label: 'Current (µA)', value: n(v, 'ma') * 1000 }],
    formula: ['I (A) = I (mA) ÷ 1,000'], examples: [{ ma: 20 }, { ma: 2500 }, { ma: 0.5 }],
    faqs: [{ q: 'How many amps is 500 mA?', a: '0.5 A, because 500 ÷ 1,000 = 0.5.' }, { q: 'How many milliamps in an amp?', a: '1,000 mA make 1 A.' }],
    related: ['amps-to-ma-calculator', 'mah-to-ah-calculator', 'amps-to-watts-calculator'],
    ref: { question: 'How many amps is each milliamp value?', note: 'Amps = mA ÷ 1,000.', field: 'ma', values: [1, 10, 100, 500, 1000, 2500], show: [0] }, first: 0.5,
  }),
  conv({
    slug: 'amps-to-ma-calculator', name: 'Amps to mA calculator', summary: 'Convert amps (A) to milliamps (mA) by multiplying by 1,000.', topic: 'amps to milliamps',
    what: 'One amp is 1,000 milliamps, so converting amps to milliamps means multiplying by 1,000. Small devices such as LEDs and sensors are usually rated in milliamps.',
    keywords: 'amp to ma milliamp milliampere ampere convert', fields: [num('i', 'Current (A)', 0.5, { min: 0, step: 0.1 })],
    out: (v) => [{ label: 'Current (mA)', value: n(v, 'i') * 1000 }, { label: 'Current (µA)', value: n(v, 'i') * 1e6 }],
    formula: ['I (mA) = I (A) × 1,000'], examples: [{ i: 0.02 }, { i: 2 }, { i: 13 }],
    faqs: [{ q: 'How many milliamps is 1 amp?', a: '1,000 mA.' }, { q: 'How many milliamps is 0.5 A?', a: '500 mA.' }],
    related: ['ma-to-amps-calculator', 'ah-to-mah-calculator', 'amps-to-watts-calculator'],
    ref: { question: 'How many milliamps is each amp value?', note: 'mA = amps × 1,000.', field: 'i', values: [0.001, 0.01, 0.1, 0.5, 1, 2], show: [0] }, first: 500,
  }),
  conv({
    slug: 'ah-to-mah-calculator', name: 'Ah to mAh calculator', summary: 'Convert amp-hours (Ah) to milliamp-hours (mAh) for batteries.', topic: 'amp-hours to milliamp-hours',
    what: 'Battery capacity in milliamp-hours is the capacity in amp-hours multiplied by 1,000. Phone and power bank batteries are sold in mAh, while car and solar batteries use Ah.',
    keywords: 'ah to mah amp hour milliamp hour battery capacity convert', fields: [num('ah', 'Capacity (Ah)', 2.5, { min: 0, step: 0.5 })],
    out: (v) => [{ label: 'Capacity (mAh)', value: n(v, 'ah') * 1000 }],
    formula: ['mAh = Ah × 1,000'], examples: [{ ah: 1 }, { ah: 5 }, { ah: 100 }],
    faqs: [{ q: 'How many mAh is 1 Ah?', a: '1,000 mAh.' }, { q: 'Is a bigger mAh always a longer-lasting battery?', a: 'Only at the same voltage. Compare watt-hours (Wh) across different voltages.' }],
    related: ['mah-to-ah-calculator', 'mah-to-wh-calculator', 'wh-to-mah-calculator'],
    ref: { question: 'How many mAh is each Ah value?', note: 'mAh = Ah × 1,000.', field: 'ah', values: [1, 2, 2.5, 5, 10, 100], show: [0] }, first: 2500,
  }),
  conv({
    slug: 'mah-to-ah-calculator', name: 'mAh to Ah calculator', summary: 'Convert milliamp-hours (mAh) to amp-hours (Ah) for batteries.', topic: 'milliamp-hours to amp-hours',
    what: 'Battery capacity in amp-hours is the capacity in milliamp-hours divided by 1,000. Phone and power bank batteries are sold in mAh, while car and solar batteries use Ah.',
    keywords: 'mah to ah milliamp hour amp hour battery capacity convert', fields: [num('mah', 'Capacity (mAh)', 2500, { min: 0, step: 100 })],
    out: (v) => [{ label: 'Capacity (Ah)', value: n(v, 'mah') / 1000 }],
    formula: ['Ah = mAh ÷ 1,000'], examples: [{ mah: 1000 }, { mah: 5000 }, { mah: 20000 }],
    faqs: [{ q: 'How many Ah is 5000 mAh?', a: '5 Ah.' }, { q: 'Does mAh tell me how long a battery lasts?', a: 'Divide the capacity by the current drawn. A 2,500 mAh battery feeding 500 mA lasts about 5 hours.' }],
    related: ['ah-to-mah-calculator', 'mah-to-wh-calculator', 'ma-to-amps-calculator'],
    ref: { question: 'How many Ah is each mAh value?', note: 'Ah = mAh ÷ 1,000.', field: 'mah', values: [500, 1000, 2500, 5000, 10000, 20000], show: [0] }, first: 2.5,
  }),
  conv({
    slug: 'mah-to-wh-calculator', name: 'mAh to Wh calculator', summary: 'Convert battery capacity from milliamp-hours to watt-hours using the voltage.', topic: 'milliamp-hours to watt-hours',
    what: 'Watt-hours are the battery capacity in milliamp-hours times the voltage, divided by 1,000, which makes batteries of different voltages comparable.',
    keywords: 'mah to wh milliamp hour watt hour battery voltage power bank phone', fields: [num('mah', 'Capacity (mAh)', 5000, { min: 0, step: 100 }), V(3.7)],
    out: (v) => [{ label: 'Energy (Wh)', value: (n(v, 'mah') * n(v, 'v')) / 1000 }, { label: 'Energy (kWh)', value: (n(v, 'mah') * n(v, 'v')) / 1e6 }],
    formula: ['Wh = mAh × V ÷ 1,000'], examples: [{ mah: 3000, v: 3.7 }, { mah: 20000, v: 3.7 }, { mah: 2000, v: 12 }],
    faqs: [{ q: 'How do I convert mAh to Wh?', a: 'Multiply the mAh by the voltage and divide by 1,000. 5,000 mAh at 3.7 V is 18.5 Wh.' }, { q: 'Why is a power bank’s real capacity lower than its label?', a: 'The label uses the 3.7 V cell voltage, but the output is 5 V and the conversion loses some energy, so you get roughly 60 to 70% of it.' }],
    related: ['wh-to-mah-calculator', 'mah-to-ah-calculator', 'watts-to-wh-calculator'],
    ref: { question: 'How many watt-hours is each battery size at 3.7 volts?', note: 'Wh = mAh × 3.7 ÷ 1,000.', field: 'mah', values: [1000, 3000, 5000, 10000, 20000, 26800], show: [0] }, first: 18.5,
  }),
  conv({
    slug: 'wh-to-mah-calculator', name: 'Wh to mAh calculator', summary: 'Convert battery energy from watt-hours to milliamp-hours using the voltage.', topic: 'watt-hours to milliamp-hours',
    what: 'Milliamp-hours are the energy in watt-hours times 1,000, divided by the battery voltage, so the same watt-hours need more mAh at a lower voltage.',
    keywords: 'wh to mah watt hour milliamp hour battery voltage convert', fields: [num('wh', 'Energy (Wh)', 18.5, { min: 0, step: 0.5 }), V(3.7)],
    out: (v) => [{ label: 'Capacity (mAh)', value: (n(v, 'wh') * 1000) / n(v, 'v') }, { label: 'Capacity (Ah)', value: n(v, 'wh') / n(v, 'v') }],
    formula: ['mAh = Wh × 1,000 ÷ V'], examples: [{ wh: 74, v: 3.7 }, { wh: 100, v: 12 }, { wh: 5, v: 3.7 }],
    faqs: [{ q: 'How do I convert Wh to mAh?', a: 'Multiply the watt-hours by 1,000 and divide by the voltage. 18.5 Wh at 3.7 V is 5,000 mAh.' }, { q: 'What is the 100 Wh airline limit in mAh?', a: 'At 3.7 V it is about 27,027 mAh, which is why most airlines accept power banks up to roughly 27,000 mAh.' }],
    related: ['mah-to-wh-calculator', 'ah-to-mah-calculator', 'wh-to-watts-calculator'],
    ref: { question: 'How many mAh is each watt-hour value at 3.7 volts?', note: 'mAh = Wh × 1,000 ÷ 3.7.', field: 'wh', values: [5, 10, 18.5, 37, 74, 100], show: [0] }, first: 5000,
  }),
  conv({
    slug: 'watts-to-wh-calculator', name: 'Watts to Wh calculator', summary: 'Convert watts and hours of use to watt-hours.', topic: 'watts to watt-hours',
    what: 'Watt-hours are the energy a device uses: the power in watts multiplied by the number of hours it runs. One kilowatt-hour on your bill is 1,000 watt-hours.',
    keywords: 'watt to wh watt hour energy power time convert', fields: [num('p', 'Power (W)', 60, { min: 0, step: 5 }), hrs(5)],
    out: (v) => [{ label: 'Energy (Wh)', value: n(v, 'p') * n(v, 't') }, { label: 'Energy (kWh)', value: (n(v, 'p') * n(v, 't')) / 1000 }],
    formula: ['Wh = W × h'], examples: [{ p: 100, t: 8 }, { p: 1500, t: 2 }, { p: 5, t: 24 }],
    faqs: [{ q: 'How do I convert watts to Wh?', a: 'Multiply the watts by the hours. 60 W for 5 hours is 300 Wh.' }, { q: 'How many Wh is 1 kWh?', a: '1,000 Wh.' }],
    related: ['wh-to-watts-calculator', 'watts-to-kwh-calculator', 'kw-to-wh-calculator'],
    ref: { question: 'How many Wh does a 60 W device use over time?', note: 'Wh = 60 W × hours.', field: 't', values: [0.5, 1, 2, 5, 10, 24], show: [0] }, first: 300,
  }),
  conv({
    slug: 'kw-to-wh-calculator', name: 'kW to Wh calculator', summary: 'Convert kilowatts and hours of use to watt-hours.', topic: 'kW to watt-hours',
    what: 'Watt-hours are the kilowatts times 1,000, multiplied by the hours the load runs. One kilowatt-hour on your electricity bill is 1,000 watt-hours.',
    keywords: 'kw to wh kilowatt watt hour energy convert', fields: [num('p', 'Power (kW)', 1.5, { min: 0, step: 0.5 }), hrs(2)],
    out: (v) => [{ label: 'Energy (Wh)', value: n(v, 'p') * 1000 * n(v, 't') }, { label: 'Energy (kWh)', value: n(v, 'p') * n(v, 't') }],
    formula: ['Wh = kW × 1,000 × h'], examples: [{ p: 3, t: 4 }, { p: 0.1, t: 24 }, { p: 7, t: 1 }],
    faqs: [{ q: 'How do I convert kW to Wh?', a: 'Multiply kilowatts by 1,000 for watts, then by the hours. 1.5 kW for 2 hours is 3,000 Wh.' }, { q: 'Is kWh bigger than Wh?', a: 'Yes. 1 kWh is 1,000 Wh.' }],
    related: ['wh-to-kw-calculator', 'kw-to-kwh-calculator', 'watts-to-wh-calculator'],
    ref: { question: 'How many Wh is 1.5 kW over time?', note: 'Wh = 1,500 W × hours.', field: 't', values: [0.5, 1, 2, 4, 8, 24], show: [0] }, first: 3000,
  }),
  conv({
    slug: 'wh-to-watts-calculator', name: 'Wh to watts calculator', summary: 'Find the average power in watts from watt-hours and the time taken.', topic: 'watt-hours to watts',
    what: 'The average power in watts is the energy in watt-hours divided by the hours it took to use it, which is the steady load that would use the same energy.',
    keywords: 'wh to watt watt hour power average convert', fields: [num('wh', 'Energy (Wh)', 300, { min: 0, step: 10 }), hrs(5)],
    out: (v) => [{ label: 'Average power (W)', value: n(v, 'wh') / n(v, 't') }, { label: 'Average power (kW)', value: n(v, 'wh') / n(v, 't') / 1000 }],
    formula: ['W = Wh ÷ h'], examples: [{ wh: 1000, t: 10 }, { wh: 50, t: 0.5 }, { wh: 2400, t: 24 }],
    faqs: [{ q: 'How do I convert Wh to watts?', a: 'Divide the watt-hours by the hours. 300 Wh over 5 hours is 60 W.' }, { q: 'Why do I need the time?', a: 'Watt-hours are an amount of energy and watts are a rate, so the time links them.' }],
    related: ['watts-to-wh-calculator', 'wh-to-kw-calculator', 'kwh-to-watts-calculator'],
    ref: { question: 'What average power is 300 Wh over different times?', note: 'Watts = 300 ÷ hours.', field: 't', values: [0.5, 1, 2, 5, 10, 24], show: [0] }, first: 60,
  }),
  conv({
    slug: 'wh-to-kw-calculator', name: 'Wh to kW calculator', summary: 'Find the average power in kilowatts from watt-hours and the time taken.', topic: 'watt-hours to kW',
    what: 'The average power in kilowatts is the energy in watt-hours divided by the hours, then divided by 1,000.',
    keywords: 'wh to kw watt hour kilowatt power average convert', fields: [num('wh', 'Energy (Wh)', 3000, { min: 0, step: 100 }), hrs(2)],
    out: (v) => [{ label: 'Average power (kW)', value: n(v, 'wh') / n(v, 't') / 1000 }, { label: 'Average power (W)', value: n(v, 'wh') / n(v, 't') }],
    formula: ['kW = Wh ÷ h ÷ 1,000'], examples: [{ wh: 12000, t: 4 }, { wh: 500, t: 1 }, { wh: 30000, t: 24 }],
    faqs: [{ q: 'How do I convert Wh to kW?', a: 'Divide by the hours and by 1,000. 3,000 Wh over 2 hours is 1.5 kW.' }, { q: 'Is Wh to kW the same as Wh to kWh?', a: 'No. Wh to kWh only divides by 1,000. To get kW you also need the time.' }],
    related: ['kw-to-wh-calculator', 'wh-to-watts-calculator', 'kwh-to-kw-calculator'],
    ref: { question: 'What average kW is 3,000 Wh over different times?', note: 'kW = 3 kWh ÷ hours.', field: 't', values: [0.5, 1, 2, 3, 6, 24], show: [0] }, first: 1.5,
  }),
  conv({
    slug: 'watts-to-kj-calculator', name: 'Watts to kJ calculator', summary: 'Convert watts and seconds to energy in kilojoules.', topic: 'watts to kilojoules',
    what: 'Energy in kilojoules is the power in watts multiplied by the time in seconds, divided by 1,000, because a watt is one joule each second and a kilojoule is 1,000 joules.',
    keywords: 'watt to kj kilojoule energy seconds convert', fields: [num('p', 'Power (W)', 100, { min: 0, step: 10 }), sec(60)],
    out: (v) => [{ label: 'Energy (kJ)', value: (n(v, 'p') * n(v, 't')) / 1000 }, { label: 'Energy (J)', value: n(v, 'p') * n(v, 't') }],
    formula: ['kJ = W × s ÷ 1,000'], examples: [{ p: 1000, t: 3600 }, { p: 5, t: 10 }, { p: 60, t: 300 }],
    faqs: [{ q: 'How do I convert watts to kJ?', a: 'Multiply by the seconds and divide by 1,000. 100 W for 60 s is 6 kJ.' }, { q: 'How many kJ is a kWh?', a: '3,600 kJ.' }],
    related: ['kj-to-watts-calculator', 'watts-to-joules-calculator', 'kw-to-kj-calculator'],
    ref: { question: 'How many kJ does 100 W use over time?', note: 'kJ = 100 W × seconds ÷ 1,000.', field: 't', values: [1, 10, 60, 600, 3600], show: [0] }, first: 6,
  }),
  conv({
    slug: 'kw-to-joules-calculator', name: 'kW to joules calculator', summary: 'Convert kilowatts and seconds to energy in joules.', topic: 'kW to joules',
    what: 'Energy in joules is the power in kilowatts times 1,000, multiplied by the time in seconds, because a watt is one joule each second and a kilowatt is 1,000 watts.',
    keywords: 'kw to joule kilowatt energy seconds convert', fields: [num('p', 'Power (kW)', 2, { min: 0, step: 0.5 }), sec(30)],
    out: (v) => [{ label: 'Energy (J)', value: n(v, 'p') * 1000 * n(v, 't') }, { label: 'Energy (kJ)', value: n(v, 'p') * n(v, 't') }],
    formula: ['J = kW × 1,000 × s'], examples: [{ p: 1, t: 1 }, { p: 7, t: 3600 }, { p: 0.5, t: 120 }],
    faqs: [{ q: 'How do I convert kW to joules?', a: 'Multiply by 1,000 and by the seconds. 2 kW for 30 s is 60,000 J.' }, { q: 'Is a joule a watt-second?', a: 'Yes. One joule is one watt for one second.' }],
    related: ['kw-to-kj-calculator', 'watts-to-joules-calculator', 'joules-to-kw-calculator'],
    ref: { question: 'How many joules is 2 kW over time?', note: 'J = 2,000 W × seconds.', field: 't', values: [1, 10, 30, 60, 600, 3600], show: [0] }, first: 60000,
  }),
  conv({
    slug: 'kw-to-kj-calculator', name: 'kW to kJ calculator', summary: 'Convert kilowatts and seconds to energy in kilojoules.', topic: 'kW to kilojoules',
    what: 'Energy in kilojoules equals the power in kilowatts multiplied by the time in seconds, because a kilowatt is a kilojoule per second.',
    keywords: 'kw to kj kilowatt kilojoule energy seconds convert', fields: [num('p', 'Power (kW)', 2, { min: 0, step: 0.5 }), sec(30)],
    out: (v) => [{ label: 'Energy (kJ)', value: n(v, 'p') * n(v, 't') }, { label: 'Energy (kWh)', value: (n(v, 'p') * n(v, 't')) / 3600 }],
    formula: ['kJ = kW × s'], examples: [{ p: 1, t: 3600 }, { p: 10, t: 60 }, { p: 0.5, t: 10 }],
    faqs: [{ q: 'How do I convert kW to kJ?', a: 'Multiply by the seconds. 2 kW for 30 s is 60 kJ.' }, { q: 'How many kJ is 1 kWh?', a: '3,600 kJ.' }],
    related: ['kw-to-joules-calculator', 'kj-to-kw-calculator', 'watts-to-kj-calculator'],
    ref: { question: 'How many kJ is 2 kW over time?', note: 'kJ = 2 kW × seconds.', field: 't', values: [1, 10, 30, 60, 600, 3600], show: [0] }, first: 60,
  }),
  conv({
    slug: 'kj-to-watts-calculator', name: 'kJ to watts calculator', summary: 'Find the power in watts from energy in kilojoules and the time taken.', topic: 'kilojoules to watts',
    what: 'The power in watts is the energy in kilojoules times 1,000, divided by the time in seconds, because a watt is one joule each second and a kilojoule is 1,000 joules.',
    keywords: 'kj to watt kilojoule power seconds convert', fields: [num('e', 'Energy (kJ)', 6, { min: 0, step: 1 }), sec(60)],
    out: (v) => [{ label: 'Power (W)', value: (n(v, 'e') * 1000) / n(v, 't') }, { label: 'Power (kW)', value: n(v, 'e') / n(v, 't') }],
    formula: ['W = kJ × 1,000 ÷ s'], examples: [{ e: 3600, t: 3600 }, { e: 1, t: 10 }, { e: 250, t: 5 }],
    faqs: [{ q: 'How do I convert kJ to watts?', a: 'Multiply by 1,000 and divide by the seconds. 6 kJ in 60 s is 100 W.' }, { q: 'Why does time matter?', a: 'kJ is energy and watts are energy per second.' }],
    related: ['watts-to-kj-calculator', 'kj-to-kw-calculator', 'joules-to-watts-calculator'],
    ref: { question: 'What power is 6 kJ over different times?', note: 'Watts = 6,000 J ÷ seconds.', field: 't', values: [1, 10, 30, 60, 120, 600], show: [0] }, first: 100,
  }),
  conv({
    slug: 'kj-to-kw-calculator', name: 'kJ to kW calculator', summary: 'Find the power in kilowatts from energy in kilojoules and the time taken.', topic: 'kilojoules to kW',
    what: 'A kilojoule per second is a kilowatt, so the power in kW is the energy in kilojoules divided by the time in seconds.',
    keywords: 'kj to kw kilojoule kilowatt power seconds convert', fields: [num('e', 'Energy (kJ)', 60, { min: 0, step: 5 }), sec(30)],
    out: (v) => [{ label: 'Power (kW)', value: n(v, 'e') / n(v, 't') }, { label: 'Power (W)', value: (n(v, 'e') * 1000) / n(v, 't') }],
    formula: ['kW = kJ ÷ s'], examples: [{ e: 3600, t: 3600 }, { e: 100, t: 5 }, { e: 5, t: 10 }],
    faqs: [{ q: 'How do I convert kJ to kW?', a: 'Divide the kilojoules by the seconds. 60 kJ in 30 s is 2 kW.' }, { q: 'How is kJ different from kW?', a: 'kJ is an amount of energy; kW is how fast it is used.' }],
    related: ['kw-to-kj-calculator', 'kj-to-watts-calculator', 'joules-to-kw-calculator'],
    ref: { question: 'What kW is 60 kJ over different times?', note: 'kW = 60 kJ ÷ seconds.', field: 't', values: [1, 10, 30, 60, 120, 600], show: [0] }, first: 2,
  }),
  conv({
    slug: 'joules-to-kw-calculator', name: 'Joules to kW calculator', summary: 'Find the power in kilowatts from energy in joules and the time taken.', topic: 'joules to kW',
    what: 'The power in kilowatts is the energy in joules divided by the time in seconds, then divided by 1,000.',
    keywords: 'joule to kw kilowatt power seconds convert', fields: [num('e', 'Energy (J)', 60000, { min: 0, step: 1000 }), sec(30)],
    out: (v) => [{ label: 'Power (kW)', value: n(v, 'e') / n(v, 't') / 1000 }, { label: 'Power (W)', value: n(v, 'e') / n(v, 't') }],
    formula: ['kW = J ÷ s ÷ 1,000'], examples: [{ e: 3600000, t: 3600 }, { e: 500, t: 2 }, { e: 90000, t: 45 }],
    faqs: [{ q: 'How do I convert joules to kW?', a: 'Divide by the seconds and by 1,000. 60,000 J in 30 s is 2 kW.' }, { q: 'How many joules is a kilowatt-hour?', a: '3.6 million joules.' }],
    related: ['joules-to-watts-calculator', 'kj-to-kw-calculator', 'kw-to-joules-calculator'],
    ref: { question: 'What kW is 60,000 J over different times?', note: 'kW = 60,000 J ÷ seconds ÷ 1,000.', field: 't', values: [1, 10, 30, 60, 120, 600], show: [0] }, first: 2,
  }),
  build({
    slug: 'db-converter', name: 'dB converter', group: 'electric', emoji: '📶', summary: 'Convert between decibels (dB) and a power or voltage ratio.',
    topic: 'decibels', what: 'A decibel is a logarithmic way to compare two levels: 10 times the log of a power ratio, or 20 times the log of a voltage ratio.',
    keywords: 'db converter decibel ratio power voltage amplitude gain attenuation log',
    fields: [sel('dir', 'Convert', 'todb', [['todb', 'A ratio to decibels'], ['fromdb', 'Decibels to a ratio']]), sel('kind', 'Ratio of', 'power', [['power', 'Power (watts)'], ['volt', 'Voltage or current (amplitude)']]), num('x', 'Value', 100, { step: 1 })],
    solve: (v) => {
      const k = s(v, 'kind') === 'power' ? 10 : 20;
      if (s(v, 'dir') === 'todb') return n(v, 'x') > 0 ? [{ label: 'Level (dB)', value: k * Math.log10(n(v, 'x')) }] : 'The ratio must be above zero.';
      return [{ label: 'Ratio', value: 10 ** (n(v, 'x') / k) }];
    },
    formula: ['dB = 10 × log₁₀(P₂ ÷ P₁) for power', 'dB = 20 × log₁₀(V₂ ÷ V₁) for voltage', 'Ratio = 10^(dB ÷ 10) for power, 10^(dB ÷ 20) for voltage'],
    examples: [{ dir: 'todb', kind: 'power', x: 2 }, { dir: 'todb', kind: 'volt', x: 2 }, { dir: 'fromdb', kind: 'power', x: 3 }, { dir: 'fromdb', kind: 'volt', x: 20 }],
    faqs: [{ q: 'How many dB is a doubling of power?', a: 'About 3 dB, because 10 × log₁₀(2) = 3.01.' }, { q: 'Why 10 for power but 20 for voltage?', a: 'Power goes with the square of voltage, and log(x²) = 2 × log(x), so the factor doubles.' }],
    related: ['dbm-to-watts-calculator', 'watts-to-dbm-calculator', 'scientific-notation-calculator'],
    ref: { question: 'What power ratio does each number of decibels mean?', note: 'Ratio = 10^(dB ÷ 10).', columns: ['Decibels', 'Power ratio'], rows: () => [-10, -3, 0, 3, 6, 10, 20, 30].map((d) => [`${d} dB`, String(Math.round(10 ** (d / 10) * 1000) / 1000)]) },
    checks: [{ first: 20 }, { values: { kind: 'volt' }, first: 40 }],
  }),
  conv({
    slug: 'dbm-to-watts-calculator', name: 'dBm to watts calculator', summary: 'Convert a power level in dBm to watts and milliwatts.', topic: 'dBm to watts',
    what: 'dBm is a power level in decibels relative to one milliwatt, so 0 dBm is 1 mW and every 10 dBm multiplies the power by ten.',
    keywords: 'dbm to watt milliwatt radio signal power level convert', fields: [num('d', 'Level (dBm)', 30, { min: -200, step: 1 })],
    out: (v) => [{ label: 'Power (W)', value: 10 ** (n(v, 'd') / 10) / 1000 }, { label: 'Power (mW)', value: 10 ** (n(v, 'd') / 10) }],
    formula: ['P (mW) = 10^(dBm ÷ 10)', 'P (W) = P (mW) ÷ 1,000'], examples: [{ d: 0 }, { d: 20 }, { d: -30 }, { d: 43 }],
    faqs: [{ q: 'How many watts is 30 dBm?', a: '1 watt, because 10^(30 ÷ 10) = 1,000 mW.' }, { q: 'What is 0 dBm?', a: '1 milliwatt, the reference level for dBm.' }],
    related: ['watts-to-dbm-calculator', 'db-converter', 'watts-to-kwh-calculator'],
    free: true,
    ref: { question: 'How many watts is each dBm level?', note: 'P = 10^(dBm ÷ 10) mW.', columns: ['dBm', 'Milliwatts', 'Watts'], rows: () => [-30, -10, 0, 10, 20, 30, 40, 50].map((d) => [`${d}`, String(10 ** (d / 10)), String(10 ** (d / 10) / 1000)]) }, first: 1,
  }),
  conv({
    slug: 'watts-to-dbm-calculator', name: 'Watts to dBm calculator', summary: 'Convert power in watts to a level in dBm.', topic: 'watts to dBm',
    what: 'dBm is 10 times the log of the power in milliwatts, so watts are first turned into milliwatts and then into decibels.',
    keywords: 'watt to dbm milliwatt radio signal power level convert', fields: [num('p', 'Power (W)', 1, { min: 0, step: 0.1 })],
    out: (v) => [{ label: 'Level (dBm)', value: 10 * Math.log10(n(v, 'p') * 1000) }, { label: 'Power (mW)', value: n(v, 'p') * 1000 }],
    formula: ['dBm = 10 × log₁₀(P (W) × 1,000)'], examples: [{ p: 0.001 }, { p: 0.1 }, { p: 100 }],
    faqs: [{ q: 'How many dBm is 1 watt?', a: '30 dBm.' }, { q: 'How many dBm is 1 milliwatt?', a: '0 dBm.' }],
    related: ['dbm-to-watts-calculator', 'db-converter', 'watts-to-kwh-calculator'],
    ref: { question: 'What dBm level is each power in watts?', note: 'dBm = 10 × log₁₀(milliwatts).', field: 'p', values: [0.001, 0.01, 0.1, 1, 10, 100], show: [0] }, first: 30,
  }),
];
