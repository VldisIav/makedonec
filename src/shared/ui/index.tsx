import type { ReactNode } from "react";
export function Heading({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <header className="mb-8">
      <p className="mb-2 text-xs uppercase tracking-[.25em] text-accent">
        {label}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl">{children}</h1>
    </header>
  );
}
export const panel =
  "rounded-xl border border-stone-800 bg-[#191310] p-5 sm:p-6";
export const button =
  "rounded-lg bg-accent px-4 py-2 font-semibold text-[#100d0c] hover:bg-accent-hover disabled:bg-accent-disabled disabled:cursor-not-allowed";
export const input =
  "min-w-0 rounded-lg border border-stone-700 bg-[#100d0c] px-3 py-2 text-stone-100 focus:border-accent focus:outline-none";
