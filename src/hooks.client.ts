import { loadJsPolyfills, loadPopoverPolyfill } from "#lib/polyfills.js";

export async function init(): Promise<void> {
  await Promise.all([loadJsPolyfills(), loadPopoverPolyfill()]);
}
