import {
  createTheme,
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from '@mantine/core';

import classes from './theme.module.css';

// The values come from the approved mockup (spec 011), which is the source of
// truth for the design. Components use the roles below or the `brand`,
// `danger` and `gray` colors without a shade, never a hex value.

const brand: MantineColorsTuple = [
  '#EEF0FF',
  '#DFE3FF',
  '#BEC6FF',
  '#9CA8FF',
  '#7483FF',
  '#4C5EFB',
  '#2438F5',
  '#1B2BC4',
  '#151F94',
  '#0E1666',
];

const danger: MantineColorsTuple = [
  '#FFF2EE',
  '#FFE5DD',
  '#FFC4B3',
  '#FF9B80',
  '#F5714D',
  '#DE4A20',
  '#C23208',
  '#B52C08',
  '#7C2410',
  '#43201A',
];

// Mantine's own components take their light neutrals from `gray` and their
// dark ones from `dark`, so both are replaced with the bluish neutrals.
const gray: MantineColorsTuple = [
  '#F8F8FE',
  '#F1F2FB',
  '#D9DDF6',
  '#C9CEEC',
  '#8186AF',
  '#6B7096',
  '#565B7C',
  '#42476A',
  '#262B4D',
  '#0C1033',
];

const dark: MantineColorsTuple = [
  '#F2F3FF',
  '#D3D6F0',
  '#ABB1D6',
  '#8F96C2',
  '#323961',
  '#2C3259',
  '#262C50',
  '#0A0C1E',
  '#080A19',
  '#060713',
];

/** Page background per scheme, also the color of the browser's address bar. */
export const PAGE_COLOR = { light: '#FFFFFF', dark: '#0A0C1E' } as const;

// Roles that change with the color scheme.
const lightRoles: Record<`--pf-${string}`, string> = {
  '--pf-page': PAGE_COLOR.light,
  '--pf-panel': '#F1F2FB',
  '--pf-inner': '#FFFFFF',
  '--pf-text': '#0C1033',
  '--pf-muted': '#565B7C',
  '--pf-accent': '#2438F5',
  '--pf-on-accent': '#FFFFFF',
  '--pf-selected': '#DFE3FF',
  '--pf-track': '#D9DDF6',
  '--pf-field': '#8186AF',
  '--pf-danger': '#B52C08',
  '--pf-danger-soft': '#FFE5DD',
  '--pf-danger-filled': '#C23208',
  '--pf-danger-filled-hover': '#B52C08',
  '--pf-on-danger': '#FFFFFF',
  '--pf-bar': '#0C1033',
  '--pf-on-bar': '#FFFFFF',
  '--pf-bar-active': '#0C1033',
};

const darkRoles: typeof lightRoles = {
  '--pf-page': PAGE_COLOR.dark,
  '--pf-panel': '#161A33',
  '--pf-inner': '#262C50',
  '--pf-text': '#F2F3FF',
  '--pf-muted': '#ABB1D6',
  '--pf-accent': '#9CA8FF',
  '--pf-on-accent': '#0A0C1E',
  '--pf-selected': '#272F6B',
  '--pf-track': '#323961',
  '--pf-field': '#767DAD',
  '--pf-danger': '#FF9B80',
  '--pf-danger-soft': '#43201A',
  '--pf-danger-filled': '#FF9B80',
  '--pf-danger-filled-hover': '#FFB09A',
  '--pf-on-danger': '#2B0D05',
  '--pf-bar': '#262C50',
  '--pf-on-bar': '#F2F3FF',
  '--pf-bar-active': '#0A0C1E',
};

// Mantine's variables, pointed at the roles. The same in both schemes: only
// the roles change.
const mantineRoles = {
  // The blue panel with a page's main number, the same in both schemes.
  '--pf-hero': 'var(--mantine-color-brand-6)',
  '--pf-on-hero': '#FFFFFF',
  '--pf-hero-soft': 'rgba(255, 255, 255, 0.28)',
  // Behind white text: the soft one would be too light for it.
  '--pf-hero-quiet': 'rgba(255, 255, 255, 0.18)',

  // The background of quiet buttons; a panel sets its own.
  '--pf-quiet': 'var(--pf-panel)',

  '--mantine-color-body': 'var(--pf-page)',
  '--mantine-color-text': 'var(--pf-text)',
  '--mantine-color-bright': 'var(--pf-text)',
  '--mantine-color-dimmed': 'var(--pf-muted)',
  '--mantine-color-placeholder': 'var(--pf-muted)',
  '--mantine-color-anchor': 'var(--pf-accent)',
  '--mantine-color-error': 'var(--pf-danger)',
  '--mantine-color-default': 'var(--pf-inner)',
  '--mantine-color-default-hover': 'var(--pf-selected)',
  '--mantine-color-default-color': 'var(--pf-text)',
  '--mantine-color-default-border': 'var(--pf-track)',
  '--mantine-color-disabled': 'var(--pf-track)',
  '--mantine-color-disabled-color': 'var(--pf-muted)',
  '--mantine-color-disabled-border': 'var(--pf-track)',

  '--mantine-color-brand-text': 'var(--pf-accent)',
  '--mantine-color-brand-light': 'var(--pf-selected)',
  '--mantine-color-brand-light-hover': 'var(--pf-selected)',
  '--mantine-color-brand-light-color': 'var(--pf-accent)',
  '--mantine-color-brand-outline': 'var(--pf-accent)',

  '--mantine-color-danger-text': 'var(--pf-danger)',
  '--mantine-color-danger-filled': 'var(--pf-danger-filled)',
  '--mantine-color-danger-filled-hover': 'var(--pf-danger-filled-hover)',
  '--mantine-color-danger-light': 'var(--pf-danger-soft)',
  '--mantine-color-danger-light-hover': 'var(--pf-danger-soft)',
  '--mantine-color-danger-light-color': 'var(--pf-danger)',
  '--mantine-color-danger-outline': 'var(--pf-danger)',

  '--mantine-color-gray-text': 'var(--pf-muted)',
  '--mantine-color-gray-light': 'var(--pf-track)',
  '--mantine-color-gray-light-hover': 'var(--pf-track)',
  '--mantine-color-gray-light-color': 'var(--pf-text)',
};

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: { ...lightRoles, ...mantineRoles },
  dark: { ...darkRoles, ...mantineRoles },
});

