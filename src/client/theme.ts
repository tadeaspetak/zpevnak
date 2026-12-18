import {
  ActionIcon,
  Alert,
  Badge,
  createTheme,
  type MantineColorsTuple,
  Modal,
  Paper,
  Tooltip,
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type VariantColorsResolver,
} from '@mantine/core';

/**
 * Outline buttons take their colour's text shade, which Mantine picks per colour scheme. Its
 * own outline in dark mode is the palest shade (red.0): a red outline read as white.
 */
const variantColorResolver: VariantColorsResolver = (input) => {
  const colors = defaultVariantColorsResolver(input);
  // A subtle button in the brand colour would hover in tinted orange, rust brown in dark mode
  // (D61): it hovers neutral, like every other subtle control.
  if (input.variant === 'subtle' && (!input.color || input.color === 'orange')) {
    return { ...colors, hover: 'var(--mantine-color-default-hover)' };
  }
  if (input.variant === 'outline' && input.color && !input.color.includes('.')) {
    const text = `var(--mantine-color-${input.color}-text)`;
    return { ...colors, color: text, border: `1px solid ${text}` };
  }
  return colors;
};

/**
 * The one brand colour (D61), in one place so it can change, or become a setting. Shade 7 is
 * what buttons are filled with, in both schemes: white on it is 5.2:1 and passes WCAG AA
 * (Mantine's own orange.8 was 3.6:1, its dark-mode orange.5 2.2:1). As text on the dark
 * background it is too dark (3.0:1), so text in the brand colour uses `--brand-text`: shade 7
 * on light, shade 4 on dark (6.9:1).
 */
const BRAND: MantineColorsTuple = [
  '#fff7ed',
  '#ffedd5',
  '#fed7aa',
  '#fdba74',
  '#fb923c',
  '#f97316',
  '#ea580c',
  '#c2410c',
  '#9a3412',
  '#7c2d12',
];

/**
 * A songbook's paper (D171): the page a warm off-white rather than white, cards a shade lighter
 * so they lift off it. The greys are warmed to match, so every rule, border and dimmed line
 * belongs to the same paper; dark mode is a warm brown-black rather than Mantine's blue-grey.
 */
export const PAPER = { page: '#fbf6ee', card: '#fffdf9' };

/** Red as text on the paper, light mode: Mantine's red.9, which passes AA on it. */
export const RED_TEXT = '#c92a2a';

/** The chorus's tint on the song (D173): warm, apart from a note's neutral one (D139). */
export const CHORUS_BG = { light: '#fdeee0', dark: '#2e241c' };

const WARM_GRAY: MantineColorsTuple = [
  '#f8f3ec',
  '#f1e9de',
  '#e7dccd',
  '#d9cbb9',
  '#bfae9a',
  '#9c8c79',
  '#7d6e5e',
  '#62564a',
  '#463c33',
  '#2b231c',
];

const WARM_DARK: MantineColorsTuple = [
  '#e6dfd6',
  '#c4b9ad',
  '#978b7e',
  '#6f655a',
  '#4c443c',
  '#3a332d',
  '#2b2621',
  '#1f1b17',
  '#181512',
  '#110e0c',
];

/** Headings, the app's name and song titles; everything else stays in the system's sans. */
const SERIF = 'Literata, "Iowan Old Style", Charter, Georgia, serif';

export const theme = createTheme({
  // Replaces Mantine's orange, so `color="orange"` and the primary colour are the same thing.
  colors: { orange: BRAND, gray: WARM_GRAY, dark: WARM_DARK },
  black: WARM_GRAY[9],
  primaryColor: 'orange',
  primaryShade: { light: 7, dark: 7 },
  fontFamily:
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  headings: { fontFamily: SERIF, fontWeight: '650' },
  defaultRadius: 'md',
  cursorType: 'pointer',
  variantColorResolver,
  components: {
    // Icon buttons are quiet by default: the toolbar's and headers' many. A filled one says so.
    ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'subtle', color: 'gray' } }),
    // An icon's name shows to the keyboard too, not only to a mouse. Never on touch: a tap
    // acts, and a name left hanging over the page would hide what it opened.
    Tooltip: Tooltip.extend({
      defaultProps: { events: { hover: true, focus: true, touch: false } },
    }),
    // Badges are neutral unless they mean something (D61); never the tinted `light`.
    Badge: Badge.extend({ defaultProps: { variant: 'default' } }),
    // An alert's colour says what kind of message it is: never the brand orange, which in dark
    // mode reads as an error and matches the buttons. Neutral unless a call site says otherwise.
    Alert: Alert.extend({
      defaultProps: { color: 'gray' },
      // Mantine clips the message for an ellipsis no alert here uses; it cut off the focus
      // ring of a button inside one ("Převést", "Opravit").
      styles: { message: { overflow: 'visible' } },
    }),
    // Cards lift off the paper: a shade lighter than the page (D171).
    Paper: Paper.extend({ styles: { root: { backgroundColor: 'var(--card-bg)' } } }),
    // A dialog's subject is its title: a heading, not body text.
    Modal: Modal.extend({
      styles: {
        // A long dialog scrolls: what the keyboard brings into sight comes with room for its
        // focus ring, not flush with the edge.
        content: { scrollPaddingBlock: 'var(--mantine-spacing-xs)' },
        // A tinted header, set off by a rule, so the title doesn't blend into the content.
        header: {
          background: 'var(--modal-header-bg)',
          borderBottom: '1px solid var(--mantine-color-default-border)',
          marginBottom: 'var(--mantine-spacing-md)',
        },
        title: { fontWeight: 700, fontSize: 'var(--mantine-font-size-lg)' },
      },
    }),
  },
});

/** Secondary text on dark: between dark.2 (too faint) and dark.1 (nearly the text), warm. */
export const DARK_DIMMED = '#a89c8f';

/**
 * The brand colour as text, chords included: the filled shade on light, a lighter one on dark
 * (see BRAND). Secondary text one step darker than Mantine's default, whose gray.6 is 3.3:1 on
 * white and fails WCAG AA. A note on the song is a neutral tint with a rule (D139): set apart
 * from the song, never the chords' orange.
 */
export const cssVariablesResolver: CSSVariablesResolver = (t) => ({
  variables: { '--chord-color': 'var(--brand-text)', '--font-serif': SERIF },
  light: {
    '--mantine-color-body': PAPER.page,
    '--card-bg': PAPER.card,
    // Inputs and default buttons: the card's paper, not a white that glares on the page.
    '--mantine-color-default': PAPER.card,
    // Red as text (a rejected song's badge, a delete): Mantine's shade 7 fails on the paper.
    '--mantine-color-red-text': RED_TEXT,
    '--chorus-bg': CHORUS_BG.light,
    '--brand-text': t.colors.orange[7],
    '--mantine-color-dimmed': t.colors.gray[7],
    '--modal-header-bg': t.colors.gray[0],
    '--note-bg': t.colors.gray[1],
    '--note-rule': t.colors.gray[5],
    '--note-flash': t.colors.gray[3],
  },
  dark: {
    '--card-bg': t.colors.dark[6],
    '--chorus-bg': CHORUS_BG.dark,
    '--brand-text': t.colors.orange[4],
    // Mantine's dark.2 is 4.0:1 on the dark body; this passes on cards and modals too.
    '--mantine-color-dimmed': DARK_DIMMED,
    '--modal-header-bg': t.colors.dark[6],
    '--note-bg': t.colors.dark[5],
    '--note-rule': t.colors.dark[2],
    '--note-flash': t.colors.dark[4],
  },
});
