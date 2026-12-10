/** Open the instant search from anywhere. */
export const SEARCH_EVENT = 'ead:search';
export function openSearch(q?: string) {
  window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: { q } }));
}
