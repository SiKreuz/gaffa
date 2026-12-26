// For the type-aware lint only: svelte-check deletes this declaration from node_modules/svelte and checks with tsconfig.svelte.json.
declare module "*.svelte" {
  import type { Component } from "svelte";

  const component: Component;
  export default component;
}
