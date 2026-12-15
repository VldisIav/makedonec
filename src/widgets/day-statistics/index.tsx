"use client";

import { useEffect, useState } from "react";
import { today } from "@/entities/campaign";
import { readRitualHistory } from "@/entities/ritual";
import { panel } from "@/shared/ui";

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function DayStatistics() {
  const [history, setHistory] = useState<ReturnType<typeof readRitualHistory>>(
    {},
  );
  const [now, setNow] = useState("");
  const [ritualError, setRitualError] = useState(false);

  useEffect(() => {
    function sync() {
      setNow(today());

      try {
        setHistory(readRitualHistory());
        setRitualError(false);
      } catch {
        setHistory({});
        setRitualError(true);
      }
    }

    const initial = window.setTimeout(sync, 0);
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.clearTimeout(initial);
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const dates = [...new Set([now, ...Object.keys(history)])]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));

  return (
    <section className={panel} aria-labelledby="day-statistics-heading">
      <h2 id="day-statistics-heading" className="font-serif text-2xl">
        Ритуал по дням
      </h2>

      {ritualError ? (
        <p role="status" className="mt-3 text-sm text-red-300">
          Не удалось прочитать историю ритуала.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {dates.map((date) => {
            const ritual = history[date];
            const complete = !!ritual && ritual.checked === ritual.total;

            return (
              <li
                key={date}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[#453227] bg-[#1b1511] px-3 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`grid size-7 shrink-0 place-items-center rounded-full border ${
                      complete
                        ? "border-[#a67852] bg-[#3a261c] text-[#f4bd8e]"
                        : "border-[#674835] text-[#bda48e]"
                    }`}
                  >
                    {complete ? "✓" : ritual ? "○" : "—"}
                  </span>

                  <time dateTime={date} className="text-[#f6e6d5]">
                    {date === now
                      ? "Сегодня"
                      : dateFormat.format(new Date(`${date}T00:00:00Z`))}
                  </time>
                </div>

                <span className="text-xs tabular-nums text-[#cfb7a4]">
                  {ritual
                    ? `${complete ? "Выполнено" : "Не завершён"} · ${ritual.checked}/${ritual.total}`
                    : "Нет отметки"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
