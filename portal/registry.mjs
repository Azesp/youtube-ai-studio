export const scopes = Object.freeze(['https://www.googleapis.com/auth/youtube.readonly','https://www.googleapis.com/auth/yt-analytics.readonly']);
export function addChannel(channels, name, id) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) throw new Error('Invalid channel name');
  if (typeof id !== 'string' || !id || channels.some(c => c.id === id)) throw new Error('Invalid or duplicate identifier');
  return [...channels, {id, name: name.trim(), state: 'not-connected'}];
}
export function assertReadOnly(requested) {
  if (!Array.isArray(requested) || requested.length !== scopes.length || new Set(requested).size !== scopes.length || requested.some(s => !scopes.includes(s))) throw new Error('Unexpected OAuth scopes');
}
