<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import { maxFileSize } from "../attachment";
  import type { SendUpload } from "../upload";
  import FileUpload from "./FileUpload.svelte";

  const de = getIntlayer("FileUpload", "de");
  const en = getIntlayer("FileUpload", "en");
  const { validation } = getIntlayer("messages", "de");

  const contract = new File(["%PDF"], "Vertrag_Kulturfabrik.pdf", { type: "application/pdf" });
  const photo = new File(["jpg"], "IMG_4821.jpg", { type: "image/jpeg" });
  const vector = new File(["<svg/>"], "Logo.svg", { type: "image/svg+xml" });
  const poster = new File([new Uint8Array(maxFileSize + 1)], "Plakat.pdf", {
    type: "application/pdf",
  });

  const succeed = () => fn<SendUpload>(() => Promise.resolve({ type: "success" }));
  const send = succeed();

  const { Story } = defineMeta({
    title: "Attachment/FileUpload",
    component: FileUpload,
    args: { send: succeed() },
  });
</script>

<Story
  name="Guessed kinds"
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract, photo]);

    await expect(canvas.getByRole("heading", { name: de.ready })).toBeVisible();
    await expect(
      canvas.getByRole("combobox", { name: de.kindOf({ name: contract.name }) }),
    ).toHaveValue("contract");
    await expect(
      canvas.getByRole("combobox", { name: de.kindOf({ name: photo.name }) }),
    ).toHaveValue("other");
    await expect(canvas.getByRole("button", { name: de.upload({ count: 2 }) })).toBeEnabled();
  }}
/>

<Story
  name="Invalid files"
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract, vector, poster]);

    await expect(canvas.getByText(validation.fileTypeNotAllowed)).toBeVisible();
    await expect(canvas.getByText(validation.fileTooLarge)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.upload({ count: 1 }) })).toBeEnabled();
  }}
/>

<Story
  name="Uploads only valid files"
  args={{ send }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract, vector]);
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.kindOf({ name: contract.name }) }),
      "rider",
    );

    await userEvent.click(canvas.getByRole("button", { name: de.upload({ count: 1 }) }));

    await waitFor(() => expect(send).toHaveBeenCalledOnce());
    const body = send.mock.calls[0]?.[0];
    await expect(body?.get("kind")).toBe("rider");
    await expect(body?.get("file")).toBe(contract);
    await waitFor(() => expect(canvas.queryByText(contract.name)).toBeNull());
    await expect(canvas.getByText(vector.name)).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent(de.uploaded({ count: 1 }));
  }}
/>

<Story
  name="Failed upload stays listed"
  args={{
    send: fn<SendUpload>(() =>
      Promise.resolve({ type: "failure", data: { errors: { file: validation.fileTooLarge } } }),
    ),
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract]);

    await userEvent.click(canvas.getByRole("button", { name: de.upload({ count: 1 }) }));

    await expect(await canvas.findByText(validation.fileTooLarge)).toBeVisible();
    await expect(canvas.getByText(contract.name)).toBeVisible();
  }}
/>

<Story
  name="Server unreachable"
  args={{ send: fn<SendUpload>(() => Promise.resolve({ type: "error" })) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract]);
    const upload = canvas.getByRole("button", { name: de.upload({ count: 1 }) });

    await userEvent.click(upload);

    await expect(await canvas.findByText(de.uploadFailed)).toBeVisible();
    await expect(upload).not.toHaveAttribute("aria-busy", "true");
    await expect(upload).toBeEnabled();
  }}
/>

<Story
  name="Cancel"
  play={async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText(de.choose), [contract, photo]);
    await userEvent.click(canvas.getByRole("button", { name: de.remove({ name: photo.name }) }));
    await expect(canvas.queryByText(photo.name)).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));

    await expect(canvas.queryByRole("heading", { name: de.ready })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByLabelText(de.choose)).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.dropHint)).toBeVisible();
    await expect(canvas.getByText(en.allowed)).toBeVisible();
  }}
/>
