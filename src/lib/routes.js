export function parseRoute(path) {
  const shared = path.match(/^\/scrobservations\/([a-f0-9]{64})\/?$/);
  if (shared) return { type: 'shared-report', token: shared[1] };
  if (/^\/scrobservations\/?$/.test(path)) return { type: 'home', view: 'report' };
  const profile = path.match(/^\/(?:users\/)?([^/]+)$/);
  if (profile) return { type: 'profile', username: profile[1] };
  return { type: 'home' };
}
