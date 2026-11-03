<script lang="ts">
  import SegmentedControl from "@gigorga/ui/SegmentedControl.svelte";
  import SegmentedItem from "@gigorga/ui/SegmentedItem.svelte";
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

<SegmentedControl label={$content.label} {tone}>
  {#each modes as { mode, Icon } (mode)}
    <SegmentedItem
      active={current === mode}
      title={compact ? $content[mode] : undefined}
      onclick={() => pick(mode)}
    >
      <Icon />
      <span class={compact ? "sr-only" : ""}>{$content[mode]}</span>
    </SegmentedItem>
  {/each}
</SegmentedControl>
