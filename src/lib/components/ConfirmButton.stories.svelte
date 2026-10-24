<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn, spyOn } from "storybook/test";

  import ConfirmButton from "./ConfirmButton.svelte";

  const { Story } = defineMeta({ title: "Components/ConfirmButton" });
</script>

{#snippet template(args: { onsubmit: () => void })}
  <form
    onsubmit={(event) => {
      event.preventDefault();
      args.onsubmit();
    }}
  >
    <ConfirmButton message="Gig wirklich löschen?" label="Löschen" />
  </form>
{/snippet}

<Story
  name="Confirmed"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const confirm = spyOn(globalThis, "confirm").mockReturnValue(true);
    await userEvent.click(canvas.getByRole("button", { name: "Löschen" }));
    await expect(confirm).toHaveBeenCalledWith("Gig wirklich löschen?");
    await expect(args.onsubmit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Declined"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    spyOn(globalThis, "confirm").mockReturnValue(false);
    await userEvent.click(canvas.getByRole("button", { name: "Löschen" }));
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
/>
