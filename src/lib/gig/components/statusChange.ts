import type { SubmitFunction } from "$app/forms";

export const statusLineId = "gig-status";

export function statusChange(onPending: (pending: boolean) => void): SubmitFunction {
  return () => {
    onPending(true);
    return async ({ result, update }) => {
      await update();
      onPending(false);
      if (result.type === "success") {
        document.querySelector<HTMLElement>(`#${statusLineId}`)?.focus();
      }
    };
  };
}
