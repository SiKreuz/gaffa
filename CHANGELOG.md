# gaffa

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
