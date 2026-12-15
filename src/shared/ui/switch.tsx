"use client";
import * as R from "@radix-ui/react-switch";
import { useId, type ComponentProps } from "react";
export function Switch({
  label,
  ...props
}: Omit<ComponentProps<typeof R.Root>, "id" | "children" | "className"> & {
  label: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#e4cdbb]"
    >
      <R.Root
        {...props}
        id={id}
        className="h-6 w-11 shrink-0 rounded-full border border-[#77553c] bg-[#32241a] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#d6a06f] data-[state=checked]:bg-[#d6a06f]"
      >
        <R.Thumb className="block size-4 translate-x-1 rounded-full bg-[#f4e2d3] shadow transition-transform data-[state=checked]:translate-x-6 data-[state=checked]:bg-[#241810]" />
      </R.Root>
      {label}
    </label>
  );
}
