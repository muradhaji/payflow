import {
  createTheme,
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from '@mantine/core';

import classes from './theme.module.css';

// The values are the Tide colours of the approved mockup (spec 019; the
// layout is from spec 011), which is the source of truth for the design.
// Components use the roles below or the `brand`,
// `danger` and `gray` colors without a shade, never a hex value.

const brand: MantineColorsTuple = [
  '#E9F5F6',
  '#D0EAEC',
  '#A6D7DB',
  '#7CC2C8',
  '#4FA6AE',
  '#2F8E99',
  '#1F7A86',
  '#176570',
  '#114E57',
  '#0B373D',
];

const danger: MantineColorsTuple = [
  '#FDF1EE',
  '#FAE8E2',
  '#F6C7BA',
  '#FFA38C',
  '#E9826A',
  '#D0624A',
  '#BD5038',
  '#B04730',
  '#7A2E1F',
  '#40282A',
];

// Mantine's own components take their light neutrals from `gray` and their
// dark ones from `dark`, so both are replaced with the teal-grey neutrals.
const gray: MantineColorsTuple = [
  '#F7FAFA',
  '#E8F0F1',
  '#D7E5E7',
  '#BFD1D4',
  '#7F9AA1',
  '#66808A',
  '#4D6670',
  '#3F5961',
  '#243F46',
  '#18343A',
];

const dark: MantineColorsTuple = [
  '#E6F2F2',
  '#C6DADC',
  '#9DB8BD',
  '#7F9AA1',
  '#28444D',
  '#24404A',
  '#1F3943',
  '#0F1F26',
  '#0C1A20',
  '#08141A',
];

/** Page background per scheme, also the color of the browser's address bar. */
export const PAGE_COLOR = { light: '#F4F8F8', dark: '#0F1F26' } as const;

// Roles that change with the color scheme.
const lightRoles: Record<`--pf-${string}`, string> = {
  '--pf-page': PAGE_COLOR.light,
  '--pf-panel': '#E8F0F1',
  '--pf-inner': '#FFFFFF',
  '--pf-text': '#18343A',
  '--pf-muted': '#4D6670',
  '--pf-accent': '#1A6E79',
  '--pf-on-accent': '#FFFFFF',
  '--pf-selected': '#D6ECEE',
  '--pf-track': '#D7E5E7',
  '--pf-field': '#7F9AA1',
  '--pf-danger': '#B04730',
  '--pf-danger-soft': '#FAE8E2',
  '--pf-danger-filled': '#BD5038',
  '--pf-danger-filled-hover': '#B04730',
  '--pf-on-danger': '#FFFFFF',
  '--pf-bar': '#18343A',
  '--pf-on-bar': '#FFFFFF',
  '--pf-bar-active': '#18343A',
};

const darkRoles: typeof lightRoles = {
  '--pf-page': PAGE_COLOR.dark,
  '--pf-panel': '#162B34',
  '--pf-inner': '#1F3943',
  '--pf-text': '#E6F2F2',
  '--pf-muted': '#9DB8BD',
  '--pf-accent': '#7FD3D6',
  '--pf-on-accent': '#0F1F26',
  '--pf-selected': '#1D4A52',
  '--pf-track': '#28444D',
  '--pf-field': '#5F8089',
  '--pf-danger': '#FFA38C',
  '--pf-danger-soft': '#40282A',
  '--pf-danger-filled': '#FFA38C',
  '--pf-danger-filled-hover': '#FFB6A3',
  '--pf-on-danger': '#2B0D05',
  '--pf-bar': '#1F3943',
  '--pf-on-bar': '#E6F2F2',
  '--pf-bar-active': '#0F1F26',
};

// Mantine's variables, pointed at the roles. The same in both schemes: only
// the roles change.
const mantineRoles = {
  // The teal panel with a page's main number, the same in both schemes.
  '--pf-hero': 'var(--mantine-color-brand-6)',
  '--pf-on-hero': '#FFFFFF',
  '--pf-hero-soft': 'rgba(255, 255, 255, 0.28)',
  // Behind white text: darker than the panel, because any lighter shade of
  // the teal is too light for white text.
  '--pf-hero-quiet': 'rgba(0, 0, 0, 0.2)',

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

const pillHeight = (size: unknown) =>
  size === 'sm' ? 'var(--pf-pill)' : 'var(--pf-pill-main)';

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
  black: '#18343A',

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
        overlayProps: { color: '#06141A', backgroundOpacity: 0.55 },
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
      // Two sizes: `md` for main buttons, `sm` for the others. Set here
      // because Mantine writes its own sizes on the element itself.
      vars: (_theme: unknown, props: { size?: unknown }) => ({
        root: {
          '--button-height': pillHeight(props.size),
          '--button-padding-x': '16px',
          '--button-fz': 'var(--pf-pill-text)',
        },
      }),
      classNames: { root: classes.button },
    },
    ActionIcon: {
      defaultProps: { radius: PILL },
      vars: (_theme: unknown, props: { size?: unknown }) => ({
        root: { '--ai-size': pillHeight(props.size) },
      }),
      classNames: { root: classes.iconButton },
    },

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
