import test from 'node:test';
import assert from 'node:assert/strict';
import { metadata, metadataTags, renderMetadata, siteOrigin } from '../src/lib/metadata.js';

test('brand and Scrobservations use absolute image URLs and distinct titles', () => {
  const home = metadata('/');
  const report = metadata('/scrobservations/');
  assert.notEqual(home.title, report.title);
  assert.match(report.description, /Now packed with more protein!/);
  assert.equal(report.canonical, 'https://ui.scrob.jakegoldsborough.com/scrobservations/');
  assert.ok(metadataTags(report).some(([, key, value]) => key === 'twitter:card' && value === 'summary_large_image'));
  assert.equal(metadata('/scrobservations/', 'https://music.example').image, 'https://music.example/social/scrobservations.png');
});
test('shared tokens and usernames never enter metadata or canonical links', () => {
  for (const path of ['/scrobservations/' + 'a'.repeat(64), '/users/private-listener', '/private-listener']) {
    const data = metadata(path);
    assert.equal(data.canonical, null);
    assert.equal(data.robots, 'noindex, nofollow, noarchive');
    const html = renderMetadata(path);
    assert.ok(!html.includes('private-listener'));
    assert.ok(!html.includes('a'.repeat(64)));
    assert.ok(!html.includes('og:url'));
    assert.ok(!html.includes('rel="canonical"'));
  }
});
test('site origin rejects credentials, paths, and non-HTTP schemes', () => {
  for (const origin of ['javascript:alert(1)', 'https://user:secret@example.com', 'https://example.com/path', 'https://example.com?secret=1']) {
    assert.throws(() => siteOrigin(origin));
  }
});
