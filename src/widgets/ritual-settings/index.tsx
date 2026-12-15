"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  readRitualTemplate,
  saveRitualTemplate,
  type RitualItem,
} from "@/entities/ritual";
import { button, input, panel } from "@/shared/ui";

export function RitualSettings() {
  const [items, setItems] = useState<RitualItem[] | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setItems(readRitualTemplate());
      } catch {
        setError(true);
        setMessage("Не удалось загрузить шаблон.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function update(next: RitualItem[]) {
    setItems(next);
    setMessage("");
    setError(false);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items) return;

    const next = items.map((item) => ({ ...item, title: item.title.trim() }));

    if (next.some((item) => !item.title)) {
      setError(true);
      setMessage("Заполни пустые пункты или убери их из списка.");
      return;
    }

    try {
      saveRitualTemplate(next);
      update(next);
      setMessage("Шаблон сохранён.");
    } catch {
      setError(true);
      setMessage("Не удалось сохранить шаблон в браузере.");
    }
  }

  return (
    <details className={`${panel} text-[#f6e6d5]`}>
      <summary className="cursor-pointer font-serif text-2xl text-[#e8b684]">
        Настроить утренний ритуал
      </summary>

      <p className="mt-2 text-sm text-[#cfb7a4]">
        Этот список повторяется каждый день. Если сегодняшний ритуал уже
        открывали, изменения появятся завтра.
      </p>

      {items && (
        <form onSubmit={save} className="mt-4 space-y-3">
          <ol className="space-y-2">
            {items.map((item, index) => (
              <li key={item.id} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-5 shrink-0 text-xs text-[#d6a06f]"
                >
                  {index + 1}.
                </span>
                <input
                  aria-label={`Пункт ритуала ${index + 1}`}
                  placeholder="Например, сделать растяжку"
                  className={`${input} min-w-0 flex-1`}
                  maxLength={120}
                  value={item.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    update(
                      items.map((row) =>
                        row.id === item.id ? { ...row, title } : row,
                      ),
                    );
                  }}
                />
                <button
                  type="button"
                  aria-label={`Убрать пункт ${index + 1}`}
                  onClick={() =>
                    update(items.filter((row) => row.id !== item.id))
                  }
                  className="shrink-0 cursor-pointer rounded-lg px-2 py-2 text-xs text-[#cfb7a4] hover:bg-[#38251b]"
                >
                  Убрать
                </button>
              </li>
            ))}
          </ol>

          {items.length === 0 && (
            <p className="text-sm text-[#cfb7a4]">
              В шаблоне пока нет пунктов.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                update([...items, { id: crypto.randomUUID(), title: "" }])
              }
              className="cursor-pointer rounded-xl border border-[#674835] px-4 py-2 text-sm text-[#f4bd8e] hover:bg-[#38251b]"
            >
              + Добавить пункт
            </button>
            <button type="submit" className={button}>
              Сохранить шаблон
            </button>
          </div>
        </form>
      )}

      <p
        role={error ? "alert" : "status"}
        className="mt-2 text-sm text-[#e8b684]"
      >
        {message}
      </p>
    </details>
  );
}
