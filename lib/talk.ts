/** Open the "Talk to us" drawer from anywhere, optionally preselecting a topic. */
export const TALK_EVENT = 'ead:talk';
export function openTalk(topic?: string) {
  window.dispatchEvent(new CustomEvent(TALK_EVENT, { detail: { topic } }));
}
