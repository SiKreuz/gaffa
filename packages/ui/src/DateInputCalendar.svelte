<script lang="ts">
  import { ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { tick, untrack } from "svelte";

  import {
    addMonths,
    calendar,
    clampDate,
    keyTarget,
    monthGrid,
    todayIso,
    weekStart,
  } from "./calendar.js";

  let {
    value,
    min,
    max,
    tag,
    titleId,
    previousMonth,
    nextMonth,
    onpick,
  }: {
    value: string;
    min: string;
    max: string;
    tag: string;
    titleId: string;
    previousMonth: string;
    nextMonth: string;
    onpick: (day: string) => void;
  } = $props();

  const today = todayIso();
  const styles = calendar();
  let grid: HTMLTableElement;
  let focused = $state(untrack(() => clampDate(value || today, min, max)));

  const start = $derived(weekStart(tag));
  const weeks = $derived(monthGrid(focused, start));
  const month = $derived(focused.slice(0, 7));
  const utc = { timeZone: "UTC" } as const;
  const formats = $derived({
    title: new Intl.DateTimeFormat(tag, { ...utc, month: "long", year: "numeric" }),
    full: new Intl.DateTimeFormat(tag, { ...utc, dateStyle: "full" }),
    weekday: new Intl.DateTimeFormat(tag, { ...utc, weekday: "short" }),
    weekdayName: new Intl.DateTimeFormat(tag, { ...utc, weekday: "long" }),
  });

  const date = (day: string) => new Date(`${day}T00:00:00Z`);
  const outOfRange = (day: string) => (min !== "" && day < min) || (max !== "" && day > max);

  function show(day: string) {
    focused = clampDate(day, min, max);
  }

  async function moveFocus(day: string) {
    show(day);
    await tick();
    grid.querySelector<HTMLButtonElement>(`[data-day="${focused}"]`)?.focus();
  }

  async function keydown(event: KeyboardEvent) {
    const target = keyTarget(event, focused, start);
    if (target !== undefined) {
      event.preventDefault();
      await moveFocus(target);
    }
  }

  function focusChosen(node: HTMLTableElement) {
    node.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }
</script>

<div class={styles.header()}>
  <button
    type="button"
    class={styles.step()}
    aria-label={previousMonth}
    disabled={min !== "" && month <= min.slice(0, 7)}
    onclick={() => show(addMonths(focused, -1))}
  >
    <ChevronLeft />
  </button>
  <p id={titleId} class={styles.title()} aria-live="polite">
    {formats.title.format(date(focused))}
  </p>
  <button
    type="button"
    class={styles.step()}
    aria-label={nextMonth}
    disabled={max !== "" && month >= max.slice(0, 7)}
    onclick={() => show(addMonths(focused, 1))}
  >
    <ChevronRight />
  </button>
</div>
<table class={styles.grid()} bind:this={grid} {@attach focusChosen}>
  <thead>
    <tr>
      {#each weeks[0] ?? [] as day (day)}
        <th scope="col" abbr={formats.weekdayName.format(date(day))} class={styles.weekday()}>
          {formats.weekday.format(date(day))}
        </th>
      {/each}
    </tr>
  </thead>
  <tbody>
    {#each weeks as week (week[0])}
      <tr>
        {#each week as day (day)}
          <td>
            <button
              type="button"
              class={styles.day({ outside: !day.startsWith(month) })}
              tabindex={day === focused ? 0 : -1}
              data-day={day}
              aria-label={formats.full.format(date(day))}
              aria-pressed={day === value}
              aria-current={day === today ? "date" : undefined}
              disabled={outOfRange(day)}
              onclick={() => onpick(day)}
              onkeydown={keydown}
            >
              {Number(day.slice(8))}
            </button>
          </td>
        {/each}
      </tr>
    {/each}
  </tbody>
</table>
