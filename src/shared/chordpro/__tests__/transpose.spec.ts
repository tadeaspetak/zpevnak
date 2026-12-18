import { describe, expect, it } from 'vitest';
import { parseSong } from '../parse.ts';
import { songPitch, soundingKey, transposeSong, transposeSource } from '../transpose.ts';

const text = (...lines: string[]) => lines.join('\n');

describe('transposeSource', () => {
  it('moves a chord in brackets too, in the text and on the sheet', () => {
    const source = '{key: C}\nla [C]la [(G)]la';
    expect(transposeSource(source, -5)).toBe('{key: G}\nla [G]la [(D)]la');
    const song = transposeSong(parseSong(source), -5);
    const line = song.blocks[0]?.type === 'section' ? song.blocks[0].lines[0] : null;
    expect(line?.type === 'lyrics' && line.segments.map((s) => s.chord)).toEqual([
      null,
      'G',
      '(D)',
    ]);
  });

  it('moves every chord and the key, and nothing else', () => {
    const source = text(
      '{title: Píseň [A]}',
      '{key: A}',
      '{+notes.system: common}',
      '# [A] a remark',
      '',
      '[A]la la [D]la, [E7/G#]lo [N.C.]',
      '{comment: [A] stays}',
    );
    expect(transposeSource(source, 3)).toBe(
      text(
        '{title: Píseň [A]}',
        '{key: C}',
        '{+notes.system: common}',
        '# [A] a remark',
        '',
        '[C]la la [F]la, [G7/B]lo [N.C.]',
        '{comment: [A] stays}',
      ),
    );
  });

  it('keeps the song’s notation: B is B flat in a Czech song', () => {
    const source = text('{+notes.system: german}', '[F]la [B]la [C]la [H]lo');
    expect(transposeSource(source, -5)).toBe(
      text('{+notes.system: german}', '[C]la [F]la [G]la [F#]lo'),
    );
  });

  it('leaves tabs and grids as written', () => {
    const source = text('{sot}', 'e|--[A]--|', '{eot}', '[A]la');
    expect(transposeSource(source, 2)).toBe(
      text('{sot}', 'e|--[A]--|', '{eot}', '[H]la'),
    );
  });

  it('drops chord diagrams: they are fingerings for the old chords', () => {
    const source = text('{define: Aadd9 base-fret 1 frets x 0 2 4 2 x}', '[Aadd9]la');
    expect(transposeSource(source, 3)).toBe('[Cadd9]la');
  });

  it('keeps the formatting of the key line and the line endings', () => {
    expect(transposeSource('{key:Dm}\r\n[Dm]la', 2)).toBe('{key:Em}\r\n[Em]la');
  });

  it('changes nothing for a whole octave', () => {
    const source = text('{define: A base-fret 1 frets x 0 2 2 2 0}', '[A]la');
    expect(transposeSource(source, 12)).toBe(source);
  });

  it('writes what the transposed view shows', () => {
    const source = text(
      '{title: Píseň}',
      '{key: Hm}',
      '{start_of_chorus}',
      '[Hm]la [G]la [D/F#]la [A]lo',
      '{end_of_chorus}',
      '{chorus}',
      '[Em]na [F#7]na',
    );
    for (const semitones of [-5, 1, 3, 7]) {
      const shown = transposeSong(parseSong(source), semitones);
      const saved = parseSong(transposeSource(source, semitones));
      expect(saved.blocks).toEqual(shown.blocks);
      expect(saved.meta.key).toBe(shown.meta.key);
    }
  });
});

describe('songPitch', () => {
  it('is the key’s root, or else the first chord’s', () => {
    expect(songPitch(parseSong('{key: Dm}\n[A]la'))).toBe(2);
    expect(songPitch(parseSong('la\n[N.C.]la [F#m]lo'))).toBe(6);
    expect(songPitch(parseSong('{+notes.system: german}\n[B]la'))).toBe(10);
    expect(songPitch(parseSong('la la'))).toBeNull();
  });
});

describe('soundingKey (D162)', () => {
  const key = (...lines: string[]) => soundingKey(parseSong(lines.join('\n')));

  it('raises the key of the chords as played by the capo’s frets', () => {
    expect(key('{key: G}', '{capo: 5}')).toBe('C');
    expect(key('{key: Em}', '{capo: 3}')).toBe('Gm');
    expect(key('{key: E}', '{capo: 1}')).toBe('F');
  });

  it('keeps the song’s own notation: a German song’s B♭ is B', () => {
    expect(key('{key: G}', '{capo: 3}', '[H]la')).toBe('B');
    expect(key('{key: G}', '{capo: 3}', '{+notes.system: common}')).toBe('Bb');
  });

  it('has nothing to say without a key or a capo', () => {
    expect(key('{capo: 2}')).toBeNull();
    expect(key('{key: G}')).toBeNull();
  });
});