const PILL = '999px';

export const theme = createTheme({
  breakpoints: {
    xs: '576px',
    sm: '768px',
    md: '992px',
    lg: '1200px',
    xl: '1400px',
  },
  cursorType: 'pointer',

  colors: { brand, danger, gray, dark },
  primaryColor: 'brand',
  primaryShade: 6,
  white: '#FFFFFF',
  black: '#0C1033',

  variantColorResolver: (input) => {
    const colors = defaultVariantColorsResolver(input);

    if (input.color === 'danger' && input.variant === 'filled') {
      return { ...colors, color: 'var(--pf-on-danger)' };
    }
    if (input.color === 'danger' && input.variant === 'white') {
      return { ...colors, color: 'var(--mantine-color-danger-7)' };
    }
    // Quiet actions, on the page or inside a panel.
    if (input.variant === 'soft') {
      return {
        background: 'var(--pf-quiet)',
        hover: 'var(--pf-selected)',
        color: 'var(--pf-text)',
        border: 'none',
      };
    }
    // The main action on selected payments.
    if (input.variant === 'strong') {
      return {
        background: 'var(--pf-text)',
        hover: 'var(--pf-text)',
        color: 'var(--pf-page)',
        border: 'none',
      };
    }
    return colors;
  },

  // Onest has every Azerbaijani letter and the manat sign; a replacement has
  // to have them too. Currency Signs adds the signs Onest lacks (spec 012).
  fontFamily: "'Onest Variable', 'Currency Signs', system-ui, sans-serif",
  fontSizes: {
    xs: '0.8125rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  headings: {
    fontFamily: "'Onest Variable', 'Currency Signs', system-ui, sans-serif",
    fontWeight: '700',
    sizes: {
      h1: {
        fontSize: 'clamp(2.125rem, 1.6rem + 2.3vw, 2.75rem)',
        lineHeight: '1.05',
      },
      h2: { fontSize: '1.5rem', lineHeight: '1.2' },
      h3: { fontSize: '1.25rem', lineHeight: '1.2' },
    },
  },

  spacing: {
    xs: '0.625rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.25rem',
    xl: '1.75rem',
  },
  radius: {
    xs: '0.5rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.75rem',
  },
  defaultRadius: 'md',

  components: {
    Title: { classNames: { root: classes.title } },

    // Panels: no border and no shadow, only their own background.
    Card: {
      defaultProps: { radius: 'xl' },
      classNames: { root: classes.panel },
    },
    Paper: { defaultProps: { radius: 'xl' } },
    Modal: {
      defaultProps: {
        radius: 'xl',
        overlayProps: { color: '#050820', backgroundOpacity: 0.55 },
      },
    },

    SegmentedControl: {
      defaultProps: {
        radius: PILL,
        color: 'var(--pf-text)',
        withItemsBorders: false,
      },
      classNames: { root: classes.segments, label: classes.segment },
    },

    Button: {
      defaultProps: {
        radius: PILL,
        size: 'md',
        loaderProps: { type: 'dots', color: 'currentColor' },
      },
      classNames: { root: classes.button },
    },
    ActionIcon: { defaultProps: { radius: PILL } },

    Input: {
      vars: (_theme: unknown, props: { error?: unknown }) => ({
        wrapper: props.error ? {} : { '--input-bd': 'var(--pf-field)' },
      }),
    },
    Checkbox: {
      defaultProps: {
        radius: 'xs',
        color: 'var(--pf-accent)',
        iconColor: 'var(--pf-on-accent)',
      },
      classNames: { input: classes.checkbox },
    },
    Accordion: { classNames: { item: classes.accordionItem } },
    Notification: { classNames: { icon: classes.notificationIcon } },
  },
});
