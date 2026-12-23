// Colors of labels (spec 021). A label stores one color code. The chip's
// background, text and dot come from it, for the light and the dark theme.

export type LabelScheme = 'light' | 'dark';

export interface LabelTones {
  background: string;
  text: string;
  dot: string;
}

const tones = (background: string, text: string, dot = text): LabelTones => ({
  background,
  text,
  dot,
});

// The predefined colors, in the order of the form. The values are from the
// approved mockup.
export const LABEL_COLORS = {
  green: {
    code: '#3A9A55',
    light: tones('#DDF1E2', '#1E6233', '#3A9A55'),
    dark: tones('#1C3A26', '#A6DDB4'),
  },
  blue: {
    code: '#2F6FD0',
    light: tones('#DCE8FB', '#1D4F91', '#2F6FD0'),
    dark: tones('#1C2F4A', '#A9C8F5'),
  },
  violet: {
    code: '#6A4BD6',
    light: tones('#E9E2FB', '#4B2FA0', '#6A4BD6'),
    dark: tones('#2D2550', '#C6B8F5'),
  },
  pink: {
    code: '#C93A7E',
    light: tones('#FBE1EE', '#8E2257', '#C93A7E'),
    dark: tones('#45213A', '#F2AFCF'),
  },
  red: {
    code: '#D04A33',
    light: tones('#FBE3DF', '#9A2E1C', '#D04A33'),
    dark: tones('#46231E', '#F5B1A5'),
  },
  orange: {
    code: '#E07A2E',
    light: tones('#FCE7D6', '#8A4210', '#E07A2E'),
    dark: tones('#45301F', '#F5C29A'),
  },
  amber: {
    code: '#C99A12',
    light: tones('#F8EDC8', '#6E5306', '#C99A12'),
    dark: tones('#3F3517', '#EBD27F'),
  },
  slate: {
    code: '#6B7886',
    light: tones('#E4E8EC', '#3A4652', '#6B7886'),
    dark: tones('#2A3138', '#C3CCD5'),
  },
} as const;

export type LabelColorName = keyof typeof LABEL_COLORS;

export const LABEL_COLOR_NAMES = Object.keys(LABEL_COLORS) as LabelColorName[];

const predefined = (code: string) =>
  Object.values(LABEL_COLORS).find((color) => color.code === code);

export const isPredefinedLabelColor = (code: string): boolean =>
  predefined(code) !== undefined;

const toRgb = (code: string): number[] =>
  [1, 3, 5].map((start) => parseInt(code.slice(start, start + 2), 16));

const toCode = (rgb: number[]): string =>
  '#' +
  rgb
    .map((value) => Math.round(value).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

// `share` 0 is `from`, 1 is `to`.
const mix = (from: string, to: string, share: number): string => {
  const target = toRgb(to);
  return toCode(
    toRgb(from).map((value, i) => value + (target[i] - value) * share)
  );
};

const luminance = (code: string): number => {
  const [r, g, b] = toRgb(code).map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The WCAG contrast ratio of two colors, from 1 to 21. */
export const contrastRatio = (a: string, b: string): number => {
  const [darker, lighter] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (lighter + 0.05) / (darker + 0.05);
};

// `panel` is where the dot is shown: the inner surface of the web app's theme.
const SCHEMES = {
  light: { base: '#FFFFFF', share: 0.84, towards: '#000000', panel: '#FFFFFF' },
  dark: { base: '#12212A', share: 0.75, towards: '#FFFFFF', panel: '#1F3943' },
} as const;

// WCAG asks for 4.5 for text; a little more allows for rounding.
const TEXT_CONTRAST = 5;
const DOT_CONTRAST = 2;
const STEPS = 25;

// The color itself, moved towards black or white only as far as needed.
const readable = (
  code: string,
  on: string,
  towards: string,
  minimum: number
): string => {
  for (let step = 0; step < STEPS; step++) {
    const candidate = mix(code, towards, step / STEPS);
    if (contrastRatio(candidate, on) >= minimum) return candidate;
  }
  return towards;
};

/** The chip's colors: the approved ones for the 8, calculated for others. */
export const labelTones = (code: string, scheme: LabelScheme): LabelTones => {
  const known = predefined(code);
  if (known) return known[scheme];

  const { base, share, towards, panel } = SCHEMES[scheme];
  const background = mix(code, base, share);
  return {
    background,
    text: readable(code, background, towards, TEXT_CONTRAST),
    dot: readable(code, panel, towards, DOT_CONTRAST),
  };
};

const fromHsl = (hue: number, saturation: number, lightness: number) => {
  const range = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return 255 * (lightness - range * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return toCode([channel(0), channel(8), channel(4)]);
};

/**
 * A color of any hue, never close to white, black or grey, and never one of
 * the predefined ones. `random` is replaced only in tests.
 */
export const randomLabelColor = (
  random: () => number = Math.random
): string => {
  let code: string;
  do {
    code = fromHsl(
      random() * 360,
      0.55 + random() * 0.2,
      0.42 + random() * 0.12
    );
  } while (isPredefinedLabelColor(code));
  return code;
};
