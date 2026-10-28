<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";

  import { isActive } from "#lib/navigation.js";

  const links = [
    { href: resolve("/venues"), label: "Venues", match: ["/venues"] },
    { href: resolve("/contacts"), label: "Kontakte", match: ["/contacts"] },
  ];
</script>

<nav aria-label="Adressbuch" class="grid grid-cols-2 gap-0.5 rounded-lg bg-surface-2 p-0.5">
  {#each links as link (link.href)}
    {@const active = isActive(page.url.pathname, link.match)}
    <a
      href={link.href}
      aria-current={active ? "page" : undefined}
      class={[
        "flex h-9 items-center justify-center rounded-md text-sm font-medium transition-colors",
        active ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text",
      ]}>{link.label}</a
    >
  {/each}
</nav>
