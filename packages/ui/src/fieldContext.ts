import { createContext } from "svelte";

export type FieldContext = {
  readonly id: string;
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
};

type ControlAttributes = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: "true";
};

const [getFieldContext, setFieldContext, hasFieldContext] = createContext<FieldContext>();

export { setFieldContext };

export function useField(): FieldContext | undefined {
  return hasFieldContext() ? getFieldContext() : undefined;
}

export function controlAttributes(field: FieldContext | undefined): ControlAttributes {
  if (field === undefined) {
    return {};
  }
  return {
    id: field.id,
    "aria-describedby": field.describedBy,
    "aria-invalid": field.invalid ? "true" : undefined,
  };
}
