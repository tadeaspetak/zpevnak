import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('zpevnak.locale', 'en'));
});

async function searchFor(page: Page, query: string) {
  await page.getByRole('searchbox', { name: 'Search', exact: true }).fill(query);
  // On the overview the query goes into the address as a low-priority update; until it lands,
  // the full song list (same titles, no search to return to) is still on screen. Wait for it.
  if (new URL(page.url()).pathname === '/') {
    await expect(page).toHaveURL(new RegExp(`[?&]q=${encodeURIComponent(query)}`));
    // The address can land a render before the results do: wait for the list to give way.
    await expect(page.getByRole('heading', { name: 'All songs' })).toHaveCount(0);
  }
}

test('a player finds a song, plays it, and gets back to the results', async ({
  page,
}) => {
  await page.goto('/');
  // Diacritics don't matter: "andelska" finds "Andělská".
  await searchFor(page, 'andelska');
  await page.getByRole('link', { name: /Andělská/ }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Andělská' })).toBeVisible();
  await expect(page.getByText('Aadd9').first()).toBeVisible();

  await page.getByRole('link', { name: 'Back to search results' }).click();
  await expect(page).toHaveURL(/\?q=andelska/);
  await expect(page.getByRole('link', { name: /Andělská/ })).toBeVisible();
});

// The e2e seed's playlist "Vršek 2026" holds the seed songs in order: Andělská, Lajla tov,
// Zkušební písnička (src/server/db/seed.ts).
test('a player goes through a playlist, takes a detour, and comes back', async ({
  page,
}) => {
  const heading = page.getByRole('heading', { level: 1 });
  await page.goto('/playlists');
  await page.getByRole('link', { name: /Vršek 2026/ }).click();
  await page.getByRole('link', { name: 'Play', exact: true }).click();
  await expect(heading).toHaveText('Andělská');

  await page.getByRole('button', { name: 'Next song' }).click();
  await expect(page).toHaveURL(/\/playlist\/\d+-vrsek-2026\/2$/);
  await expect(heading).toHaveText('Lajla tov (Dobrou noc)');

  // A request from the crowd: search over the song, play another, then return.
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await searchFor(page, 'zkusebni');
  await page.getByRole('link', { name: /Zkušební písnička/ }).click();
  await expect(heading).toHaveText('Zkušební písnička');

  // The song's arrow goes up to the overview (D60); the way back into the playlist is the pill.
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Back home' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Back to Vršek 2026' }).click();
  await expect(page).toHaveURL(/\/playlist\/\d+-vrsek-2026\/2$/);
  await expect(heading).toHaveText('Lajla tov (Dobrou noc)');

  // Up to the playlist: it carries on where the player is, and says so (D92).
  await page.getByRole('link', { name: 'Back to Vršek 2026' }).click();
  await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute(
    'href',
    /\/playlist\/\d+-vrsek-2026\/2$/,
  );
});

test('songs stay searchable and playable offline', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Lajla tov/ }).first()).toBeVisible();

  await context.setOffline(true);
  await expect(page.getByText('Offline', { exact: true })).toBeVisible();
  await searchFor(page, 'lajla');
  await page
    .getByRole('link', { name: /Lajla tov/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: /Lajla tov/ })).toBeVisible();

  // And the search overlay, from the song.
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await searchFor(page, 'andelska');
  await page.getByRole('link', { name: /Andělská/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Andělská' })).toBeVisible();
});

test('an owner adds and removes songs from the keyboard', async ({ page }) => {
  await page.request.post('/trpc/auth.logIn', {
    data: { email: 'user@zpevnak.test', password: 'zpevnak-dev-password' },
  });
  // A playlist of its own, holding every song, so the shared seed playlist stays as it is.
  const sync = await page.request.get(
    `/trpc/songs.sync?input=${encodeURIComponent(JSON.stringify({ since: null }))}`,
  );
  const songIds = ((await sync.json()).result.data.songs as { id: number }[]).map(
    (s) => s.id,
  );
  const created = await page.request.post('/trpc/playlists.create', {
    data: { name: `Keyboard ${Date.now()}`, visibility: 'private', songIds },
  });
  const playlistId: number = (await created.json()).result.data.id;

  // A bare id opens the playlist, and the address gains its name.
  await page.goto(`/playlist/${playlistId}`);
  await expect(page).toHaveURL(new RegExp(`/playlist/${playlistId}-keyboard-\\d+$`));
  await expect(page.getByText('3 songs')).toBeVisible();
  await page.getByRole('button', { name: 'Edit playlist' }).click();
  await page.getByRole('button', { name: 'Add songs' }).click();

  const box = page.getByRole('combobox', { name: 'Add songs' });
  await box.fill('andelska');
  // Already in the playlist: Enter takes it out, a second Enter puts it back.
  await expect(page.getByRole('option', { name: /Andělská/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await box.press('Enter');
  await expect(page.getByRole('option', { name: /Andělská/ })).toHaveAttribute(
    'aria-selected',
    'false',
  );
  // The search text is selected: typing replaces it.
  expect(
    await box.evaluate(
      (el: HTMLInputElement) => (el.selectionEnd ?? 0) - (el.selectionStart ?? 0),
    ),
  ).toBe('andelska'.length);
  await box.press('Enter');
  await expect(page.getByRole('option', { name: /Andělská/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  // ↓ moves the highlight, and Enter toggles the highlighted song: the second result here,
  // which (like every seed song) is in the playlist, so it comes out.
  await box.pressSequentially('la');
  const second = page.getByRole('option').nth(1);
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await box.press('ArrowDown');
  await box.press('Enter');
  await expect(second).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('Escape');
  await expect(page.getByText('2 songs')).toBeVisible();
});

test('a bandmate opens an invite link, signs up there, and lands in the playlist', async ({
  page,
  browser,
}) => {
  // The owner makes a private playlist and copies its invite link.
  const owner = await browser.newContext({ baseURL: 'http://localhost:3101' });
  await owner.request.post('/trpc/auth.logIn', {
    data: { email: 'user@zpevnak.test', password: 'zpevnak-dev-password' },
  });
  const created = await owner.request.post('/trpc/playlists.create', {
    data: { name: `Koleda ${Date.now()}`, visibility: 'private', songIds: [] },
  });
  const playlist = (await created.json()).result.data as { id: number; name: string };
  const invite = await owner.request.post('/trpc/sharing.invite', {
    data: { kind: 'playlist', id: playlist.id, role: 'collaborator' },
  });
  const { token } = (await invite.json()).result.data as { token: string };
  await owner.close();

  // A bandmate without an account opens it.
  await page.goto(`/join/${token}`);
  await expect(
    page.getByText(`invites you to join the playlist “${playlist.name}”`),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.getByLabel('Name').fill('Bandmate');
  await page.getByLabel('Email').fill(`bandmate-${Date.now()}@example.com`);
  await page.getByRole('textbox', { name: 'Password' }).fill('a long enough passphrase');
  await page.getByRole('button', { name: 'Sign up' }).click();

  // Back on the invite, joined, and in the playlist as a collaborator.
  await expect(
    page.getByRole('heading', { level: 1, name: playlist.name }),
  ).toBeVisible();
  // In it, as someone else's playlist: its details name the owner (D112).
  await expect(page.getByText(/Uršula Uživatelová/)).toBeVisible();
  await expect(
    page.getByText('Confirm your email, then you can edit the playlist.'),
  ).toBeVisible();
});
