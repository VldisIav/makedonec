"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dateLabel } from "@/features/add-campaign-task";
import { button, input } from "@/shared/ui";
import { TaskCheckbox } from "@/shared/ui/task-checkbox";

type RestEntry = {
  id: string;
  title: string;
  done: boolean;
};

type Rest = {
  start: string;
  end: string;
  entries: RestEntry[];
};

const storageKey = "makedonec:rest-camp:v1";
const dayMs = 86_400_000;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const secondary =
  "cursor-pointer rounded-xl border border-[#674835] px-4 py-2 text-sm text-[#f0c7a5] hover:bg-[#38251b]";

function isEntry(value: unknown): value is RestEntry {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "done" in value &&
    typeof value.done === "boolean"
  );
}

function readRest(): Rest | null {
  const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");

  if (
    typeof value !== "object" ||
    value === null ||
    !("start" in value) ||
    typeof value.start !== "string" ||
    !datePattern.test(value.start) ||
    !("end" in value) ||
    typeof value.end !== "string" ||
    !datePattern.test(value.end) ||
    !("entries" in value) ||
    !Array.isArray(value.entries)
  ) {
    return null;
  }

  const span = Date.parse(value.end) - Date.parse(value.start);
  if (span !== 0 && span !== dayMs) return null;

  return {
    start: value.start,
    end: value.end,
    entries: value.entries.filter(isEntry),
  };
}

export function RestCamp({ day }: { day: string }) {
  const [rest, setRest] = useState<Rest | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [duration, setDuration] = useState<1 | 2>(1);
  const [selectedStart, setSelectedStart] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setRest(readRest());
      } catch {
        setError("Не удалось прочитать сохранённый привал.");
      } finally {
        setReady(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  if (!ready) return null;

  const active = rest !== null && rest.start <= day && day <= rest.end;
  const planned = rest !== null && rest.start > day;
  const editable = active || planned;

  const start = selectedStart || day;
  const startTime = Date.parse(start);
  const canSchedule =
    datePattern.test(start) && Number.isFinite(startTime) && start >= day;

  const totalDays = rest && rest.start !== rest.end ? 2 : 1;
  const currentDay =
    active && rest
      ? Math.floor((Date.parse(day) - Date.parse(rest.start)) / dayMs) + 1
      : 1;

  const period = rest
    ? `${dateLabel(rest.start)}${totalDays === 2 ? ` — ${dateLabel(rest.end)}` : ""}`
    : "";

  function save(next: Rest) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setRest(next);
      setError("");
      return true;
    } catch {
      setError("Не удалось сохранить привал в браузере.");
      return false;
    }
  }

  function startRest() {
    if (!canSchedule) return;

    if (
      rest &&
      (editable || rest.entries.length > 0) &&
      !window.confirm(
        "Запланировать новый привал? Текущий список будет заменён.",
      )
    ) {
      return;
    }

    const end = new Date(startTime + (duration - 1) * dayMs)
      .toISOString()
      .slice(0, 10);

    if (save({ start, end, entries: [] })) {
      setSelectedStart("");
    }
  }

  function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rest || !editable) return;

    const form = event.currentTarget;
    const title = String(new FormData(form).get("title") ?? "").trim();
    if (!title) return;

    if (
      save({
        ...rest,
        entries: [
          ...rest.entries,
          { id: crypto.randomUUID(), title, done: false },
        ],
      })
    ) {
      form.reset();
    }
  }

  return (
    <section
      aria-labelledby="rest-camp-heading"
      className="space-y-4 rounded-2xl border border-[#674835] bg-[#211710] bg-[radial-gradient(ellipse_at_top_right,#513322_0%,transparent_65%)] p-5 sm:p-6"
    >
      <header>
        <p className="text-xs uppercase tracking-[.22em] text-[#d6a06f]">
          Между походами
        </p>
        <h2
          id="rest-camp-heading"
          className="mt-1 font-serif text-3xl text-[#f6e6d5]"
        >
          Привал
        </h2>
        <p className="mt-1 text-sm text-[#cfb7a4]">
          {active
            ? `День ${currentDay} из ${totalDays} · ${period}`
            : planned
              ? `Запланирован на ${period} · список можно собрать заранее`
              : "Выбери день для отдыха — поход не обязательно должен закончиться."}
        </p>
      </header>

      {!active && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm text-[#cfb7a4]">
            Начало привала
            <input
              type="date"
              min={day}
              value={start}
              onChange={(event) => setSelectedStart(event.target.value)}
              className={input}
            />
          </label>

          <label className="grid gap-1 text-sm text-[#cfb7a4]">
            Длительность
            <select
              value={duration}
              onChange={(event) =>
                setDuration(event.target.value === "2" ? 2 : 1)
              }
              className={input}
            >
              <option value="1">Один день</option>
              <option value="2">Два дня</option>
            </select>
          </label>

          <button
            type="button"
            disabled={!canSchedule}
            onClick={startRest}
            className={`${button} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {planned
              ? "Заменить запланированный привал"
              : start === day
                ? "Устроить привал сегодня"
                : "Запланировать привал"}
          </button>
        </div>
      )}
      {active && (
        <form onSubmit={addEntry} className="flex flex-wrap items-end gap-2">
          <label className="grid min-w-0 flex-1 basis-52 gap-1 text-sm text-[#cfb7a4]">
            Чем хочется заняться?
            <input
              name="title"
              maxLength={150}
              required
              placeholder="Например, пройтись без спешки"
              className={input}
            />
          </label>
          <button type="submit" className={secondary}>
            Добавить
          </button>
        </form>
      )}

      {rest && rest.entries.length > 0 && (
        <div className="space-y-2">
          {!active && (
            <h3 className="font-serif text-lg text-[#e8b684]">
              Прошлый привал · {dateLabel(rest.start)}
            </h3>
          )}
          <ol className="space-y-2">
            {rest.entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-2 rounded-xl border border-[#453227] bg-[#19130f] px-3 py-1.5"
              >
                <label className="flex min-w-0 flex-1 items-center gap-2">
                  <TaskCheckbox
                    checked={entry.done}
                    disabled={!active}
                    color="#a6c49a"
                    onChange={(event) => {
                      const done = event.target.checked;
                      save({
                        ...rest,
                        entries: rest.entries.map((item) =>
                          item.id === entry.id ? { ...item, done } : item,
                        ),
                      });
                    }}
                  />
                  <span className="[overflow-wrap:anywhere]">
                    {entry.title}
                  </span>
                </label>

                {active && (
                  <button
                    type="button"
                    aria-label={`Убрать из привала: ${entry.title}`}
                    onClick={() =>
                      save({
                        ...rest,
                        entries: rest.entries.filter(
                          (item) => item.id !== entry.id,
                        ),
                      })
                    }
                    className="shrink-0 cursor-pointer rounded-lg px-2 py-2 text-xs text-[#cfb7a4] hover:bg-[#38251b] hover:text-[#f6e6d5]"
                  >
                    Убрать
                  </button>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
