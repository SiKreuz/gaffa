import type { ActionResult, SubmitFunction } from "$app/forms";
import { fn } from "storybook/test";
import { flushSync } from "svelte";
import type { Attachment } from "svelte/attachments";

type ResultWithoutLocation<R = ActionResult> = R extends unknown ? Omit<R, "location"> : never;

type Reload = (options?: { reset?: boolean; navigate?: boolean }) => void;

const success: ResultWithoutLocation = { type: "success", status: 200 };
let next: ResultWithoutLocation = success;
let reload: Reload | null = null;
let held: { sent: FormData[]; released: Promise<null> } | null = null;

export function setActionResult(result: ResultWithoutLocation = success) {
  next = result;
  reload = null;
  held = null;
}

export function holdActions(): { sent: FormData[]; release: () => void } {
  const sent: FormData[] = [];
  const { promise, resolve } = Promise.withResolvers<null>();
  held = { sent, released: promise };
  return {
    sent,
    release() {
      resolve(null);
    },
  };
}

export function onUpdate(reloaded: Reload) {
  reload = reloaded;
}

export const applyAction = fn();

export const deserialize = fn();

export function enhance(submit: SubmitFunction = fn()): Attachment<HTMLFormElement> {
  return (form) => {
    async function send(event: SubmitEvent) {
      event.preventDefault();
      const action = new URL(form.action);
      const formData = new FormData(form, event.submitter);
      const controller = new AbortController();
      const after = await submit({
        action,
        formData,
        formElement: form,
        controller,
        submitter: event.submitter,
        cancel() {
          controller.abort();
        },
      });
      if (controller.signal.aborted) {
        return;
      }
      held?.sent.push(formData);
      await held?.released;
      const result: ActionResult = { ...next, location: action.pathname };
      const reloaded = reload;
      const update = fn((options?: Parameters<Reload>[0]) => {
        if (reloaded !== null) {
          flushSync(() => {
            reloaded(options);
          });
        }
        return Promise.resolve();
      });
      await after?.({ action, formData, formElement: form, result, update });
    }
    const onsubmit = (event: SubmitEvent) => void send(event);
    form.addEventListener("submit", onsubmit);
    return () => {
      form.removeEventListener("submit", onsubmit);
    };
  };
}
