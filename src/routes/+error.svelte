<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Button from "@gigorga/ui/Button.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import EmptyState from "#lib/components/EmptyState.svelte";

  const content = useIntlayer("ErrorPage");
</script>

<EmptyState
  title={page.status === 404 ? $content.notFound : $content.failed}
  description={page.error?.message}
>
  <Button href={resolve("/")}>{$content.back}</Button>
</EmptyState>
