"use client";

import { Children, cloneElement, isValidElement, useId } from "react";
import type { ReactElement, ReactNode } from "react";

import { AlertCircle } from "lucide-react";

import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { PasswordInput } from "./password-input";
import { PrefixInput } from "./prefix-input";
import { RadioGroup } from "./radio-group";
import { Select } from "./select";
import { Textarea } from "./textarea";

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-labelledby"?: string;
};

const controlTypes = new Set<unknown>([
  Input,
  Textarea,
  Select,
  Checkbox,
  RadioGroup,
  PasswordInput,
  PrefixInput,
]);

function isControl(element: ReactElement) {
  return typeof element.type === "string"
    ? ["input", "select", "textarea"].includes(element.type)
    : controlTypes.has(element.type);
}

function mergeIds(...values: Array<string | undefined>) {
  const ids = values.flatMap((value) => value?.split(/\s+/).filter(Boolean) ?? []);
  return ids.length ? Array.from(new Set(ids)).join(" ") : undefined;
}

/** Use to associate a form control with its label, hint, and validation message. */
export function Field({
  label,
  hint,
  error,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = error ? errorId : hintId;
  const items = Children.toArray(children);
  const firstControlIndex = items.findIndex((child) => isValidElement(child) && isControl(child));
  const firstControl =
    firstControlIndex >= 0 ? (items[firstControlIndex] as ReactElement<ControlProps>) : undefined;
  const controlId = firstControl?.props.id ?? `${id}-control`;

  const renderedChildren = items.map((child, index) => {
    if (index !== firstControlIndex || !isValidElement(child)) {
      return child;
    }
    const props = child.props as ControlProps;
    return cloneElement(child as ReactElement<ControlProps>, {
      id: props.id ?? controlId,
      "aria-describedby": mergeIds(props["aria-describedby"], describedBy),
      "aria-invalid": error ? true : props["aria-invalid"],
      "aria-labelledby": mergeIds(props["aria-labelledby"], labelId),
    });
  });

  return (
    <div className="grid gap-2">
      <label
        id={labelId}
        htmlFor={controlId}
        className="label-caps text-[13px] font-semibold text-ink"
      >
        {label}
        {optional && (
          <span className="ml-1 font-normal normal-case tracking-normal text-muted">
            (optional)
          </span>
        )}
      </label>
      {renderedChildren}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-[13px] text-danger" role="alert">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
