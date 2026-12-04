<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Card from "@gaffa/ui/Card.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import GigSectionGroup from "./GigSectionGroup.svelte";

  const de = getIntlayer("GigSectionGroup", "de");
  const en = getIntlayer("GigSectionGroup", "en");
  const body = faker.lorem.sentence();
  const cardTitle = faker.lorem.words(2);

  const { Story } = defineMeta({ title: "Gig/GigSectionGroup" });
</script>

<Story
  name="Labelled"
  asChild
  play={async ({ canvas }) => {
    const group = canvas.getByRole("region", { name: de.groups.supplies.title });
    await expect(group).toHaveAttribute("id", "group-supplies");
    await expect(within(group).getByText(de.groups.supplies.question)).toBeVisible();
    await expect(within(group).getByText(body)).toBeVisible();
  }}
>
  <GigSectionGroup id="supplies"><p>{body}</p></GigSectionGroup>
</Story>

<Story
  name="Nests card headings"
  asChild
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 2, name: de.groups.place.title }),
    ).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 3, name: cardTitle })).toBeVisible();
  }}
>
  <GigSectionGroup id="place"><Card><CardHeader title={cardTitle} /></Card></GigSectionGroup>
</Story>

<Story
  name="English"
  asChild
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.groups.money.title })).toBeVisible();
  }}
>
  <GigSectionGroup id="money"><p>{body}</p></GigSectionGroup>
</Story>
