"use client";

import { useEffect, useRef, useState } from "react";
import { TaskCheckbox } from "@/shared/ui/task-checkbox";
import { readRitualDay, RitualItem, saveRitualDay } from "@/entities/ritual";

export function DailyRitual({ day }: { day: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ritual, setRitual] = useState<RitualItem[]>([]);
  const [checked, setChecked] = useState<string[] | null>(null);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    function sync() {
      try {
        const saved = readRitualDay(day);
        setRitual(saved.items);
        setChecked(saved.checked);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }

    const timer = window.setTimeout(sync, 0);
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
    };
  }, [day]);

  const count = checked?.length ?? 0;
  const complete = ritual.length > 0 && count === ritual.length;

  function openRitual() {
    try {
      const saved = readRitualDay(day);

      if (!saved.frozen && saved.items.length > 0) {
        saveRitualDay(day, saved.items, saved.checked);
      }

      setRitual(saved.items);
      setChecked(saved.checked);
      setStorageError(false);

      if (saved.items.length > 0) dialog.current?.showModal();
    } catch {
      setStorageError(true);
    }
  }

  function toggle(id: string) {
    try {
      const saved = readRitualDay(day);
      if (!saved.items.some((item) => item.id === id)) return;

      const next = saved.checked.includes(id)
        ? saved.checked.filter((item) => item !== id)
        : [...saved.checked, id];

      saveRitualDay(day, saved.items, next);
      setChecked(next);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <section
      className={`rounded-2xl border p-4 ${
        complete
          ? "border-[#674835] bg-[#1b1511]"
          : "border-[#453227] bg-[#211710]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#d6a06f]">
            Daily Quest
          </p>
          <h2 className="mt-1 font-serif text-2xl text-[#f6e6d5]">
            Утренний ритуал
          </h2>
          <p className="mt-1 text-sm tabular-nums text-[#cfb7a4]">
            {checked === null
              ? "Загружаем список…"
              : ritual.length === 0
                ? "В шаблоне пока нет пунктов."
                : complete
                  ? "Ритуал завершён"
                  : `${count} из ${ritual.length}`}{" "}
          </p>
        </div>

        {complete ? (
          <button
            type="button"
            aria-label="Ритуал выполнен — посмотреть список"
            aria-haspopup="dialog"
            onClick={openRitual}
            className="cursor-pointer -rotate-3 rounded-md border border-[#a67852] px-3 py-1.5 text-xs uppercase tracking-[.18em] text-[#d6a06f] hover:bg-[#302017] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6a06f]"
          >
            Выполнено
          </button>
        ) : (
          <button
            type="button"
            disabled={checked === null || ritual.length === 0}
            onClick={() => dialog.current?.showModal()}
            className="cursor-pointer rounded-xl border border-[#92633d] px-4 py-2 text-sm text-[#f4bd8e] hover:bg-[#38251b] disabled:opacity-50"
          >
            {checked === null
              ? "Загрузка…"
              : ritual.length === 0
                ? "Настрой в профиле"
                : count
                  ? "Продолжить"
                  : "Начать ритуал"}{" "}
          </button>
        )}
      </div>

      {storageError && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          Не удалось прочитать или сохранить ритуал в браузере.
        </p>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="daily-ritual-title"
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
        className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-[#92633d] bg-[#1d1510] p-0 text-[#f6e6d5] shadow-2xl backdrop:bg-black/75"
      >
        <header className="relative border-b border-[#674835] bg-[radial-gradient(ellipse_at_top_right,#563522_0%,transparent_70%)] p-6 pr-16 sm:p-8 sm:pr-20">
          <form method="dialog" className="absolute top-4 right-4">
            <button
              type="submit"
              aria-label="Закрыть ритуал"
              className="grid size-10 cursor-pointer place-items-center rounded-xl border border-[#674835] text-xl text-[#e8b684] hover:bg-[#38251b] focus-visible:outline-2 focus-visible:outline-[#d6a06f]"
            >
              ×
            </button>
          </form>

          <p className="text-xs uppercase tracking-[.24em] text-[#d6a06f]">
            Daily Quest · Перед началом дня
          </p>
          <h3
            id="daily-ritual-title"
            className="mt-2 font-serif text-3xl sm:text-4xl"
          >
            Утренний ритуал
          </h3>
          <p className="mt-2 text-sm text-[#cfb7a4]">
            Сначала позаботься о себе. Поход подождёт.
          </p>
        </header>

        <div className="space-y-5 p-6 sm:p-8">
          <div>
            <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-[#cfb7a4]">Прогресс ритуала</span>
              <span role="status" className="tabular-nums text-[#e8b684]">
                {complete ? "Ритуал завершён" : `${count} из ${ritual.length}`}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="h-1.5 overflow-hidden rounded-full bg-[#493126]"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-[#92633d] to-[#edbf91] motion-safe:transition-[width]"
                style={{
                  width: `${ritual.length ? (count / ritual.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <ol className="grid gap-2">
            {ritual.map(({ id, title }, index) => {
              const done = checked?.includes(id) ?? false;

              return (
                <li key={id}>
                  <label
                    className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 ${
                      done
                        ? "border-[#92633d] bg-[#302017]"
                        : "border-[#453227] bg-[#241a14] hover:border-[#674835]"
                    }`}
                  >
                    <TaskCheckbox
                      checked={done}
                      onChange={() => toggle(id)}
                      color="#d6a06f"
                    />
                    <span
                      aria-hidden="true"
                      className="text-xs tabular-nums text-[#bda48e]"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {title}
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
          {complete && (
            <div className="rounded-xl border border-[#92633d] bg-[#302017] p-4 text-center">
              <p className="font-serif text-xl text-[#f4bd8e]">
                На сегодня ритуал выполнен
              </p>
              <p className="mt-1 text-sm text-[#cfb7a4]">
                Завтра откроется новый список.
              </p>
            </div>
          )}

          {storageError && (
            <p role="alert" className="text-sm text-red-300">
              Не удалось сохранить отметки в браузере.
            </p>
          )}

          <form method="dialog" className="flex justify-end">
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-[#92633d] bg-[#38251b] px-5 py-2.5 text-sm text-[#f4bd8e] hover:bg-[#483024]"
            >
              {complete ? "Завершить ритуал" : "Вернуться в журнал"}
            </button>
          </form>
        </div>
      </dialog>
    </section>
  );
}
