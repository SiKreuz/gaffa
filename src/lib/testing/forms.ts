import type { ActionResult, SubmitFunction } from "$app/forms";
import { fn } from "storybook/test";

type ResultWithoutLocation<R = ActionResult> = R extends unknown ? Omit<R, "location"> : never;

const success: ResultWithoutLocation = { type: "success", status: 200 };
let next: ResultWithoutLocation = success;

export function setActionResult(result: ResultWithoutLocation = success) {
  next = result;
}

export const applyAction = fn();

export const deserialize = fn();

export function enhance(form: HTMLFormElement, submit: SubmitFunction = fn()) {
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
    const result: ActionResult = { ...next, location: action.pathname };
    await after?.({ action, formData, formElement: form, result, update: fn() });
  }
  const onsubmit = (event: SubmitEvent) => void send(event);
  form.addEventListener("submit", onsubmit);
  return {
    destroy() {
      form.removeEventListener("submit", onsubmit);
    },
  };
}
