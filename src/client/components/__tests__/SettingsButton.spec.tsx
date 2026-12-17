import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderApp } from '#tests/client/render.tsx';
import { describe, expect, it } from 'vitest';
import { SettingsButton } from '../SettingsButton.tsx';

describe('SettingsButton', () => {
  it('offers getting what’s new from the settings, on any page', async () => {
    localStorage.setItem('zpevnak.locale', 'en');
    renderApp(<SettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const refresh = await screen.findByRole('button', { name: 'Get what’s new' });
    expect((refresh as HTMLButtonElement).disabled).toBe(false);
  });

  it('names itself in a tooltip, to the keyboard too, and not over its open settings', async () => {
    localStorage.setItem('zpevnak.locale', 'en');
    renderApp(<SettingsButton />);
    const button = screen.getByRole('button', { name: 'Settings' });
    fireEvent.focus(button);
    expect((await screen.findByRole('tooltip')).textContent).toBe('Settings');
    fireEvent.click(button);
    await screen.findByRole('button', { name: 'Get what’s new' });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });
});
