import { ActionIcon, type ActionIconProps, Button, Tooltip } from '@mantine/core';
import type { AriaAttributes, MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import { useHeaderLabels } from '../hooks/useBreakpoints.ts';

type Props = ActionIconProps &
  Pick<AriaAttributes, 'aria-pressed' | 'aria-haspopup' | 'aria-busy'> & {
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    disabled?: boolean;
    /** Said twice: the tooltip on hover, and the name a screen reader reads. */
    label: string;
    /** A tooltip other than the label, for a state the name shouldn't change with. */
    tooltip?: string;
    /** A link instead of a button. */
    to?: string;
    /** What the link carries to the page it leads to (`SongLinkState`). */
    state?: unknown;
    /**
     * A header's way somewhere: from 768 px up its name stands beside the icon (D168); `true`
     * says the label, a string says something shorter (the label stays its full name).
     */
    labelled?: boolean | string;
    children: ReactNode;
  };

/**
 * A count on the icon (the queue's) may stand out past the button's edge: Mantine clips buttons
 * for a loading overlay, which these never show.
 */
const UNCLIPPED = { root: { overflow: 'visible' } } as const;

/** A header's icon with its name beside it (D168): as quiet, and as tall, as the bare icon. */
export const NAMED_ICON = {
  variant: 'subtle',
  color: 'gray',
  size: 'sm',
  h: 34,
  px: 10,
  styles: {
    ...UNCLIPPED,
    // The icon close to its name, so each pair reads as one; the room goes between the pairs.
    section: { marginInlineEnd: 4 },
  },
} as const;

/**
 * An icon with its name: the toolbar's and page headers' buttons. Subtle and grey by the theme;
 * `lg` unless asked otherwise.
 */
export function IconButton({
  label,
  tooltip,
  to,
  state,
  size = 'lg',
  labelled = false,
  children,
  ...props
}: Props) {
  const wide = useHeaderLabels();
  if (labelled !== false && wide) {
    const text = labelled === true ? label : labelled;
    const { variant, color, disabled, onClick } = props;
    const common = {
      ...NAMED_ICON,
      variant: variant ?? NAMED_ICON.variant,
      color: color ?? NAMED_ICON.color,
      // Decoration beside the name, a count on it included: the name says it (`label`).
      leftSection: <span aria-hidden>{children}</span>,
      disabled,
      'aria-label': text === label ? undefined : label,
      'aria-pressed': props['aria-pressed'],
      'aria-haspopup': props['aria-haspopup'],
    } as const;
    const named =
      to === undefined ? (
        <Button {...common} onClick={onClick}>
          {text}
        </Button>
      ) : (
        <Button {...common} component={Link} to={to} state={state} onClick={onClick}>
          {text}
        </Button>
      );
    // The name is on the button; a tooltip only says what it doesn't.
    return tooltip === undefined || tooltip === text ? (
      named
    ) : (
      <Tooltip label={tooltip}>{named}</Tooltip>
    );
  }
  return (
    <Tooltip label={tooltip ?? label}>
      {to === undefined ? (
        <ActionIcon size={size} aria-label={label} styles={UNCLIPPED} {...props}>
          {children}
        </ActionIcon>
      ) : (
        <ActionIcon
          component={Link}
          to={to}
          state={state}
          size={size}
          aria-label={label}
          styles={UNCLIPPED}
          {...props}
        >
          {children}
        </ActionIcon>
      )}
    </Tooltip>
  );
}
