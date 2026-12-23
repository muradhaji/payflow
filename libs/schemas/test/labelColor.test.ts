import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  isPredefinedLabelColor,
  LABEL_COLORS,
  labelTones,
  randomLabelColor,
} from '../src/labelColor.js';
import { REGEX } from '../src/regex.js';

const SCHEMES = ['light', 'dark'] as const;

// Every hue in steps of 3 degrees, at the ends and the middle of the range of
// saturation and lightness: 120 x 3 x 3 = 1,080 colors.
const ENDS = [0, 0.5, 0.999999];
const generated = Array.from({ length: 120 }, (_, i) => i / 120).flatMap(
  (hue) =>
    ENDS.flatMap((saturation) =>
      ENDS.map((lightness) => {
        const values = [hue, saturation, lightness];
        return randomLabelColor(() => values.shift() ?? 0.5);
      })
    )
);

describe('contrastRatio', () => {
  it('follows WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
  });
});

describe('predefined label colors', () => {
  it('are these 8, in this order', () => {
    expect(
      Object.entries(LABEL_COLORS).map(([name, { code }]) => [name, code])
    ).toEqual([
      ['green', '#3A9A55'],
      ['blue', '#2F6FD0'],
      ['violet', '#6A4BD6'],
      ['pink', '#C93A7E'],
      ['red', '#D04A33'],
      ['orange', '#E07A2E'],
      ['amber', '#C99A12'],
      ['slate', '#6B7886'],
    ]);
  });

  it('use the approved tones, not calculated ones', () => {
    expect(labelTones('#3A9A55', 'light')).toEqual({
      background: '#DDF1E2',
      text: '#1E6233',
      dot: '#3A9A55',
    });
    expect(labelTones('#3A9A55', 'dark')).toEqual({
      background: '#1C3A26',
      text: '#A6DDB4',
      dot: '#A6DDB4',
    });
  });
});

describe('labelTones', () => {
  const codes = [
    ...Object.values(LABEL_COLORS).map(({ code }) => code),
    ...generated,
    // The API accepts any code, so the worst ones have to be readable too.
    '#000000',
    '#FFFFFF',
    '#FFFF00',
    '#808080',
  ];

  it.each(SCHEMES)('keeps the text readable in the %s theme', (scheme) => {
    const unreadable = codes.filter((code) => {
      const { background, text } = labelTones(code, scheme);
      return contrastRatio(text, background) < 4.5;
    });
    expect(unreadable).toEqual([]);
  });
});

describe('randomLabelColor', () => {
  it('gives valid codes of many colors, none of them predefined', () => {
    expect(generated.every((code) => REGEX.LABEL_COLOR.test(code))).toBe(true);
    expect(generated.some(isPredefinedLabelColor)).toBe(false);
    expect(new Set(generated).size).toBeGreaterThan(1000);
  });

  it('gives a new color on every call', () => {
    const colors = Array.from({ length: 50 }, () => randomLabelColor());
    expect(new Set(colors).size).toBeGreaterThan(45);
  });
});
