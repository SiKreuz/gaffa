<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import type { AttachmentId } from "#lib/ids.js";
  import { buildAttachment, buildBandDocument } from "#lib/testing/attachmentFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import FilesSection from "./FilesSection.svelte";

  const contract = buildAttachment({
    name: "Vertrag_Kulturfabrik.pdf",
    kind: "contract",
    size: 290_816,
    uploadedBy: "Lena",
    createdAt: new Date("2026-10-12T10:00:00Z"),
  });
  const flyer = buildAttachment({
    name: "Flyer_A2.jpg",
    kind: "other",
    mimeType: "image/jpeg",
    size: 3_565_158,
    uploadedBy: "Max",
  });
  const files = [contract, flyer];
  const venueId = fakeId("venue");
  const venuePlan = buildAttachment({ name: "Bühnenplan.pdf", kind: "stagePlot" });
  const bandRider = buildBandDocument({
    name: "myband_Tech-Rider_2026.pdf",
    kind: "rider",
    updatedAt: new Date("2026-10-12T10:00:00Z"),
  });
  const gigId = fakeId("gig");
  const fileHref = (file: { id: AttachmentId }) => `/gigs/${gigId}/files/${file.id}`;

  const de = getIntlayer("FilesSection", "de");
  const en = getIntlayer("FilesSection", "en");
  const row = getIntlayer("FileRow", "de");

  const { Story } = defineMeta({
    title: "Attachment/FilesSection",
    component: FilesSection,
    args: { owner: { gigId }, files },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.count({ count: 2 }))).toBeVisible();
    const name = canvas.getByRole("link", { name: contract.name });
    await expect(name).toHaveAttribute("href", fileHref(contract));
    await expect(canvas.getByText("Vertrag", { selector: "span" })).toBeVisible();
    await expect(canvas.getByText("284 KB")).toBeVisible();
    await expect(canvas.getByText("Lena · 12.10.")).toBeVisible();
  }}
/>

<Story
  name="Download"
  play={async ({ canvas }) => {
    const download = canvas.getByRole("link", { name: row.download({ name: flyer.name }) });

    await expect(download).toHaveAttribute("href", `${fileHref(flyer)}?download`);
  }}
/>

<Story
  name="Delete confirm"
  play={async ({ canvas, userEvent }) => {
    const remove = row.remove({ name: contract.name });
    await userEvent.click(canvas.getByRole("button", { name: remove }));
    const dialog = within(canvas.getByRole("dialog"));

    await expect(dialog.getByText(row.confirmRemove({ name: contract.name }))).toBeVisible();
    await expect(dialog.getByRole("button", { name: remove })).toHaveAttribute("type", "submit");
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: contract.name })).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: row.remove({ name: contract.name }) }),
    ).toBeNull();
  }}
/>

<Story
  name="Venue"
  args={{ owner: { venueId } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: contract.name })).toHaveAttribute(
      "href",
      `/venues/${venueId}/files/${contract.id}`,
    );
  }}
/>

<Story
  name="With venue files"
  args={{ venue: { id: venueId, files: [venuePlan] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.count({ count: 3 }))).toBeVisible();
    await expect(canvas.getByRole("heading", { name: `${de.own} 2` })).toBeVisible();
    const always = canvas.getByRole("heading", { name: `${de.always} 1` });
    await expect(always).toBeVisible();
    await expect(canvas.getByRole("link", { name: venuePlan.name })).toHaveAttribute(
      "href",
      `/venues/${venueId}/files/${venuePlan.id}`,
    );
    await expect(canvas.getByRole("link", { name: de.venueSource })).toHaveAttribute(
      "href",
      `/venues/${venueId}`,
    );
    await expect(
      canvas.getByRole("button", { name: row.remove({ name: contract.name }) }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: row.remove({ name: venuePlan.name }) }),
    ).toBeNull();
  }}
/>

<Story
  name="With band documents"
  args={{ venue: { id: venueId, files: [venuePlan] }, bandDocuments: [bandRider] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: `${de.always} 2` })).toBeVisible();
    const rows = canvas.getAllByRole("listitem");
    await expect(rows.at(2)).toHaveTextContent(bandRider.name);
    await expect(rows.at(3)).toHaveTextContent(venuePlan.name);
    await expect(canvas.getByRole("link", { name: bandRider.name })).toHaveAttribute(
      "href",
      `/settings/band-documents/${bandRider.id}`,
    );
    await expect(canvas.getByText(de.versionOf({ date: "12.10." }))).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.bandSource })).toHaveAttribute(
      "href",
      "/settings#band-documents",
    );
  }}
/>

<Story
  name="Only venue files"
  args={{ files: [], venue: { id: venueId, files: [venuePlan] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await expect(canvas.getByRole("link", { name: venuePlan.name })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ files: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.count({ count: 2 }))).toBeVisible();
  }}
/>
