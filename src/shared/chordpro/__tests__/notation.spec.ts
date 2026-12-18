import { describe, expect, it } from 'vitest';
import { setNotation } from '../notation.ts';
import { parseSong } from '../parse.ts';

const text = (...lines: string[]) => lines.join('\n');

describe('setNotation', () => {
  it('puts the line at the end of the header, and the song reads that way', () => {
    const source = setNotation(
      text('{title: Lala}', '{key: Cm}', '{tag: Trampské}', '', '[B7]la'),
      'german',
    );
    expect(source).toBe(
      text(
        '{title: Lala}',
        '{key: Cm}',
        '{tag: Trampské}',
        '{+notes.system: german}',
        '',
        '[B7]la',
      ),
    );
    expect(parseSong(source).noteSystem).toBe('german');
  });

  it('changes the line there is, and drops a second one', () => {
    expect(
      setNotation(
        text(
          '{title: Lala}',
          '{+notes.system: german}',
          '{+notes.system: common}',
          '[B]la',
        ),
        'common',
      ),
    ).toBe(text('{title: Lala}', '{+notes.system: common}', '[B]la'));
  });

  it('keeps Windows line ends', () => {
    expect(setNotation('{title: Lala}\r\n[B]la', 'german')).toBe(
      '{title: Lala}\r\n{+notes.system: german}\r\n[B]la',
    );
  });
});
