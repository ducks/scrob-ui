// Verify actual build output as a non-JavaScript crawler sees it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
for (const [file, title, privatePage] of [
  ['index.html', 'Scrob — Your personal scrobble tracker', false],
  ['scrobservations/index.html', 'Scrobservations · Scrob', false],
  ['scrobservations/shared.html', 'Scrobservations · Scrob', true],
  ['profile.html', 'Scrob — Your personal scrobble tracker', true],
]) {
  const html = readFileSync(`dist/${file}`, 'utf8');
  assert.equal((html.match(/<title>/g) || []).length, 1);
  assert.ok(html.includes(`<title>${title}</title>`), file);
  assert.ok(html.includes('content="summary_large_image"'));
  assert.equal((html.match(/property="og:title"/g) || []).length, 1);
  assert.equal(html.includes('noindex, nofollow, noarchive'), privatePage);
  assert.equal(html.includes('rel="canonical"'), !privatePage);
  assert.ok(!html.includes('vite.svg'));
  const imageURL = html.match(/property="og:image" content="([^"]+)"/)[1];
  const png = readFileSync('dist' + new URL(imageURL).pathname);
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const script = html.match(/src="([^"]+\.js)"/)[1];
  assert.ok(readFileSync('dist' + script).length > 0);
}
console.log('Built crawler metadata, images, privacy, and app entry points verified.');
