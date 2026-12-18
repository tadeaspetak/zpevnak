import { useEffect, useMemo } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { InstallSteps } from './components/InstallApp.tsx';
import { SearchOverlay } from './components/SearchOverlay.tsx';
import { syncCatalog } from './data/catalog.ts';
import { openSearch } from './data/omnibox.ts';
import { useKeys } from './hooks/useKeys.ts';
import { useMe } from './hooks/useMe.ts';
import { useNewPageAtTop } from './hooks/useNewPageAtTop.ts';
import { AboutPage } from './pages/AboutPage.tsx';
import { AccountPage, NotesRedirect } from './pages/AccountPage.tsx';
import {
  ForgotPasswordPage,
  LogInPage,
  ResetPasswordPage,
  SignUpPage,
  VerifyEmailPage,
} from './pages/AuthPages.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { JoinPage } from './pages/JoinPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PlaylistPage } from './pages/PlaylistPage.tsx';
import { PlaylistsPage } from './pages/PlaylistsPage.tsx';
import { QueuePage } from './pages/QueuePage.tsx';
import { ReviewPage } from './pages/ReviewPage.tsx';
import { EditSongPage, NewSongPage } from './pages/SongEditPage.tsx';
import { PlaylistQrPage, SongQrPage } from './pages/QrPage.tsx';
import { PlaylistSongPage, SongPage } from './pages/SongPage.tsx';
import { TagPage } from './pages/TagPage.tsx';
import { routes, url } from '#shared/urls.ts';

/**
 * Brings the device's catalog up to date when the app starts (a reload does it) and when
 * someone signs in or out (each viewer sees different songs). Nothing on a timer or on
 * returning to the app: reloading is the way to fetch what others changed (D74).
 */
function useCatalogSync() {
  const { me, known } = useMe();
  const viewer = me?.id ?? null;
  useEffect(() => {
    if (known && navigator.onLine) {
      void syncCatalog(viewer);
    }
  }, [viewer, known]);
}

export function App() {
  useCatalogSync();
  useNewPageAtTop();
  const { pathname } = useLocation();
  // "/" searches from anywhere; on the overview, its own search box takes it instead.
  useKeys(
    useMemo(() => (pathname === url.home() ? {} : { '/': openSearch }), [pathname]),
  );
  return (
    <>
      <SearchOverlay />
      <InstallSteps />
      <Routes>
        <Route path={routes.home} element={<HomePage />} />
        <Route path={routes.editSong} element={<EditSongPage />} />
        <Route path={routes.song} element={<SongPage />} />
        <Route path={routes.songQr} element={<SongQrPage />} />
        <Route path={routes.newSong} element={<NewSongPage />} />
        <Route path={routes.tag} element={<TagPage />} />
        <Route path={routes.playlists} element={<PlaylistsPage />} />
        <Route path={routes.playlist} element={<PlaylistPage />} />
        <Route path={routes.playlistQr} element={<PlaylistQrPage />} />
        <Route path={routes.playlistSong} element={<PlaylistSongPage />} />
        <Route path={routes.join} element={<JoinPage />} />
        <Route path={routes.queue} element={<QueuePage />} />
        <Route path={routes.review} element={<ReviewPage />} />
        <Route path={routes.account} element={<AccountPage />} />
        {/* Notes became a tab of the account page too (D139), the filter kept. */}
        <Route path={routes.notes} element={<NotesRedirect />} />
        {/* Users became a tab of the account page (D113); old links still land there. */}
        <Route
          path={routes.adminUsers}
          element={<Navigate to={url.account('users')} replace />}
        />
        <Route path={routes.logIn} element={<LogInPage />} />
        <Route path={routes.signUp} element={<SignUpPage />} />
        <Route path={routes.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={routes.resetPassword} element={<ResetPasswordPage />} />
        <Route path={routes.verify} element={<VerifyEmailPage />} />
        <Route path={routes.about} element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
