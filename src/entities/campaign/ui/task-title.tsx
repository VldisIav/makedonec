import type { ReactNode } from "react";

export function TaskTitle({
  title,
  done,
  onRename,
}: {
  title: string;
  done: boolean;
  onRename?: () => void;
}) {
  const titleClass = `min-w-0 [overflow-wrap:anywhere] ${
    done ? "line-through decoration-current/50" : ""
  }`;

  return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
      {onRename ? (
        <button
          type="button"
          onClick={onRename}
          className={`${titleClass} cursor-pointer text-left hover:text-[#f4bd8e]`}
        >
          {title}
        </button>
      ) : (
        <span className={titleClass}>{title}</span>
      )}

      {done && <TaskDoneStamp />}
    </span>
  );
}

export function TaskDoneStamp(): ReactNode {
  return (
    <span className="inline-block shrink-0 -rotate-2 rounded border border-current px-2 py-0.5 text-[10px] uppercase tracking-widest">
      Выполнено
    </span>
  );
}
