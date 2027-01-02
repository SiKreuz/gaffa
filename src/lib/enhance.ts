// oxlint-disable-next-line no-restricted-imports -- the one place that wraps it (ADR-0054)
import { enhance as enhanceForm } from "$app/forms";
import type { ActionResult, SubmitFunction } from "$app/forms";
import { tick } from "svelte";
import type { Attachment } from "svelte/attachments";

export type SaveFailure = { reason: string | null };

export type SaveOptions = {
  repeat?: boolean;
  onfailure?: ((failure: SaveFailure | null) => void) | null;
};

type GuardOptions = {
  repeat?: boolean;
  onfailure?: (failure: SaveFailure | null, form: HTMLFormElement) => void;
};

type Submission = Parameters<SubmitFunction>[0];

const saving = new WeakSet<HTMLFormElement>();

function failureOf({ status, error }: Extract<ActionResult, { type: "error" }>): SaveFailure {
  return { reason: status !== undefined && status < 500 ? error.message : null };
}

export function guarded(
  submit: SubmitFunction | undefined,
  { repeat = false, onfailure }: GuardOptions,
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
    onfailure?.(null, formElement);
    const settle = await begin(submission, release);

    return async (answer) => {
      const { result } = answer;
      const update = result.type === "error" ? () => Promise.resolve() : answer.update;
      try {
        await (settle ? settle({ ...answer, update }) : update());
        if (result.type === "error") {
          onfailure?.(failureOf(result), formElement);
        }
      } finally {
        release();
      }
    };
  };
}

export class NotSavedEvent extends Event {
  static readonly type = "notsaved";

  readonly failure: SaveFailure;

  constructor(failure: SaveFailure) {
    super(NotSavedEvent.type);
    this.failure = failure;
  }
}

function announce(failure: SaveFailure | null) {
  if (failure) {
    document.dispatchEvent(new NotSavedEvent(failure));
  }
}

function isShown(form: HTMLFormElement): boolean {
  return form.isConnected && form.closest("dialog:not([open])") === null;
}

function keepingFocus(submit: SubmitFunction | undefined): SubmitFunction {
  return async (submission) => {
    const { activeElement } = document;
    const settle = await submit?.(submission);
    return async (answer) => {
      await (settle ? settle(answer) : answer.update());
      await tick();
      const refused = answer.result.type === "error" || answer.result.type === "failure";
      if (
        refused &&
        document.activeElement === document.body &&
        activeElement instanceof HTMLElement
      ) {
        activeElement.focus();
      }
    };
  };
}

export function enhance(
  submit?: SubmitFunction,
  { repeat, onfailure = announce }: SaveOptions = {},
): Attachment<HTMLFormElement> {
  return enhanceForm(
    guarded(keepingFocus(submit), {
      repeat,
      onfailure(failure, form) {
        const report = failure === null || isShown(form) ? onfailure : announce;
        report?.(failure);
      },
    }),
  );
}
