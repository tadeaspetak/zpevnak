import { cleanup, screen } from '@testing-library/react';
import { renderApp } from '#tests/client/render.tsx';
import { afterEach, describe, expect, it } from 'vitest';
import type { SongRecord } from '../../data/store.ts';
import { SongRow } from '../SongRow.tsx';

const song = (id: number, source: string) =>
  ({
    id,
    title: `Píseň ${id}`,
    artist: null,
    status: 'verified',
    source,
    updatedAt: '2026-12-18T10:00:00.000Z',
  }) as SongRecord;

function row(s: SongRecord, locale: 'cs' | 'en', shift?: number) {
  localStorage.setItem('zpevnak.locale', locale);
  renderApp(<SongRow song={s} to="/song/1" shift={shift} />);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('SongRow: the key in a pick (D172)', () => {
  // B flat, written the Czech way.
  const czech = song(
    1,
    '{title: Píseň 1}\n{key: B}\n{+notes.system: german}\n[B]la [F]la',
  );

  it('names the key the way the reader names chords', () => {
    row(czech, 'cs');
    expect(screen.getByRole('img', { name: 'Tónina B' })).toBeTruthy();
    cleanup();
    row(czech, 'en');
    expect(screen.getByRole('img', { name: 'Key: Bb' }).textContent).toBe('Bb');
  });

  it('shows the key a playlist plays it in', () => {
    row(czech, 'cs', 2);
    expect(screen.getByRole('img', { name: 'Tónina C' })).toBeTruthy();
  });

  it('shows no pick for a song that names no key', () => {
    row(song(2, '{title: Píseň 2}\n[C]la'), 'cs');
    expect(screen.queryByRole('img')).toBeNull();
  });
});
