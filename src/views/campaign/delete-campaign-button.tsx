"use client";

import { useId, useRef } from "react";

export function DeleteCampaignButton({
  name,
  onConfirm,
  className,
}: {
  name: string;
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
        aria-label={`Удалить поход: ${name}`}
        aria-haspopup="dialog"
        className={className}
        onClick={() => {
          dialog.current?.showModal();
          keepButton.current?.focus();
        }}
      >
        Удалить поход
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;

          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          ) {
            event.currentTarget.close();
          }
        }}
        className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-[#92633d] bg-[#1d1510] p-0 text-[#f6e6d5] shadow-2xl backdrop:bg-black/75"
      >
        <header className="relative border-b border-[#674835] bg-[radial-gradient(ellipse_at_top_right,#563522_0%,transparent_70%)] p-6 pr-16 sm:p-8 sm:pr-20">
          <form method="dialog" className="absolute top-4 right-4">
            <button
              type="submit"
              aria-label="Закрыть удаление похода"
              className="grid size-10 cursor-pointer place-items-center rounded-xl border border-[#674835] text-xl text-[#e8b684] hover:bg-[#38251b] focus-visible:outline-2 focus-visible:outline-[#d6a06f]"
            >
              ×
            </button>
          </form>

          <p className="text-xs uppercase tracking-[.24em] text-[#d6a06f]">
            Журнал кампании
          </p>
          <h2 id={titleId} className="mt-2 font-serif text-3xl sm:text-4xl">
            Удалить поход?
          </h2>
          <p className="mt-2 text-sm text-[#cfb7a4]">
            Это действие нельзя отменить.
          </p>
        </header>

        <div className="space-y-5 p-6 sm:p-8">
          <div id={descriptionId} className="space-y-3">
            <p className="rounded-xl border border-[#674835] bg-[#1b1511] px-4 py-3 font-serif text-xl text-[#f4bd8e] [overflow-wrap:anywhere]">
              «{name}»
            </p>
            <p className="text-sm text-[#cfb7a4]">
              Поход, его задачи и история будут удалены из журнала
              безвозвратно.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              ref={keepButton}
              type="submit"
              className="cursor-pointer rounded-xl border border-[#92633d] px-5 py-2.5 text-sm text-[#f4bd8e] hover:bg-[#38251b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a06f]"
            >
              Оставить
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-[#a95e50] bg-[#592b25] px-5 py-2.5 text-sm text-[#ffd8ce] hover:bg-[#71372e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2968b]"
              onClick={() => {
                dialog.current?.close();
                onConfirm();
              }}
            >
              Удалить поход
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
