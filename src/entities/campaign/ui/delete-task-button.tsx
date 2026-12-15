"use client";

import { useId, useRef } from "react";

export function DeleteTaskButton({
  title,
  onConfirm,
  className = "cursor-pointer text-red-300 hover:text-red-200",
}: {
  title: string;
  onConfirm: () => void;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <button
        type="button"
        aria-label={`Удалить задачу: ${title}`}
        aria-haspopup="dialog"
        className={className}
        onClick={() => {
          dialog.current?.showModal();
          keepButton.current?.focus();
        }}
      >
        Удалить
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#92633d] bg-[#211710] p-0 text-[#f6e6d5] shadow-2xl backdrop:bg-black/75"
      >
        <div className="bg-[radial-gradient(ellipse_at_top_right,#563522_0%,transparent_70%)] p-6">
          <p className="text-xs uppercase tracking-[.22em] text-[#d6a06f]">
            Журнал кампании
          </p>
          <h2 id={titleId} className="mt-2 font-serif text-3xl">
            Вычеркнуть из журнала?
          </h2>

          <div id={descriptionId} className="mt-4 space-y-3">
            <p className="rounded-lg border border-[#674835] bg-[#1b1511] px-3 py-2 [overflow-wrap:anywhere]">
              «{title}»
            </p>
            <p className="text-sm text-[#cfb7a4]">
              Задача будет удалена из похода. Отменить удаление нельзя.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              ref={keepButton}
              type="button"
              className="cursor-pointer rounded-xl border border-[#92633d] px-4 py-2 text-sm text-[#f4bd8e] hover:bg-[#38251b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a06f]"
              onClick={() => dialog.current?.close()}
            >
              Оставить
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-[#a95e50] bg-[#592b25] px-4 py-2 text-sm text-[#ffd8ce] hover:bg-[#71372e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2968b]"
              onClick={() => {
                dialog.current?.close();
                onConfirm();
              }}
            >
              Удалить задачу
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
