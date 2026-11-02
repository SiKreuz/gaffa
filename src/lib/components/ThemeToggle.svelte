<script lang="ts">
  import { Monitor, Moon, Sun } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  type Mode = "system" | "light" | "dark";

  let { compact = false, tone = "surface" }: { compact?: boolean; tone?: "surface" | "side" } =
    $props();

  const modes = [
    { mode: "system", Icon: Monitor },
    { mode: "light", Icon: Sun },
    { mode: "dark", Icon: Moon },
  ] as const;

  let current = $state<Mode>("system");

  $effect(() => {
    const root = document.documentElement;
    function read() {
      const stored = root.dataset.theme;
      current = stored === "light" || stored === "dark" ? stored : "system";
    }
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  });

  function pick(mode: Mode) {
    current = mode;
    const root = document.documentElement;
    try {
      if (mode === "system") {
        delete root.dataset.theme;
        localStorage.removeItem("theme");
      } else {
        root.dataset.theme = mode;
        localStorage.setItem("theme", mode);
      }
    } catch {}
  }

  const content = useIntlayer("ThemeToggle");
</script>

<div
  role="group"
  aria-label={$content.label}
  class={[
    "grid grid-cols-3 gap-0.5 rounded-lg p-0.5",
    tone === "side" ? "bg-side-track" : "bg-surface-2",
  ]}
>
  {#each modes as { mode, Icon } (mode)}
    <button
      type="button"
      aria-pressed={current === mode}
      title={compact ? $content[mode] : undefined}
      onclick={() => pick(mode)}
      class={[
        "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors",
        tone === "side"
          ? current === mode
            ? "bg-side-active text-side-text"
            : "text-side-muted hover:text-side-text"
          : current === mode
            ? "bg-surface text-text shadow-sm"
            : "text-muted hover:text-text",
      ]}
    >
      <Icon class="size-4" aria-hidden="true" />
      <span class={compact ? "sr-only" : ""}>{$content[mode]}</span>
    </button>
  {/each}
</div>
