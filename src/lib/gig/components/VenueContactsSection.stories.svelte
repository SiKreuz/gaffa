<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildContact, buildGigContact, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import { postalAddress } from "#lib/venue/venue.js";

  import VenueContactsSection from "./VenueContactsSection.svelte";

  const venue = buildVenue({ stage: "6 × 4 m", notes: "Schlüssel beim Hausmeister" });
  const withoutAddress = buildVenue({ address: "", postalCode: "", city: "" });
  const booker = buildGigContact({ roles: ["booker", "tech"] });
  const other = buildGigContact({ contact: buildContact({ roles: ["onSite"] }) });
  const contacts = [booker, other].map(({ contact }) => contact);
  const headliner = buildAct();
  const manager = buildGigContact({
    roles: ["booker"],
    contact: buildContact({ owners: [{ kind: "act", id: headliner.id }] }),
  });
  const roadie = buildContact({ owners: [{ kind: "act", id: headliner.id }] });

  const roles = getIntlayer("RolesInput", "de").contactRole;
  const de = getIntlayer("VenueContactsSection", "de");
  const en = getIntlayer("VenueContactsSection", "en");

  const { Story } = defineMeta({
    title: "Gig/VenueContactsSection",
    component: VenueContactsSection,
    args: { venue, linked: [booker], contacts, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: venue.name })).toBeVisible();
    await expect(canvas.getByText("6 × 4 m")).toBeVisible();
    await expect(
      canvas.getByText(`${venue.address}, ${venue.postalCode} ${venue.city}`),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.contact.name })).toBeVisible();
    await expect(canvas.getByText(roles.booker)).toBeVisible();
    await expect(canvas.getByText(roles.tech)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.removeContact })).toBeVisible();
    const picker = canvas.getByRole("combobox", { name: de.contact });
    await expect(picker).toHaveTextContent(other.contact.name);
    await expect(picker).not.toHaveTextContent(booker.contact.name);
  }}
/>

<Story
  name="Editing roles"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: `${booker.contact.name} ${roles.booker}, ${roles.tech}`,
      }),
    );
    await userEvent.click(canvas.getByRole("checkbox", { name: roles.tech }));

    const rolesForm = canvas.getByRole("button", { name: de.saveRoles }).closest("form");
    await expect(rolesForm).toHaveAttribute("action", "?/linkContact");
    await expect(rolesForm).toHaveFormValues({ roles: JSON.stringify(["booker"]) });
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
    await expect(canvas.queryByText(venue.notes)).toBeNull();
    await expect(canvas.getByRole("link", { name: venue.name })).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.contact.name })).toBeVisible();
  }}
/>

<Story
  name="Crew"
  parameters={asRole("crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(venue.name)).toBeVisible();
    await expect(canvas.getByText(venue.notes)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: venue.name })).toBeNull();
    await expect(canvas.getByText(booker.contact.name)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: booker.contact.name })).toBeNull();
    await expect(canvas.getByRole("link", { name: booker.contact.phone })).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.contact.email })).toBeVisible();
    await expect(canvas.getByRole("link", { name: postalAddress(venue) })).toBeVisible();
  }}
/>

<Story
  name="Without address"
  args={{ venue: withoutAddress }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.addAddress })).toHaveAttribute(
      "href",
      `/venues/${withoutAddress.id}`,
    );
  }}
/>

<Story
  name="Viewer without address"
  args={{ venue: withoutAddress }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: withoutAddress.name })).toBeVisible();
    await expect(canvas.queryByText(de.addAddress)).toBeNull();
  }}
/>

<Story
  name="Prefills the roles of the picked contact"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.contact }),
      other.contact.id,
    );

    const linkForm = canvas.getByRole("button", { name: de.link }).closest("form");
    await expect(linkForm).toHaveFormValues({ roles: JSON.stringify(["onSite"]) });
  }}
/>

<Story
  name="Without venue"
  args={{ editing: true, venue: null, linked: [], contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.venueFirst)).toBeVisible();
    await expect(canvas.queryByRole("combobox", { name: de.contact })).toBeNull();
  }}
/>

<Story
  name="Points new contacts to the venue"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.createAtVenue })).toHaveAttribute(
      "href",
      `/venues/${venue.id}`,
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.stage)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `Edit ${en.title}` }));
    await expect(canvas.getByRole("button", { name: en.removeContact })).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: en.contact })).toHaveTextContent(
      en.chooseContact,
    );
    await expect(canvas.getByRole("button", { name: en.saveRoles })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.createAtVenue })).toBeVisible();
  }}
/>

<Story
  name="Headliner contact"
  args={{ headliner, linked: [booker, manager] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: manager.contact.name })).toHaveAttribute(
      "href",
      `/contacts/${manager.contact.id}`,
    );
    await expect(canvas.getByText(headliner.name)).toBeVisible();
  }}
/>

<Story
  name="Support without venue"
  args={{ editing: true, venue: null, headliner, linked: [manager], contacts: [roadie] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.venueFirst)).toBeNull();
    await expect(
      canvas.getByRole("option", { name: `${roadie.name} · ${headliner.name}` }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: de.createAtAct })).toHaveAttribute(
      "href",
      `/acts/${headliner.id}`,
    );
    await expect(canvas.queryByRole("link", { name: de.createAtVenue })).toBeNull();
  }}
/>
