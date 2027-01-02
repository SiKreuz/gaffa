import { enhance as enhanceForm } from "$app/forms";
import type { ActionResult, SubmitFunction } from "$app/forms";
import type { Attachment } from "svelte/attachments";

export type SaveFailure = { reason: string | null };

export type SaveOptions = {
  repeat?: boolean;
  onfailure?: (failure: SaveFailure | null) => void;
};

type Submission = Parameters<SubmitFunction>[0];

const saving = new WeakSet<HTMLFormElement>();

function failureOf({ status, error }: Extract<ActionResult, { type: "error" }>): SaveFailure {
  return { reason: status !== undefined && status < 500 ? error.message : null };
}

export function guarded(
  submit: SubmitFunction | undefined,
  { repeat = false, onfailure }: SaveOptions,
): SubmitFunction {
  async function begin(submission: Submission, release: () => void) {
    try {
      return await submit?.({
        ...submission,
        cancel() {
          release();
          submission.cancel();
        },
      });
    } catch (error) {
      release();
      throw error;
    }
  }

  return async (submission) => {
    const { formElement } = submission;
    if (!repeat && saving.has(formElement)) {
      submission.cancel();
      return;
    }
    const release = () => {
      if (!repeat) {
        saving.delete(formElement);
      }
    };
    if (!repeat) {
      saving.add(formElement);
    }
    onfailure?.(null);
    const settle = await begin(submission, release);

    return async (answer) => {
      const { result } = answer;
      const update = result.type === "error" ? () => Promise.resolve() : answer.update;
      try {
        await (settle ? settle({ ...answer, update }) : update());
        if (result.type === "error") {
          onfailure?.(failureOf(result));
        }
      } finally {
        release();
      }
    };
  };
}

export function enhance(
  submit?: SubmitFunction,
  options: SaveOptions = {},
): Attachment<HTMLFormElement> {
  return enhanceForm(guarded(submit, options));
}
