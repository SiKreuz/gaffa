import type { ActionResult, SubmitFunction } from "@sveltejs/kit";
import { fn } from "storybook/test";

const success: ActionResult = { type: "success", status: 200 };
let next: ActionResult = success;

export function setActionResult(result: ActionResult = success) {
  next = result;
}

export const applyAction = fn();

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
    if (controller.signal.aborted) return;
    await after?.({ action, formData, formElement: form, result: next, update: fn() });
  }
  const onsubmit = (event: SubmitEvent) => void send(event);
  form.addEventListener("submit", onsubmit);
  return {
    destroy() {
      form.removeEventListener("submit", onsubmit);
    },
  };
}
