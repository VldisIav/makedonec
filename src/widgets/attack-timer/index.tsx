"use client";

import { useEffect, useState } from "react";

type Session = {
  id: string;
  endedAt: number;
  elapsedMs: number;
};

type AttackLog = {
  active: {
    startedAt: number | null;
    elapsedMs: number;
  } | null;
  sessions: Session[];
};

const key = "makedonec:attack-log:v1";
const legacyKey = "makedonec:attack-timer:v1";
const empty: AttackLog = { active: null, sessions: [] };

const action =
  "cursor-pointer rounded-xl border border-[#674835] px-4 py-2 text-sm text-[#f4bd8e] hover:bg-[#38251b] disabled:cursor-not-allowed disabled:opacity-50";

function readLog(): AttackLog {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const saved = JSON.parse(raw) as AttackLog | null;
      if (saved && Array.isArray(saved.sessions)) return saved;
    }

    const legacy = JSON.parse(localStorage.getItem(legacyKey) ?? "null");
    if (typeof legacy?.startedAt === "number") {
      return {
        active: { startedAt: legacy.startedAt, elapsedMs: 0 },
        sessions: [],
      };
    }
  } catch {
    // Если запись недоступна, открываем пустой журнал.
  }

  return empty;
}

function useAttackLog() {
  const [log, setLog] = useState<AttackLog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setLog(readLog());
    const initial = window.setTimeout(sync, 0);

    function syncOtherTab(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }

    window.addEventListener(key, sync);
    window.addEventListener("storage", syncOtherTab);

    return () => {
      window.clearTimeout(initial);
      window.removeEventListener(key, sync);
      window.removeEventListener("storage", syncOtherTab);
    };
  }, []);

  function save(next: AttackLog) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setLog(next);
      setError("");
      window.dispatchEvent(new Event(key));
    } catch {
      setError("Не удалось сохранить время в браузере. Попробуй ещё раз.");
    }
  }

  return { log, save, error };
}

function parts(ms: number) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}

function clock(ms: number) {
  return parts(ms)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

function duration(ms: number) {
  const [hours, minutes, seconds] = parts(ms);
  return [
    hours ? `${hours} ч` : "",
    minutes ? `${minutes} мин` : "",
    `${seconds} сек`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function AttackTimer() {
  const { log, save, error } = useAttackLog();
  const [now, setNow] = useState(0);
  const active = log?.active;
  const startedAt = active?.startedAt ?? null;

  useEffect(() => {
    if (startedAt === null) return;

    const update = () => setNow(Date.now());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 250);

    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [startedAt]);

  const elapsed =
    (active?.elapsedMs ?? 0) +
    (startedAt === null ? 0 : Math.max(0, now - startedAt));

  function update(kind: "start" | "pause" | "resume" | "finish") {
    if (!log) return;

    // Берём последнее сохранённое состояние, в том числе из другой вкладки.
    const latest = readLog();
    const current = latest.active;
    const time = Date.now();

    if (kind === "start") {
      if (current) return;
      setNow(time);
      save({ ...latest, active: { startedAt: time, elapsedMs: 0 } });
      return;
    }

    if (!current) return;

    const elapsedMs =
      current.elapsedMs +
      (current.startedAt === null ? 0 : Math.max(0, time - current.startedAt));

    if (kind === "pause" && current.startedAt !== null) {
      save({ ...latest, active: { startedAt: null, elapsedMs } });
    }

    if (kind === "resume" && current.startedAt === null) {
      setNow(time);
      save({ ...latest, active: { startedAt: time, elapsedMs } });
    }

    if (kind === "finish") {
      save({
        active: null,
        sessions: [
          { id: crypto.randomUUID(), endedAt: time, elapsedMs },
          ...latest.sessions,
        ],
      });
    }
  }

  return (
    <section
      aria-label="Секундомер атаки"
      className="space-y-3 rounded-2xl border border-[#674835] bg-[#211710] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-xl border border-[#674835] bg-[#302017] text-[#e8b684]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <path d="M6 15 17 4l3-1-1 3L8 17M5 14l5 5M7 17l-4 4m0-2 2 2" />
              <path d="m9 10-4-4-1-3 3 1 4 4m3 5 4 4m-4 2 5-5m-2 3 4 4m-2 0 2-2" />
            </svg>
          </span>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#d6a06f]">
              {startedAt !== null
                ? "Атака идёт"
                : active
                  ? "На паузе"
                  : "Секундомер"}
            </p>
            <p
              role="timer"
              className="font-mono text-2xl tabular-nums text-[#f6e6d5]"
            >
              {clock(elapsed)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {active ? (
            <>
              <button
                type="button"
                className={action}
                onClick={() => update(startedAt === null ? "resume" : "pause")}
              >
                {startedAt === null ? "Продолжить" : "Пауза"}
              </button>
              <button
                type="button"
                className={`${action} bg-[#38251b]`}
                onClick={() => update("finish")}
              >
                Завершить атаку
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={!log}
              className={`${action} bg-[#38251b]`}
              onClick={() => update("start")}
            >
              Вступить в атаку
            </button>
          )}
        </div>
      </div>

      {log && !active && log.sessions[0] && (
        <p className="text-sm text-[#cfb7a4]">
          В журнале профиля · Последняя атака:{" "}
          {duration(log.sessions[0].elapsedMs)}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}

const dayFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
});

export function AttackHistory() {
  const { log } = useAttackLog();

  if (!log) return null;

  // eslint-disable-next-line react-hooks/purity
  const todayLabel = dayFormat.format(Date.now());
  const groups = new Map<string, Session[]>();

  for (const session of log.sessions) {
    const date = dayFormat.format(session.endedAt);
    const list = groups.get(date);
    if (list) list.push(session);
    else groups.set(date, [session]);
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#674835] bg-[#211710] p-5">
      <div>
        <h2 className="mt-1 font-serif text-2xl text-[#f6e6d5]">Журнал атак</h2>
      </div>

      {groups.size === 0 ? (
        <p className="text-sm text-[#cfb7a4]">
          Заверши первую атаку — её время появится здесь.
        </p>
      ) : (
        <div className="divide-y divide-[#453227]">
          {[...groups].map(([date, sessions]) => {
            const total = sessions.reduce(
              (sum, item) => sum + item.elapsedMs,
              0,
            );

            return (
              <details key={date} open={date === todayLabel} className="py-3">
                <summary className="cursor-pointer text-sm text-[#e8b684]">
                  {date === todayLabel ? "Сегодня" : date}
                  {" · "}
                  {duration(total)}
                  {" · Сессий: "}
                  {sessions.length}
                </summary>

                <ul className="mt-2 space-y-1 pl-4 text-sm text-[#cfb7a4]">
                  {sessions.map((session) => (
                    <li key={session.id} className="flex justify-between gap-3">
                      <span>
                        Завершена в {timeFormat.format(session.endedAt)}
                      </span>
                      <span className="tabular-nums">
                        {duration(session.elapsedMs)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
