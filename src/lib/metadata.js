export const defaultOrigin = 'https://ui.scrob.jakegoldsborough.com';
export function siteOrigin(value = defaultOrigin) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('VITE_SITE_URL must be an HTTP(S) origin');
  return url.origin;
}
export function metadata(path, origin = defaultOrigin) {
  origin = siteOrigin(origin);
  const observations = /^\/scrobservations(?:\/|$)/.test(path);
  const landing = /^\/scrobservations\/?$/.test(path);
  const shared = observations && !landing;
  const canonical = path === '/' ? origin + '/' : landing ? origin + '/scrobservations/' : null;
  return {
    title: observations ? 'Scrobservations · Scrob' : 'Scrob — Your personal scrobble tracker',
    description: observations ? 'Now packed with more protein! Look back at your year in music with Scrobservations.' : 'Keep your listening history in your own hands. Track your music and discover your listening habits with Scrob.',
    image: origin + (observations ? '/social/scrobservations.png' : '/social/scrob.png'),
    imageAlt: observations ? 'Scrobservations. Now packed with more protein!' : 'Scrob. Your music, looking back.',
    canonical,
    robots: shared || !canonical ? 'noindex, nofollow, noarchive' : 'index, follow',
  };
}
export function metadataTags(data) {
  return [
    ['name', 'description', data.description], ['name', 'robots', data.robots],
    ['property', 'og:site_name', 'Scrob'], ['property', 'og:type', 'website'],
    ['property', 'og:locale', 'en_US'], ['property', 'og:title', data.title],
    ['property', 'og:description', data.description], ['property', 'og:image', data.image],
    ['property', 'og:image:type', 'image/png'], ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'], ['property', 'og:image:alt', data.imageAlt],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', data.title],
    ['name', 'twitter:description', data.description], ['name', 'twitter:image', data.image],
    ['name', 'twitter:image:alt', data.imageAlt],
    ...(data.canonical ? [['property', 'og:url', data.canonical]] : []),
  ];
}
const escape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function renderMetadata(path, origin) {
  const data = metadata(path, origin);
  return `<!-- scrob-metadata:start -->\n<title>${escape(data.title)}</title>\n` +
    metadataTags(data).map(([attr, key, value]) => `<meta data-scrob-meta ${attr}="${key}" content="${escape(value)}" />`).join('\n') +
    (data.canonical ? `\n<link data-scrob-meta rel="canonical" href="${escape(data.canonical)}" />` : '') +
    '\n<!-- scrob-metadata:end -->';
}
export function updateMetadata(path, origin) {
  const data = metadata(path, origin);
  document.title = data.title;
  document.querySelectorAll('[data-scrob-meta]').forEach(node => node.remove());
  for (const [attr, key, value] of metadataTags(data)) {
    const node = document.createElement('meta');
    node.dataset.scrobMeta = ''; node.setAttribute(attr, key); node.content = value;
    document.head.append(node);
  }
  if (data.canonical) {
    const node = document.createElement('link'); node.dataset.scrobMeta = '';
    node.rel = 'canonical'; node.href = data.canonical; document.head.append(node);
  }
}
