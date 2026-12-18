import { Paper, type PaperProps } from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './PickCard.module.css';

/**
 * A card with the icon's pick faint behind it (D173): the app saying what it is, on home's card
 * and at the top of „O Zpěvňáku“. Only there: the pick keeps meaning „this is Zpěvňák“ (D175).
 * `bare`: the pick without the card, on the page itself, whole rather than cut by an edge.
 */
export function PickCard({
  bare = false,
  children,
  ...props
}: PaperProps & { bare?: boolean; children: ReactNode }) {
  return (
    <Paper
      withBorder={!bare}
      p={bare ? 0 : 'md'}
      radius="md"
      bg={bare ? 'transparent' : undefined}
      {...props}
      className={classes.card}
      data-bare={bare || undefined}
    >
      <svg viewBox="104 86 304 346" aria-hidden="true" className={classes.pick}>
        <path d="M256 92c-88 0-146 38-146 98 0 84 86 196 146 236 60-40 146-152 146-236 0-60-58-98-146-98z" />
      </svg>
      {children}
    </Paper>
  );
}
