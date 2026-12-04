<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";
  import { buildSong } from "#lib/testing/songFixtures.js";

  import SongTable from "./SongTable.svelte";

  const [openerTitle, encoreTitle, plainTitle] = faker.helpers.uniqueArray(
    () => faker.music.songName(),
    3,
  );
  const opener = buildSong({ title: openerTitle, durationSec: 225, notes: "Opener, Klick an" });
  const encore = buildSong({ title: encoreTitle, durationSec: 189, notes: "Zugabe" });
  const plain = buildSong({ title: plainTitle, durationSec: 235, notes: "" });
  const songs = [encore, opener, plain];

  const de = getIntlayer("SongTable", "de");
  const en = getIntlayer("SongTable", "en");
  const sectionForm = getIntlayer("SectionForm", "de");
  const confirm = getIntlayer("ConfirmButton", "de");
  const editOpener = de.editSong({ title: opener.title });

  const { Story } = defineMeta({
    title: "Song/SongTable",
    component: SongTable,
    args: { songs, form: null },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("cell", { name: "Opener, Klick an" })).toBeVisible();
    await expect(canvas.getByRole("cell", { name: "3:45" })).toBeVisible();
    await expect(
      canvas.getByText(
        `${de.songCount({ count: 3 })} · ${de.totalDuration({ duration: "10:49" })}`,
      ),
    ).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: de.title })).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: de.duration })).toBeVisible();
    await expect(canvas.getByRole("button", { name: editOpener })).toBeInTheDocument();
    await expect(canvas.queryByLabelText(de.durationInput)).toBeNull();
  }}
/>

<Story
  name="Searching"
  play={async ({ canvas, userEvent }) => {
    const search = canvas.getByRole("searchbox", { name: de.search });
    await userEvent.type(search, "zugabe");
    await expect(canvas.getByText(encore.title)).toBeVisible();
    await expect(canvas.queryByText(opener.title)).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, "xyz");
    await expect(canvas.getByText(de.noMatches({ query: "xyz" }))).toBeVisible();
  }}
/>

<Story
  name="Editing"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editOpener }));
    const title = canvas.getByLabelText(de.title);
    await expect(title).toHaveFocus();
    await expect(title).toHaveValue(opener.title);
    await expect(canvas.getByLabelText(de.durationInput)).toHaveValue("3:45");
    await expect(canvas.getByLabelText(de.durationInput)).toHaveAttribute("inputmode", "decimal");
    await expect(canvas.getByLabelText(de.note)).toHaveValue("Opener, Klick an");
    const form = canvas.getByRole("button", { name: sectionForm.save }).closest("form");
    await expect(form).toHaveAttribute("action", "?/update");
    await expect(form?.querySelector("input[name=id]")).toHaveValue(opener.id);
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = canvas.getByRole("dialog", {
      name: de.confirmDelete({ title: opener.title }),
    });
    await expect(within(dialog).getByRole("button", { name: de.delete })).toHaveAttribute(
      "formaction",
      "?/delete",
    );
    await userEvent.click(within(dialog).getByRole("button", { name: confirm.cancel }));
  }}
/>

<Story
  name="SwitchingRows"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editOpener }));
    await userEvent.click(
      canvas.getByRole("button", { name: de.editSong({ title: plain.title }) }),
    );
    await expect(canvas.getAllByLabelText(de.title)).toHaveLength(1);
    await expect(canvas.getByLabelText(de.title)).toHaveValue(plain.title);
  }}
/>

<Story
  name="ClosingEditor"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editOpener }));
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(canvas.queryByLabelText(de.title)).toBeNull();
    await expect(canvas.getByRole("button", { name: editOpener })).toHaveFocus();
  }}
/>

<Story
  name="Saving"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editOpener }));
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.save }));
    await expect(canvas.queryByLabelText(de.title)).toBeNull();
    await expect(canvas.getByRole("button", { name: editOpener })).toHaveFocus();
  }}
/>

<Story
  name="Adding"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addSong }));
    const title = canvas.getByLabelText(de.title);
    await expect(title).toHaveFocus();
    await expect(title).toHaveValue("");
    const create = canvas.getByRole("button", { name: de.createSong });
    await expect(create.closest("form")).toHaveAttribute("action", "?/create");
    await expect(canvas.queryByRole("button", { name: de.delete })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(canvas.queryByLabelText(de.title)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.addSong })).toHaveFocus();
  }}
/>

<Story
  name="Invalid"
  args={{ form: { section: opener.id, errors: { duration: "Dauer als m:ss angeben" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.durationInput)).toHaveAccessibleDescription(
      "Dauer als m:ss angeben",
    );
    await expect(canvas.getByLabelText(de.title)).toHaveValue(opener.title);
  }}
/>

<Story
  name="InvalidNew"
  args={{ form: { section: "new", errors: { title: "Titel fehlt" } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.title)).toHaveAccessibleDescription("Titel fehlt");
    await expect(canvas.getByRole("button", { name: de.createSong })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ songs: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noSongs)).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(opener.title)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: editOpener })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.addSong })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: en.duration })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addSong })).toBeVisible();
  }}
/>
