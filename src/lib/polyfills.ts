function lacksJsApis(): boolean {
  return !("groupBy" in Map && "withResolvers" in Promise);
}

export async function loadJsPolyfills(): Promise<void> {
  if (lacksJsApis()) {
    await import("./jsApis.polyfill");
  }
}

export async function loadPopoverPolyfill(): Promise<void> {
  if ("popover" in HTMLElement.prototype) {
    return;
  }
  const { apply } = await import("@oddbird/popover-polyfill/fn");
  // Tailwind's base layer sits below its utilities, so the polyfill's defaults never override them.
  apply({ layerName: "base" });
}
