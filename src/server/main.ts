import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import express from 'express';
import { createApp } from './app.ts';
import { db } from './db/knex.ts';
import { env, isProduction } from './env.ts';
import { pages } from './pages.ts';

const root = new URL('../..', import.meta.url).pathname;
const app = createApp(db);

if (isProduction) {
  if (!env.RESEND_API_KEY) {
    throw new Error(
      'RESEND_API_KEY is required in production: nobody could verify an email',
    );
  }
  const dist = join(root, 'dist');
  if (!existsSync(join(dist, 'index.html'))) {
    throw new Error(`No client build in ${dist}: run "yarn build" first`);
  }
  // Hashed assets never change; the app shell and service worker must always be revalidated,
  // or a device keeps an old version forever.
  app.use(
    '/assets',
    express.static(join(dist, 'assets'), { immutable: true, maxAge: '1y', index: false }),
  );
  app.use(
    express.static(dist, {
      index: false,
      setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
    }),
  );
  const shell = readFileSync(join(dist, 'index.html'), 'utf8');
  app.use(pages(db, async () => shell));
} else {
  const { createServer } = await import('vite');
  // Its own HMR port, so it runs beside other projects' Vite servers; none under e2e tests.
  const vite = await createServer({
    server: {
      middlewareMode: true,
      hmr: process.env.VITE_HMR === 'off' ? false : { port: 24690 },
    },
    // The pages are ours (pages.ts), the same as in production; Vite serves the modules.
    appType: 'custom',
  });
  app.use(vite.middlewares);
  app.use(
    pages(db, async (url) =>
      vite.transformIndexHtml(url, await readFile(join(root, 'index.html'), 'utf8')),
    ),
  );
}

if (isProduction) {
  // In this process, not one of its own before it: a second Node start cost a cold start
  // ~1.6 s (D164). The revision still serves nothing before its migrations are done, and
  // knex's lock makes two instances starting at once take turns.
  const [batch, files] = await db.migrate.latest();
  console.log(
    files.length ? `Migrated, batch ${batch}: ${files.join(', ')}` : 'Already up to date',
  );
}

app.listen(env.PORT, () => {
  console.log(`Zpěvňák listening on ${env.APP_URL} (port ${env.PORT})`);
});
