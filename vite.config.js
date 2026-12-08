import { defineConfig, loadEnv } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { renderMetadata, siteOrigin } from './src/lib/metadata.js';

export default defineConfig(({ mode }) => {
  const origin = siteOrigin(loadEnv(mode, process.cwd(), '').VITE_SITE_URL);
  return {
    plugins: [svelte(), {
      name: 'scrob-metadata',
      enforce: 'post',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          return html.replace('<!-- scrob-metadata -->', renderMetadata(context.originalUrl || '/', origin));
        },
      },
      generateBundle(_, bundle) {
        const index = bundle['index.html'];
        if (!index) throw new Error('Missing built index.html');
        for (const [fileName, path] of [
          ['scrobservations/index.html', '/scrobservations/'],
          ['scrobservations/shared.html', '/scrobservations/shared'],
          ['profile.html', '/users/profile'],
        ]) {
          this.emitFile({ type: 'asset', fileName, source: String(index.source).replace(
            /<!-- scrob-metadata:start -->[\s\S]*?<!-- scrob-metadata:end -->/,
            renderMetadata(path, origin),
          ) });
        }
      },
    }],
  };
});
