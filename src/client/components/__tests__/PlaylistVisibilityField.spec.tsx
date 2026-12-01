import { fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import type { PlaylistVisibility } from '#shared/playlistVisibility.ts';
import { PlaylistVisibilityField } from '../PlaylistVisibilityField.tsx';

let chosen: PlaylistVisibility;

/** The field as a form holds it: a new playlist's, starting private. */
function Form() {
  const [value, setValue] = useState<PlaylistVisibility>('private');
  chosen = value;
  return <PlaylistVisibilityField value={value} onChange={setValue} />;
}

const listed = () => screen.queryByRole('checkbox', { name: /Ukázat mezi veřejnými/ });

describe('PlaylistVisibilityField: private, unlisted or public, from the start (D156)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
  });

  it('offers all three: Veřejný is unlisted, listed once ticked, and back again', () => {
    renderApp(<Form />);
    expect(chosen).toBe('private');
    expect(listed()).toBeNull();

    fireEvent.click(screen.getByText('Veřejný', { exact: true }));
    expect(chosen).toBe('unlisted');
    fireEvent.click(listed() as HTMLElement);
    expect(chosen).toBe('public');
    fireEvent.click(listed() as HTMLElement);
    expect(chosen).toBe('unlisted');

    fireEvent.click(screen.getByText('Soukromý', { exact: true }));
    expect(chosen).toBe('private');
    expect(listed()).toBeNull();
  });
});
