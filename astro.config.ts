import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { NOINDEX_PATHS } from './src/lib/community';
import { guideBySlug } from './src/lib/guides';
import { LAST_UPDATED } from './src/lib/seo';
import { isHeldBack } from './src/lib/waves';
import { DEFAULT_LANG, LANGUAGES, languageOf, splitLocale } from './src/lib/i18n/languages';

export default defineConfig({
  site: 'https://iduckcalculator.com',
  output: 'static',
  integrations: [
    preact(),
    // Pages that are noindex (forms, settings, helper, and every language that is not indexed yet) stay out of the sitemap too.
    // Every URL carries a lastmod: a guide's own updated date, or the site's "Last updated" date for everything else.
    sitemap({
      // Adds the alternate-language links to each URL that exists in more than one language.
      i18n: { defaultLocale: DEFAULT_LANG, locales: Object.fromEntries(LANGUAGES.filter((l) => l.indexed).map((l) => [l.code, l.hreflang])) },
      filter: (page) => !NOINDEX_PATHS.some((path) => page.endsWith(path)) && languageOf(splitLocale(new URL(page).pathname).lang).indexed && !isHeldBack(splitLocale(new URL(page).pathname).key),
      serialize(item) {
        const guide = /\/guides\/([^/]+)\/$/.exec(item.url);
        item.lastmod = (guide && guideBySlug(guide[1]!)?.updated) || LAST_UPDATED;
        return item;
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
