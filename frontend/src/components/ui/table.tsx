"use client";

import type { ComponentPropsWithoutRef } from "react";

import { cn } from "./cn";

/** Use for tabular data; below 640px, page implementations should stack rows instead. */
export function Table({
  className,
  wrapperClassName,
  children,
  ...props
}: ComponentPropsWithoutRef<"table"> & { wrapperClassName?: string }) {
  return (
    <div
      data-reveal=""
      className={cn(
        "overflow-x-auto rounded-[22px] border border-border/70 bg-white shadow-card",
        "[&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-surface/70",
        wrapperClassName,
      )}
    >
      <table className={cn("w-full border-collapse", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

/** Use to group column headings at the top of a data table. */
export function TableHead({ className, ...props }: ComponentPropsWithoutRef<"thead">) {
  return <thead className={className} {...props} />;
}

/** Use to group related cells into one data-table row. */
export function TableRow({ className, ...props }: ComponentPropsWithoutRef<"tr">) {
  return <tr className={cn("border-b border-border/60 last:border-b-0", className)} {...props} />;
}

/** Use to label a data-table column. */
export function TableHeaderCell({ className, ...props }: ComponentPropsWithoutRef<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-border/70 bg-surface px-4 py-3.5 text-left label-caps text-[10.5px] text-muted",
        className,
      )}
      {...props}
    />
  );
}

/** Use to present one value in a data-table row. */
export function TableCell({ className, ...props }: ComponentPropsWithoutRef<"td">) {
  return <td className={cn("px-4 py-3.5 text-sm", className)} {...props} />;
}
