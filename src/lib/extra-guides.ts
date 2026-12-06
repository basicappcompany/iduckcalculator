import type { Guide } from './guides';

/**
 * How-to guides for the English-only electricity, lighting, wire and maths calculators. They exist in English only (englishOnly), so the
 * translation catalogs do not need them. Every figure is recomputed from the calculators in tests/unit/extra-guides.test.ts.
 */
const PUB = '2026-12-06';
const base = { published: PUB, updated: PUB, englishOnly: true } as const;

export const GUIDES_EXTRA: readonly Guide[] = [
  {
    slug: 'how-to-convert-amps-to-watts',
    title: 'How to convert amps to watts for DC and AC circuits',
    description: 'Convert amps to watts with the right formula for DC, single-phase and three-phase circuits, including the power factor, with worked examples.',
    intro: 'Multiply the current in amps by the voltage. On a DC circuit 20 A at 120 V is 2,400 W. On single-phase AC also multiply by the power factor: 16 A at 230 V and a power factor of 0.9 is 3,312 W.',
    steps: [
      'Write down the current in amps and the supply voltage. Amps alone do not fix the power, because the same 10 A is 1,200 W at 120 V and 2,300 W at 230 V.',
      'Decide the circuit type: DC, single-phase AC or three-phase AC.',
      'For DC, watts = amps × volts. For single-phase AC, watts = amps × volts × power factor.',
      'For three-phase AC with line-to-line voltage, watts = √3 × amps × volts × power factor.',
      'Or enter the values in the amps to watts calculator, which also gives kW and the apparent power in VA.',
    ],
    sections: [
      {
        h: 'Why the power factor matters on AC',
        p: [
          'On an AC circuit the current and the voltage are not always in step. The power factor, a number from 0 to 1, says how much of the apparent power (volts times amps) does real work. A resistive heater is close to 1, while a motor is often between 0.8 and 0.9.',
          'In the single-phase example, 16 A at 230 V is 3,680 VA of apparent power. At a power factor of 0.9 the real power is 3,312 W. If you leave the power factor out you overstate the real power by about 11 percent.',
        ],
      },
      {
        h: 'Three-phase supplies',
        p: [
          'A three-phase system carries three currents, so the formula has the extra factor √3 (about 1.732) when you use the line-to-line voltage. A load of 10 A at 400 V line-to-line with a power factor of 0.8 draws about 5,543 W, or 5.54 kW.',
          'Check which voltage your label or meter shows. Many three-phase plates quote the line-to-line value, such as 400 V, while the line-to-neutral value is about 230 V.',
        ],
      },
      {
        h: 'When to use kW instead of watts',
        p: ['A kilowatt is 1,000 watts. Household appliances are usually quoted in watts, while supplies, generators and bills use kilowatts and kilowatt-hours. The same calculator shows both, so you can compare a circuit with the rating printed on a breaker or a generator.'],
      },
    ],
    faqs: [
      { q: 'How do I convert amps to watts?', a: 'Multiply amps by volts. On AC also multiply by the power factor, and by √3 for a three-phase supply with line-to-line voltage.' },
      { q: 'Can I convert amps to watts without the voltage?', a: 'No. The same current gives different power at different voltages, so you need the voltage as well.' },
      { q: 'What power factor should I use?', a: 'Use the value on the rating plate. If there is none, 1 is a fair guess for heaters and lamps, and 0.8 to 0.9 for motors.' },
      { q: 'How do I go back from watts to amps?', a: 'Divide the watts by the volts, and by the power factor on AC. The watts to amps calculator does it for all three circuit types.' },
    ],
    calcs: ['amps-to-watts-calculator', 'watts-to-amps-calculator', 'amps-to-kw-calculator'],
    related: ['ohms-law-explained', 'kva-vs-kw-and-power-factor'],
    ...base,
  },
  {
    slug: 'ohms-law-explained',
    title: 'Ohm’s law explained with worked examples',
    description: 'Learn Ohm’s law, V = I × R, and the power formulas. Find voltage, current, resistance or power from any two values, with worked examples.',
    intro: 'Ohm’s law says voltage equals current times resistance, V = I × R. A 12 V supply across a 6 Ω resistor drives 2 A and uses 24 W. Know any two of voltage, current, resistance and power, and you can find the rest.',
    steps: [
      'Write down the two values you know, for example 12 V and 6 Ω.',
      'Find the current with I = V ÷ R: 12 ÷ 6 = 2 A.',
      'Find the power with P = V × I: 12 × 2 = 24 W.',
      'To start from other pairs, rearrange: R = V ÷ I, V = I × R, P = I² × R and P = V² ÷ R.',
      'Or enter any two values in the Ohm’s law calculator and read the other two.',
    ],
    sections: [
      {
        h: 'The four quantities',
        p: [
          'Voltage (volts, V) is the push on the charge. Current (amps, A) is the flow. Resistance (ohms, Ω) is how much the part opposes the flow, and power (watts, W) is the rate at which energy is used. Every pair of them determines the other two.',
          'A mains example: a heater draws 10 A from a 230 V supply. Its resistance is 230 ÷ 10 = 23 Ω and its power is 230 × 10 = 2,300 W.',
        ],
      },
      {
        h: 'Starting from power and resistance',
        p: [
          'Sometimes the label gives the power and you know the resistance. An 8 Ω load rated at 100 W has a voltage of √(100 × 8), about 28.28 V, and a current of about 3.54 A. These come from P = V² ÷ R and P = I² × R.',
          'This is the usual route when you size a resistor, because resistors are rated by the power they can dissipate as heat.',
        ],
      },
      {
        h: 'Where the law stops being exact',
        p: ['Ohm’s law holds for resistors and for most wire at a steady temperature. It does not describe diodes, LEDs or lamp filaments, whose resistance changes with voltage or heat. For an AC load with coils or capacitors, resistance becomes impedance and the power factor also matters.'],
      },
    ],
    faqs: [
      { q: 'What is Ohm’s law?', a: 'Voltage equals current times resistance, V = I × R. It links the voltage across a part with the current through it.' },
      { q: 'How do I find power from volts and amps?', a: 'Multiply them: P = V × I. For 230 V and 10 A the power is 2,300 W.' },
      { q: 'How do I find resistance from power and voltage?', a: 'Use R = V² ÷ P. A 230 V lamp rated at 100 W has a resistance of 529 Ω when hot.' },
      { q: 'Does Ohm’s law work for AC?', a: 'For resistive loads, yes, using RMS values. For coils and capacitors you need impedance and the power factor.' },
    ],
    calcs: ['ohms-law-calculator', 'amps-to-ohms-calculator', 'ohms-to-volts-calculator'],
    related: ['how-to-convert-amps-to-watts', 'kva-vs-kw-and-power-factor'],
    ...base,
  },
  {
    slug: 'kva-vs-kw-and-power-factor',
    title: 'kVA vs kW: the difference and the power factor',
    description: 'kVA is apparent power and kW is real power. See how the power factor links them, how to convert both ways, and how to size a generator or UPS.',
    intro: 'kW is the real power that does work, and kVA is the apparent power the supply must carry. They are linked by the power factor: kW = kVA × power factor. A 100 kVA unit at a power factor of 0.8 delivers 80 kW.',
    steps: [
      'Find the power factor of the load on its plate, or work it out as watts divided by volt-amps. A load of 1,840 W on 2,300 VA has a power factor of 0.8.',
      'To go from kVA to kW, multiply by the power factor: 100 kVA × 0.8 = 80 kW.',
      'To go from kW to kVA, divide by the power factor: 40 kW ÷ 0.9 = 44.4 kVA.',
      'To find the current, divide the kVA by the voltage, and by √3 on a three-phase supply.',
      'Check the result with the kVA to kW and kW to kVA calculators.',
    ],
    sections: [
      {
        h: 'Why two units exist',
        p: [
          'A supply has to carry all of the current a load draws, even the part that does no useful work. That total is the apparent power in volt-amperes (VA). The part that becomes heat, light or motion is the real power in watts. The rest is reactive power, measured in VAR, which swings back and forth between the supply and the load.',
          'For the load above, 1,840 W of real power on 2,300 VA leaves 1,380 VAR of reactive power, and the phase angle between voltage and current is about 36.9 degrees.',
        ],
      },
      {
        h: 'Sizing a generator, UPS or transformer',
        p: [
          'These devices are rated in kVA because their wiring and windings are limited by current, not by what the load does with it. To size one, convert the load from kW to kVA using its power factor and leave some margin.',
          'A 40 kW load at a power factor of 0.9 needs about 44.4 kVA. On a three-phase 400 V supply, a 100 kVA rating corresponds to a current of about 144.3 A.',
        ],
      },
      {
        h: 'Improving a poor power factor',
        p: ['Motors and transformers lower the power factor. Capacitor banks or active correction raise it, so the same real power needs less current and a smaller supply. Some utilities charge extra for a low power factor on commercial tariffs.'],
      },
    ],
    faqs: [
      { q: 'Is kVA the same as kW?', a: 'Only when the power factor is 1. Otherwise kW is smaller than kVA by the power factor.' },
      { q: 'How do I convert kVA to kW?', a: 'Multiply the kVA by the power factor. 100 kVA at 0.8 gives 80 kW.' },
      { q: 'How do I convert kW to kVA?', a: 'Divide the kW by the power factor. 40 kW at 0.9 gives about 44.4 kVA.' },
      { q: 'Which power factor should I assume for a generator?', a: 'Generators are often rated at 0.8. If you do not know your load, use 0.8 and leave a margin.' },
    ],
    calcs: ['kva-to-kw-calculator', 'kw-to-kva-calculator', 'power-factor-calculator', 'kva-to-amps-calculator'],
    related: ['how-to-convert-amps-to-watts', 'ohms-law-explained'],
    ...base,
  },
  {
    slug: 'how-to-calculate-electricity-cost',
    title: 'How to calculate what an appliance costs to run',
    description: 'Work out the cost of running an appliance from its watts, the hours of use and your price per kWh, with a worked example per day, month and year.',
    intro: 'Multiply the power in kilowatts by the hours used and by the price per kWh. A 2,000 W heater running 1.5 hours a day at a price of 12 per kWh uses 3 kWh a day and costs 36 a day, 1,080 a month and 13,140 a year.',
    steps: [
      'Find the power in watts on the label and divide by 1,000 to get kilowatts. 2,000 W is 2 kW.',
      'Multiply by the hours of use per day: 2 kW × 1.5 h = 3 kWh a day.',
      'Multiply by your price per kWh, from your bill: 3 × 12 = 36 per day.',
      'Multiply by 30 for a month (1,080) or by 365 for a year (13,140).',
      'Or enter the watts, hours and price in the energy cost calculator.',
    ],
    sections: [
      {
        h: 'Kilowatt-hours, the unit on your bill',
        p: [
          'One kilowatt-hour is the energy of a 1,000 W appliance running for one hour. Your meter counts it and your supplier charges per kWh, so the cost is just energy times price. The calculator works in any currency, because it only multiplies by the price you type.',
          'Standby and cycling appliances do not run at full power all the time. A fridge may be rated at 150 W but runs perhaps a third of the day, so use the average hours it is actually drawing power.',
        ],
      },
      {
        h: 'Reading the label correctly',
        p: [
          'Labels show watts, or amps and volts. If you only have amps and volts, multiply them first, and on AC also multiply by the power factor. The amps to watts calculator does this, and the watts to kWh calculator turns a power and a time into energy.',
          'Check whether the number is the maximum or the average. A heater with a thermostat uses its maximum only while heating.',
        ],
      },
      {
        h: 'Finding what costs the most',
        p: ['Heating and cooling appliances, ovens, kettles and water heaters dominate a bill because their power is high. A 10 W LED lamp running 24 hours at a price of 8 per kWh costs only 1.92 a day, while a heater costs many times more. Use the calculator on each appliance and rank them.'],
      },
    ],
    faqs: [
      { q: 'How do I calculate the cost of running an appliance?', a: 'Power in kW times hours of use times the price per kWh. The result is the cost for that period.' },
      { q: 'How many kWh does a 1,000 W appliance use in an hour?', a: 'One kWh. That is where the unit gets its name.' },
      { q: 'Why does my bill differ from the estimate?', a: 'The bill may add fixed charges and taxes, and appliances rarely run at full power for the whole time.' },
      { q: 'Does the calculator work in any currency?', a: 'Yes. It multiplies by the price you enter, so use the price per kWh in your own currency.' },
    ],
    calcs: ['energy-cost-calculator', 'watts-to-kwh-calculator', 'electricity-bill-calculator'],
    related: ['how-to-convert-amps-to-watts', 'kva-vs-kw-and-power-factor'],
    ...base,
  },
  {
    slug: 'wire-gauge-and-voltage-drop',
    title: 'Wire gauge (AWG) and voltage drop explained',
    description: 'See how AWG numbers map to wire diameter and area, and how to estimate the voltage drop of a copper or aluminium cable over a given length.',
    intro: 'The AWG number gets smaller as the wire gets thicker: AWG 10 is 2.59 mm across and AWG 14 is 1.63 mm. Thinner wire has more resistance, so 15 A over 20 m of AWG 14 on a 230 V supply loses about 4.97 V, or 2.2 percent.',
    steps: [
      'Look up the gauge: enter the AWG number in the AWG to mm calculator for the diameter and the cross-section area.',
      'Note the current in amps and the one-way length in metres.',
      'Choose the material, copper or aluminium, and whether the supply is single or three phase.',
      'Enter these in the voltage drop calculator and read the drop in volts and as a percent of the supply.',
      'If the drop is too large, use a thicker gauge (a smaller AWG number) or a shorter run.',
    ],
    sections: [
      {
        h: 'What the gauge numbers mean',
        p: [
          'American Wire Gauge steps by a fixed ratio. Every six gauge numbers the diameter halves, and every three the cross-section area halves. AWG 14 has a cross-section of about 2.08 mm², AWG 10 about 5.26 mm² and AWG 12 about 3.31 mm².',
          'Larger wire carries more current for the same heating and loses less voltage over the same length. Local wiring rules, not this page, set the safe current for a given wire.',
        ],
      },
      {
        h: 'Estimating voltage drop',
        p: [
          'The drop equals the current times the resistance of the whole loop, that is, there and back. For 10 A over 30 m of AWG 10 copper on a 230 V single-phase supply the drop is about 1.97 V, or 0.85 percent. The same run in AWG 12 loses about 3.13 V, or 1.36 percent.',
          'Aluminium has higher resistivity than copper. 30 A over 50 m of AWG 8 aluminium loses about 10.1 V, which is 4.4 percent of 230 V, a drop that would usually be too large.',
        ],
      },
      {
        h: 'What drop is acceptable',
        p: ['Many installation standards aim for a drop of about 3 to 5 percent at most between the supply and the load, but the limit depends on the country and the circuit. Treat the calculator as an estimate, check your local wiring rules, and have a qualified electrician approve any fixed wiring.'],
      },
    ],
    faqs: [
      { q: 'Does a bigger AWG number mean thicker wire?', a: 'No. A bigger number means thinner wire. AWG 14 is thinner than AWG 10.' },
      { q: 'How do I convert AWG to mm?', a: 'Use d = 0.127 mm × 92^((36 − n) ÷ 39). AWG 10 gives about 2.59 mm.' },
      { q: 'How do I reduce voltage drop?', a: 'Use a thicker wire, a shorter run, copper instead of aluminium, or a higher supply voltage.' },
      { q: 'Is this estimate good enough for wiring a building?', a: 'No. It is a guide. Fixed wiring must follow your local code and be checked by a qualified person.' },
    ],
    calcs: ['awg-to-mm-calculator', 'voltage-drop-calculator', 'wire-diameter-to-awg-calculator'],
    related: ['ohms-law-explained', 'how-to-convert-amps-to-watts'],
    ...base,
  },
  {
    slug: 'lumens-lux-and-watts',
    title: 'Lumens, lux and watts: how much light do you need',
    description: 'Understand lumens, lux and lamp watts, convert between them with a worked example, and see how room area changes the brightness you get.',
    intro: 'Lumens measure the light a lamp gives out, and lux is the light that lands on each square metre. Divide lumens by area to get lux: 1,000 lumens spread over 10 m² gives 100 lux. Watts only say how much power the lamp draws.',
    steps: [
      'Find the lamp’s output in lumens on the box, and the area it lights in square metres.',
      'Divide lumens by area to get lux: 3,000 lm over 15 m² is 200 lux, or about 18.6 footcandles.',
      'To find the power, divide the lumens by the lamp’s efficacy in lumens per watt: 800 lm at 80 lm/W needs 10 W.',
      'For a target brightness, multiply lux by the area to get the lumens needed.',
      'Use the lumens to lux, lux to lumens and lumens to watts calculators to check each step.',
    ],
    sections: [
      {
        h: 'Why watts no longer tell you the brightness',
        p: [
          'Old incandescent lamps gave about 15 lumens per watt, so a watt rating was a fair guide to brightness. A lamp that needs 800 lumens would use about 53 W at that efficacy. An LED at 80 lumens per watt gives the same 800 lumens from 10 W.',
          'So compare lumens when you shop, and use watts to estimate the running cost.',
        ],
      },
      {
        h: 'Lux for the task',
        p: [
          'Recommended lux levels depend on what you do. Corridors need little, living rooms a moderate amount, and desks, kitchens and workshops need more. The calculators give the average lux on a surface, assuming all the light reaches it evenly.',
          'In a real room the walls, the fitting and the height of the lamp lose some of the light, so allow a margin and add task lights where you need more.',
        ],
      },
      {
        h: 'Footcandles and candela',
        p: ['Footcandles are the same idea in feet: one footcandle is 10.764 lux. Candela measures how bright a lamp is in one direction, which matters for spotlights, and this site has converters between candela, lumens and lux.'],
      },
    ],
    faqs: [
      { q: 'How do I convert lumens to lux?', a: 'Divide the lumens by the area in square metres. 1,000 lumens over 10 m² is 100 lux.' },
      { q: 'How many watts is 800 lumens?', a: 'It depends on the efficacy. An LED at 80 lm/W needs 10 W, and an old incandescent lamp at 15 lm/W needs about 53 W.' },
      { q: 'What is the difference between lumens and lux?', a: 'Lumens measure the total light from a source. Lux measures how much of it falls on each square metre.' },
      { q: 'Are the results exact?', a: 'No. They assume even lighting with no losses, so use them as a starting point.' },
    ],
    calcs: ['lumens-to-lux-calculator', 'lux-to-lumens-calculator', 'lumens-to-watts-calculator', 'lux-to-footcandles-calculator'],
    related: ['how-to-calculate-electricity-cost', 'ohms-law-explained'],
    ...base,
  },
  {
    slug: 'quadratic-formula-and-standard-deviation',
    title: 'Quadratic formula, Pythagoras and standard deviation',
    description: 'Three maths tools with worked examples: solve a quadratic with the discriminant, find a missing triangle side, and compute a standard deviation.',
    intro: 'The quadratic formula gives the roots of ax² + bx + c = 0. For x² − 3x + 2 the discriminant is 1 and the roots are 2 and 1. Pythagoras finds a side of a right triangle, and standard deviation measures how spread out numbers are.',
    steps: [
      'Quadratic: compute the discriminant b² − 4ac. For x² − 3x + 2 it is 9 − 8 = 1.',
      'If it is positive there are two real roots, x = (−b ± √discriminant) ÷ 2a, here 2 and 1. If it is negative the roots are complex.',
      'Pythagoras: for legs 5 and 12 the hypotenuse is √(25 + 144) = 13. For a hypotenuse of 17 and a leg of 8 the other leg is 15.',
      'Standard deviation: find the mean, square each distance from it, average the squares and take the root.',
      'Or use the quadratic equation solver, the Pythagorean theorem calculator and the standard deviation calculator.',
    ],
    sections: [
      {
        h: 'What the discriminant tells you',
        p: [
          'The discriminant decides the kind of roots before you solve anything. For 2x² + 5x − 3 it is 25 + 24 = 49, so there are two real roots, 0.5 and −3, and the lowest point of the curve sits at x = −1.25.',
          'For x² + 2x + 4 it is −12, which is negative: the curve never crosses the x axis and the roots are the complex pair −1 ± 1.732i.',
        ],
      },
      {
        h: 'Population and sample standard deviation',
        p: [
          'For the data 2, 4, 4, 4, 5, 5, 7, 9 the mean is 5 and the variance is 4, so the population standard deviation is 2. Use the population version when the numbers are the whole group.',
          'When the numbers are a sample from a bigger group, divide by n − 1 instead of n. The data 10, 12, 23, 23, 16, 23, 21, 16 have a mean of 18 and a sample variance of about 27.43, which gives a sample standard deviation of about 5.24.',
        ],
      },
      {
        h: 'Right triangles in practice',
        p: ['Whole-number triples such as 3-4-5, 5-12-13 and 8-15-17 are handy for checking a square corner when you build. The calculator also gives the area and the perimeter, for example 60 and 40 for the 8-15-17 triangle.'],
      },
    ],
    faqs: [
      { q: 'What does a negative discriminant mean?', a: 'The quadratic has no real roots. Its roots are a pair of complex numbers.' },
      { q: 'When do I divide by n − 1 for standard deviation?', a: 'When your numbers are a sample of a larger group. Divide by n when they are the whole group.' },
      { q: 'How do I find a missing leg of a right triangle?', a: 'Subtract the square of the known leg from the square of the hypotenuse and take the root.' },
      { q: 'Can the calculators handle decimals and negatives?', a: 'Yes. Enter any numbers, and use the minus sign for negatives.' },
    ],
    calcs: ['quadratic-equation-solver', 'pythagorean-theorem-calculator', 'standard-deviation-calculator', 'variance-calculator'],
    related: ['ohms-law-explained', 'lumens-lux-and-watts'],
    ...base,
  },
];
