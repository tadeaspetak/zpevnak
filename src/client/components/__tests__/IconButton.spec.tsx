import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { IconButton } from '../IconButton.tsx';

/** A screen this wide or narrower: what `min-width` queries answer. */
function screenWidth(px: number) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const min = /min-width:\s*([\d.]+)(em|px)/.exec(query);
    const minPx = min ? Number(min[1]) * (min[2] === 'em' ? 16 : 1) : Infinity;
    return {
      matches: px >= minPx,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    };
  });
}

describe('IconButton: a header’s icons carry their names from 768 px up (D168)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the name beside the icon on a laptop', () => {
    screenWidth(1280);
    renderApp(
      <IconButton to="/playlists" label="Playlisty" labelled>
        <span aria-hidden>♪</span>
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'Playlisty' });
    expect(link.textContent).toContain('Playlisty');
  });

  it('keeps a shorter name visible and the full one for a screen reader', () => {
    screenWidth(1280);
    renderApp(
      <IconButton label="Ke kontrole: 3 čekají" labelled="Ke kontrole">
        <span aria-hidden>✓</span>
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Ke kontrole: 3 čekají' });
    expect(button.textContent).toContain('Ke kontrole');
  });

  it('is a bare icon on a phone, its name for a screen reader only', () => {
    screenWidth(390);
    renderApp(
      <IconButton to="/playlists" label="Playlisty" labelled>
        <span aria-hidden>♪</span>
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'Playlisty' });
    expect(link.textContent).not.toContain('Playlisty');
  });

  it('stays a bare icon where it isn’t a header’s way somewhere', () => {
    screenWidth(1280);
    renderApp(
      <IconButton label="Smazat">
        <span aria-hidden>×</span>
      </IconButton>,
    );
    expect(screen.getByRole('button', { name: 'Smazat' }).textContent).not.toContain(
      'Smazat',
    );
  });
});
