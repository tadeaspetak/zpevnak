import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { AboutPage } from '../AboutPage.tsx';

describe('AboutPage', () => {
  afterEach(() => localStorage.clear());

  it('opens with a heading, like every part after it', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<AboutPage />, { path: '/about' });
    expect(screen.getAllByRole('heading', { level: 2 })[0]?.textContent).toBe(
      'Co je Zpěvňák',
    );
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
