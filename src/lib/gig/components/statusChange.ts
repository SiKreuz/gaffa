import type { ActionResult, SubmitFunction } from "$app/forms";

export const statusLineId = "gig-status";

export function statusChange(
  onPending: (pending: boolean, outcome?: ActionResult["type"]) => void,
): SubmitFunction {
  return () => {
    onPending(true);
    return async ({ result, update }) => {
      await update();
      onPending(false, result.type);
      if (result.type === "success") {
        document.querySelector<HTMLElement>(`#${statusLineId}`)?.focus();
      }
    };
  };
}
