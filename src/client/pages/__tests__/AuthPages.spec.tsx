import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { url } from '#shared/urls.ts';
import { LogInPage, SignUpPage } from '../AuthPages.tsx';

describe('SignUpPage', () => {
  it('keeps what is typed, keystroke after keystroke (it crashed on the second)', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<SignUpPage />, { path: '/signup' });
    const name = screen.getByRole<HTMLInputElement>('textbox', { name: /Jméno/ });
    fireEvent.change(name, { target: { value: 'B' } });
    fireEvent.change(name, { target: { value: 'Bá' } });
    const email = screen.getByRole<HTMLInputElement>('textbox', { name: /E-mail/ });
    fireEvent.change(email, { target: { value: 'b@example.com' } });
    expect(name.value).toBe('Bá');
    expect(email.value).toBe('b@example.com');
  });
});

describe('LogInPage and SignUpPage: why an account', () => {
  it('says why, when a guest’s "Nahlásit chybu" led here', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<LogInPage />, { path: url.logIn(url.reporting('/song/7-pisen')) });
    expect(screen.getByText('Chybu nahlásíš po přihlášení.')).toBeTruthy();
  });

  it('says nothing of reporting when coming from anywhere else', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<LogInPage />, { path: url.logIn('/song/7-pisen') });
    expect(screen.queryByText('Chybu nahlásíš po přihlášení.')).toBeNull();
  });

  it('tells someone signing up what an account is for, and where to read more', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    renderApp(<SignUpPage />, { path: '/signup' });
    expect(screen.getByText(/Účet potřebuješ/)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Více o Zpěvňáku' }).getAttribute('href'),
    ).toBe('/about');
  });
});
