import type { ComponentProps, CSSProperties } from "react";

type Props = Omit<ComponentProps<"input">, "type" | "className"> & {
  color: string;
};

export function TaskCheckbox({ color, ...props }: Props) {
  return (
    <span
      className="relative inline-grid size-11 shrink-0 place-items-center"
      style={{ "--task-color": color } as CSSProperties}
    >
      <input
        {...props}
        type="checkbox"
        className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0
                   disabled:cursor-not-allowed"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none grid size-7 place-items-center rounded-[9px]
                   border border-[#8a6249] bg-[#261a14] text-transparent
                   shadow-[inset_0_1px_0_#ffffff12]
                   motion-safe:transition-[background-color,border-color,box-shadow,scale]
                   motion-safe:duration-150
                   peer-hover:border-[var(--task-color)]
                   peer-active:scale-90
                   peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--task-color)]
                   peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#1d1510]
                   peer-checked:border-[var(--task-color)]
                   peer-checked:bg-[#38251b] peer-checked:text-[var(--task-color)]
                   peer-checked:shadow-[0_0_12px_color-mix(in_srgb,var(--task-color)_30%,transparent)]
                   peer-disabled:opacity-70"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="size-5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.5 10.5 14 4l3-1-1 3-6.5 6.5Z" fill="currentColor" />
          <path d="m6 9 5 5M8.5 11.5 4 16m-1-1 2 2" />
        </svg>
      </span>
    </span>
  );
}
