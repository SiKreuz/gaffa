# gaffa

## 2.2.0

### Minor Changes

- **Claude & apps:** Claude can enter several sound engineers for a gig ([#115](https://github.com/SiKreuz/gaffa/pull/115))

  Whoever uses the Gaffa plugin in Claude Code should update it, and whoever uploaded the import skill to Claude should upload it again: the old version still names a single sound engineer, which Gaffa now refuses.

- **Gigs:** sound engineers say whether they can do an open gig, and booking picks ([#115](https://github.com/SiKreuz/gaffa/pull/115))

  Besides their own gigs, sound engineers now see every upcoming offer and confirmed gig that still needs someone for the sound, in their list and in the app's calendar (not in a calendar subscription), with its title, date, venue and times and whether the band has confirmed it. They answer "Available" or "Can't". Booking sees the answers in the tech section and picks whoever should do it, whether or not they answered. Everyone picked sees the whole gig, and can still say they can't make it, which booking finds under Tasks. Whoever was available also sees when they aren't needed, because someone else does it or the gig was cancelled or declined. When a gig moves to another date, sound engineers are asked again, while whoever was picked stays picked. Confirming a gig without a sound engineer still works and shows a hint.

- **Gigs:** sound engineers see what a gig is expected to pay them ([#116](https://github.com/SiKreuz/gaffa/pull/116))

  The page of an open gig shows an estimate of their share, worked out from the current deal and the costs known so far, with every member who hasn't said no. Costs not known yet, such as travel, aren't deducted. It is no promise, and the settlement may turn out differently. While the expected income isn't known, the page says that the pay is still open. Whoever gets picked keeps seeing the estimate until the gig, or the last gig of its tour, is over, or their fixed amount once finance has set one. The rest of the gig's money stays hidden until they are picked.

- **Gigs:** sound engineers see the notes, the festival and who is coming ([#112](https://github.com/SiKreuz/gaffa/pull/112))

  On the gigs they mix, sound engineers now read the gig's notes and the notes of its venue, and see which festival it belongs to and what each member answered. Notes written before this version become readable too, so bands should look through them before upgrading and remove what the sound engineer shouldn't read. The fields now say who can read them. The day sheet and the printed setlist still leave the notes out.

- **Gigs:** sound engineers see the money of the gigs they mix ([#113](https://github.com/SiKreuz/gaffa/pull/113))

  They read the deal with its notes, the buyout, the support fees, the travel cost, and planned against actual, but can't change any of it. Once the gig is over, or the last confirmed gig of its tour, they also see the profit, the band cut and how their own share comes about; on a tour it comes from the tour's totals. After settling, the page shows the settled amounts, links to handing in an invoice for the share and no longer offers to add or edit an expense. Other people's shares, receipts and invoices and the contract files stay hidden. Deal notes written before this version become readable too, so bands should look through them before upgrading.

- **Gigs:** the navigation shows sound engineers how many open gigs they haven't answered ([#116](https://github.com/SiKreuz/gaffa/pull/116))
- **Discord:** offers, confirmations and the reminder before a gig name the sound engineers ([#116](https://github.com/SiKreuz/gaffa/pull/116))

  Whoever was picked but said they can't make it is left out. Offers already posted are updated when the sound engineers change or answer in the app, and when someone is made crew, merged, removed or restored under Users. Someone made crew no longer shows under "Who's in?" there. Without a sound engineer, or with one from the venue, the messages look as before.

- **Gigs:** a gig can have several sound engineers ([#115](https://github.com/SiKreuz/gaffa/pull/115))

  Booking picks them in the tech section. In the settlement each of them gets a full share of their own and at least the minimum, unless finance fixes an amount for that person.

### Patch Changes

- **Gigs:** "Add address" only shows to people who can edit the venue ([#103](https://github.com/SiKreuz/gaffa/pull/103))
- **Gigs:** the list counts only current members as in ([#104](https://github.com/SiKreuz/gaffa/pull/104))

  The "yes" of a member who is crew now still counted, so a gig could show everyone as in while someone was missing.

- **Claude & apps:** the pages for connecting Claude say that it can also delete ([#96](https://github.com/SiKreuz/gaffa/pull/96))

  They promised that Claude deletes nothing, although it can delete records such as gigs, venues and ledger entries, within the member's rights.

- **Claude & apps:** "Allow" and "Deny" work before the page has finished loading and without JavaScript ([#96](https://github.com/SiKreuz/gaffa/pull/96))

  The page then said that the app isn't registered, and the connection failed. It now offers "Continue to the app".

- **Claude & apps:** a failed connection request goes back to the app with the reason ([#96](https://github.com/SiKreuz/gaffa/pull/96))

  The member saw "An unexpected error occurred." and the app never learned what was wrong. An unknown app, or one that wants to return to an unregistered address, still gets Gaffa's own message.

- **Hosting:** the map service and reverse proxy settings work with the shipped compose file ([#97](https://github.com/SiKreuz/gaffa/pull/97))

  `GEOCODER_URL`, `ROUTER_URL`, `ADDRESS_HEADER` and `XFF_DEPTH` never reached the container when set in `.env`: addresses still went to the public map services, and behind a proxy all clients shared one rate limit. Left empty, they use their default. Values already in `.env` take effect with this version.

- **Hosting:** pages load faster where the reverse proxy doesn't compress ([#87](https://github.com/SiKreuz/gaffa/pull/87))

  Scripts and styles now leave Gaffa compressed. The pages themselves still rely on compression in the reverse proxy.

- **Gigs:** sound engineers see the drive home only on the last stop of a tour ([#103](https://github.com/SiKreuz/gaffa/pull/103))

  An outdated drive home could show in the middle of a tour, or on a gig that no longer belongs to one.

- **Gigs:** sound engineers no longer get venue and contact links they can't open ([#103](https://github.com/SiKreuz/gaffa/pull/103))

  The names show as plain text instead of links that end on "Not allowed". Phone, email and map links stay.

- **Finances:** the year's CSV shows which band account expenses are still unpaid ([#93](https://github.com/SiKreuz/gaffa/pull/93))

  Their state was empty, just like that of a paid expense. Expenses paid later and received income on the band account now show their state too, as in the app.

- **Dates:** a date typed without a year around New Year lands in the right year ([#94](https://github.com/SiKreuz/gaffa/pull/94))

  "5.1." typed in December now means next January, and "28.12." typed in early January means last December. Before, both took the current year.

- **App:** a failed action no longer replaces the page with an error page ([#108](https://github.com/SiKreuz/gaffa/pull/108))

  This covers answers, seats, sleeping spots, ticks, deleting, assigning contacts, adding band documents, and the dialogs for booking, declining and settling. A message says that it wasn't saved, the control shows the stored state again, and a dialog stays open with its input.

- **Forms:** a failed save keeps the form open with everything typed ([#107](https://github.com/SiKreuz/gaffa/pull/107))

  This covers everything edited in a section or on a settings page, expenses, checklist tasks and the forms for new gigs, venues, bands, festivals, tours, contacts and cars. Without a connection, or when the server answered with an error, the page was replaced by "Something went wrong" and the input was lost. Now the form says that it wasn't saved, and saving can be tried again.

- **Hosting:** the addresses of the map services may contain a path ([#97](https://github.com/SiKreuz/gaffa/pull/97))

  With `GEOCODER_URL` or `ROUTER_URL` set to an address like `https://maps.example/nominatim`, the path was dropped and the route calculation asked the wrong address. The settings take the base address, without `/search` or `/route/v1/driving` at the end.

- **Users:** removing someone or making them crew frees their places on gigs from today on ([#104](https://github.com/SiKreuz/gaffa/pull/104))

  Their beds and car seats stayed taken without showing by whom. Now these and their answers are deleted, and a removed sound engineer no longer mixes those gigs. Restoring the account doesn't bring them back, so making someone crew now asks first. Someone who left before this update still holds their places: restoring and removing them once, or switching the role back and forth, frees them.

- **Gigs:** the accommodation form says why saving is refused ([#103](https://github.com/SiKreuz/gaffa/pull/103))

  Members without logistics rights who moved someone else or picked a full spot were only asked to check their input.

- **Gigs:** sound engineers see why a seat or sleeping spot is refused ([#103](https://github.com/SiKreuz/gaffa/pull/103))

  When the last seat or bed was taken in the meantime, "Ride along" and "Sleep here" did nothing, without a message.

- **Finances:** sound engineers can still correct their expenses on a gig they no longer mix ([#115](https://github.com/SiKreuz/gaffa/pull/115))

  They can change or delete them and add a receipt until finance has checked the expense or the gig or its tour is settled. Before, this was refused as soon as someone else was picked. New expenses on that gig stay refused.

- **Forms:** pressing Enter twice or double-clicking no longer saves an entry twice ([#107](https://github.com/SiKreuz/gaffa/pull/107))

  This affected expenses, checklist tasks, band documents and the forms for new venues, bands, festivals, tours, contacts and cars, above all on a slow connection.

- **Finances:** the settle dialog says when the band account has to cover a shortfall ([#114](https://github.com/SiKreuz/gaffa/pull/114))

  It names the amount before the gig or tour is settled. The line with the amounts now counts people instead of shares, since one person can hold several.

- **Finances:** gigs and tours without income or expenses can be settled ([#95](https://github.com/SiKreuz/gaffa/pull/95))

  "Settle" only appeared once something was booked, so an unpaid gig stayed under "To settle" for good. It now also appears once the gig, or the tour's last gig, is over.

- **Finances:** the list of expenses no longer offers to edit or delete entries of settled gigs and tours ([#113](https://github.com/SiKreuz/gaffa/pull/113))

  The buttons were there, but saving was refused. A missing receipt is no longer asked for either. To change such an entry, reopen the settlement first.

- **Finances:** a settled gig without entries no longer counts with its estimate ([#95](https://github.com/SiKreuz/gaffa/pull/95))

  The year's result, its CSV and the settlements list now count only what was booked once a gig or tour is settled. Results of past years can change where a settled tour had gigs or travel without entries.

- **Finances:** whoever played or mixed a gig stays in its split after their account is removed or becomes crew ([#104](https://github.com/SiKreuz/gaffa/pull/104))

  Before, a removed sound engineer and a member who became crew dropped out of gigs that weren't settled yet, and the others got their share. Saving a gig's Tech section also erased a removed engineer and their agreed share. The same goes for a sound engineer without an account, who was cleared from every gig. Members who became crew earlier are ticked again on gigs that aren't settled yet, so it is worth checking who played. Gigs settled in the meantime keep their split until they are reopened.

- **Hosting:** the Docker image is much smaller ([#90](https://github.com/SiKreuz/gaffa/pull/90))

  The container still migrates the database on every start, but no longer includes the `prisma` command.

- **Gigs, Venues and Finances:** a number typed with a thousands separator is refused instead of saved as a tiny number ([#98](https://github.com/SiKreuz/gaffa/pull/98))

  "1.500" or "1,500" was saved as 1.50 €, and a capacity of "1.000" as 1. The form now asks for the number without a separator. Amounts saved wrong before stay as they are and have to be corrected by hand. Fuel prices, a car's consumption and rates, and percentages still take three decimal places.

- **Tours:** gigs of a deleted tour get their own route from home ([#106](https://github.com/SiKreuz/gaffa/pull/106))

  Before, they kept the distance from the previous stop as if it were the drive from home, so their travel cost, net and share per person were wrong. The planned travel of gigs already played follows too, as long as they are not settled. Gigs whose tour was deleted earlier are not corrected: clearing the distance under Travel and saving calculates it again.

## 2.1.0

### Minor Changes

- **Travel:** electric cars have their own icon in the list of cars ([#24](https://github.com/SiKreuz/gaffa/pull/24))

  A car with a lightning bolt marks them. Before, only the summary line told them apart from diesel and petrol cars.

- **Gigs:** a gig's note shows on the gig page for every band member ([#79](https://github.com/SiKreuz/gaffa/pull/79))

  Before, the page showed it only inside the edit form. Notes written earlier show as well. The sound engineer still doesn't see them.

### Patch Changes

- **Claude & apps:** several calls packed into one request are refused ([#85](https://github.com/SiKreuz/gaffa/pull/85))

  Before, such a request counted as one call, so the limit of 120 calls a minute could be exceeded.

- **Gigs, Bands and Finances:** some messages now name the right role, check or consequence ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Moving other people names logistics instead of "editors", an already paid share points to the "Settled" check, and deleting a band no longer claims that its requests become requests to the venue.

- **Calendar:** sound engineers read that their calendar link shows the gigs they mix ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, the text spoke of the whole band's calendar. What the link shows is unchanged.

- **Booking:** sound engineers no longer see a request that was closed before the venue accepted ([#86](https://github.com/SiKreuz/gaffa/pull/86))

  Before, it appeared for the sound engineer set on it as soon as it was closed. Declined offers stay visible to them.

- **Gigs:** sound engineers no longer receive data meant only for the band ([#86](https://github.com/SiKreuz/gaffa/pull/86))

  The page of a gig they mix carried the venue's internal notes, what the cars cost, the answer-by date and the band's whole song list with its notes. None of it was shown, but it could be read in the browser's developer tools.

- **Hosting:** extreme dates and numbers can no longer hang the server or take pages down ([#84](https://github.com/SiKreuz/gaffa/pull/84))

  Before, opening the calendar with a gig or rehearsal on 9999-12-31 stopped the server until it was restarted. A checklist task due millions of weeks from its gig, or an amount with hundreds of digits, broke pages for other members. Values like these that are already saved no longer cause this: such a task shows without a due date, and an estimate too large to calculate shows as unknown until the amount is corrected.

  Forms and Claude's tools now accept dates from 1970 to 2100, numbers up to 1,000,000 and checklist tasks due up to 1,000 days or weeks from the gig.

- **Discord:** reminders also go out with a post time just before midnight ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  A post time after 23:50 is treated as 23:50. Before, most of these reminders were skipped.

- **Discord:** gigs with a very long title or venue name are posted, with the name shortened ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, Discord refused the post. A map link that doesn't fit is left out.

- **Discord:** a past gig is no longer announced when it is confirmed, reopened or sent again ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Cancelled and declined gigs are still posted. An offer in the past can still be sent by hand.

- **Booking:** when a festival accepts several days, every day keeps the presale links ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, only the first day had them.

- **Hosting:** the container's health check follows `PORT` ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, a container on another port than 3000 was reported as unhealthy.

- **Calendar, Booking, Tasks and Finances:** switching the month, the year, a filter or a view keeps the scroll position and the keyboard focus ([#32](https://github.com/SiKreuz/gaffa/pull/32))

  Before, every switch jumped to the top of the page, and keyboard and screen reader users had to start again from there.

- **Gigs:** entering a gig in the past no longer promises a Discord post ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Such a gig was never announced; only the summary said so.

- **Files:** a refused file can be picked again under the same name ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, nothing happened until another file was picked.

- **Rehearsals:** moving a series to another weekday no longer promises to keep the answers ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  The text now shows only while the weekday stays the same.

- **Sign-in:** signing in again ends the session the browser had before ([#85](https://github.com/SiKreuz/gaffa/pull/85))

  Before, the old session stayed valid for up to 30 days. Other devices stay signed in.

- **Hosting:** oversized requests to the sign-in endpoints for apps are cut off at 64 KB ([#85](https://github.com/SiKreuz/gaffa/pull/85))

  Before, the server read up to 26 MB of them before refusing.

- **Claude & apps:** a connection ends when an already replaced renewal key is used again, however old it is ([#85](https://github.com/SiKreuz/gaffa/pull/85))

  Before, only the most recently replaced one was recognized, so someone with a stolen key could stay connected. If it happens, the app has to be connected again. An app that repeats its latest renewal within 30 seconds stays connected.

- **Booking:** a running festival shows as "on now", and one picked day reads "1 day" ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, they read "in -2 days" and "1 days".

- **Gigs:** following a search hint such as "Show past" moves the keyboard focus to the matches ([#47](https://github.com/SiKreuz/gaffa/pull/47))

  Before, the focus was lost, and keyboard and screen reader users had to start again from the top of the page.

- **Hosting:** the server log no longer contains the Discord webhook or addresses when a service can't be reached ([#86](https://github.com/SiKreuz/gaffa/pull/86))

  Before, a failed connection logged the webhook with its secret, or the address or coordinates of the band's home and the venue. Whoever shared these logs or collects them elsewhere should replace the Discord webhook.

- **Sign-in:** when Pocket ID can't be reached, the sign-in page says so ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, it showed an error page or asked whether the person has access.

- **Songs:** a song can be 99:59 long at most, and a longer entry says so ([#81](https://github.com/SiKreuz/gaffa/pull/81))
- **Forms:** a name or note that is too long says so at its field ([#81](https://github.com/SiKreuz/gaffa/pull/81))

  Before, it only read "Invalid input", and the notes of a gig named no field at all.
