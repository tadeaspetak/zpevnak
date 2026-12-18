import { describe, expect, it } from 'vitest';
import { headerLineIn, setHeaderLine } from '../headerLine.ts';
import { parseSong } from '../parse.ts';

const text = (...lines: string[]) => lines.join('\n');

describe('setHeaderLine (D187)', () => {
  it('changes the line there is, in any spelling, and drops a second one', () => {
    expect(
      setHeaderLine(
        text('{t: Lala}', '{key: C}', '{title: Lolo}', 'la'),
        'title',
        'Kočky',
      ),
    ).toBe(text('{title: Kočky}', '{key: C}', 'la'));
  });

  it('puts a new title first, and a new key after the title and the artist', () => {
    expect(setHeaderLine(text('{artist: Nerez}', '', '[C]la'), 'title', 'Kočky')).toBe(
      text('{title: Kočky}', '{artist: Nerez}', '', '[C]la'),
    );
    const keyed = setHeaderLine(
      text('{title: Kočky}', '{artist: Nerez}', '{tag: Folk}', '', '[Am]la'),
      'key',
      'Am',
    );
    expect(keyed).toBe(
      text('{title: Kočky}', '{artist: Nerez}', '{key: Am}', '{tag: Folk}', '', '[Am]la'),
    );
    expect(parseSong(keyed).meta.key).toBe('Am');
  });

  it('writes an empty song just its line, and keeps an emptied one to fill in', () => {
    expect(setHeaderLine('', 'title', 'Kočky')).toBe('{title: Kočky}');
    expect(setHeaderLine('{key: C}\n[C]la', 'key', '')).toBe('{key: }\n[C]la');
  });

  it('reads what the text states', () => {
    expect(headerLineIn(text('{t: Kočky }', '{k: Am}'), 'title')).toBe('Kočky');
    expect(headerLineIn(text('{t: Kočky }', '{k: Am}'), 'key')).toBe('Am');
    expect(headerLineIn('[C]la', 'key')).toBe('');
  });
});
