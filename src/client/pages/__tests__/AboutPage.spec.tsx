import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { AboutPage } from '../AboutPage.tsx';

describe('AboutPage', () => {
  afterEach(() => localStorage.clear());

  it('opens with what it is, before the first part', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<AboutPage />, { path: '/about' });
    const opening = screen.getByText(/^Zpěvňák je zpěvník pro společné hraní/);
    const firstPart = screen.getAllByRole('heading', { level: 2 })[0] as HTMLElement;
    expect(firstPart.textContent).toBe('Každá písnička jednou');
    expect(
      opening.compareDocumentPosition(firstPart) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('explains the badge and reporting in the words the app uses for them', () => {
    localStorage.setItem('zpevnak.locale', 'en');
    renderApp(<AboutPage />, { path: '/about' });
    expect(screen.getByText(/marked “Not approved”/)).toBeTruthy();
    expect(screen.getByText(/⋯ → “Report a mistake”/)).toBeTruthy();
  });

  it('says how to become an editor: write to the author', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<AboutPage />, { path: '/about' });
    expect(screen.getByRole('heading', { name: 'Chceš být editor?' })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'pošli mi sovu' }).getAttribute('href'),
    ).toMatch(/^mailto:/);
  });

  it('leaves the home screen out on a laptop, which can’t add it (D141)', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<AboutPage />, { path: '/about' });
    expect(screen.queryByText(/Přidej si ho na plochu/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Přidat na plochu' })).toBeNull();
  });
});
