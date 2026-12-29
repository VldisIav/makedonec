"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { days, getDefaultCompletionDay, isTaskPlannedForDay, today } from "@/entities/campaign";
import { change, edit, useCampaigns } from "@/features/manage-expeditions";
import { AddCampaignTask, dateLabel } from "@/features/add-campaign-task";
import { button, input, panel } from "@/shared/ui";
import { Select } from "@/shared/ui/select";
import { TaskGroups } from "./task-groups";

import { getTaskNumbers } from "./task-numbers";
import { CampaignArchive } from "./campaign-archive";
import { DeleteCampaignButton } from "./delete-campaign-button";
import { campaignCovers, isCampaignCoverId } from "@/entities/campaign/covers";
import { DailyRitual } from "@/widgets/daily-ritual";
import quotes from "./quotes.json";
const secondary =
  "rounded-xl border border-[#674835] px-4 py-2.5 text-sm text-[#f0c7a5] hover:bg-[#35241a]";
const ACTIVE_CAMPAIGN_KEY = "makedonec:active-campaign:v1";

function readActiveCampaignId() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(ACTIVE_CAMPAIGN_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveActiveCampaignId(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_CAMPAIGN_KEY, id);
  } catch {
    // Хранилище недоступно — работаем без сохранения выбора.
  }
}

function clearActiveCampaignId() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_CAMPAIGN_KEY);
  } catch {
    // Хранилище недоступно — очищать нечего.
  }
}

export function Campaign() {
  const items = useCampaigns();
  const [now, setNow] = useState("");
  const [id, setId] = useState(readActiveCampaignId);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [dayFlash, setDayFlash] = useState<{
    campaignId: string;
    day: string;
  } | null>(null);
  const [stampCampaignId, setStampCampaignId] = useState<string | null>(null);

  useEffect(() => {
    if (!dayFlash) return;

    const timer = window.setTimeout(() => setDayFlash(null), 1300);
    return () => window.clearTimeout(timer);
  }, [dayFlash]);

  useEffect(() => {
    const sync = () => setNow(today());
    const first = window.setTimeout(sync, 0);
    const timer = window.setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, []);
  if (!now) return <p>Загружаем журнал…</p>;
  const dayNumber = Math.floor(Date.parse(`${now}T00:00:00Z`) / 86_400_000);
  const quote = quotes[dayNumber % quotes.length] ?? "Always day one!";
  const archived = items.filter((item) => item.end < now);
  const selectable = items.filter((item) => item.end >= now);

  const c =
    selectable.find((item) => item.id === id) ??
    selectable.find((item) => item.start <= now) ??
    selectable[0];
  const dates = c ? days(c.start, c.end) : [];
  const index = dates.indexOf(now);
  const closed = !!c && c.end < now;
  const tasks = (c?.tasks ?? []).filter((t) => !("waiting" in t && t.waiting));
  const done = tasks.filter((t) => t.done).length;
  const todayTasks = tasks.filter((task) => isTaskPlannedForDay(task, now));
  const olderDays = dates.filter((day) => day < now).reverse();

  const taskNumbers = getTaskNumbers(tasks, dates, now);
  const todayComplete =
    todayTasks.length > 0 && todayTasks.every((task) => task.done);

  const showDayFlash =
    todayComplete && dayFlash?.campaignId === c?.id && dayFlash?.day === now;

  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const rawCoverId = f.get("coverId");
    const coverId = isCampaignCoverId(rawCoverId) ? rawCoverId : "dawn";
    const name = String(f.get("name") ?? "").trim(),
      start = String(f.get("start") ?? ""),
      end = String(f.get("end") ?? "");
    if (
      !name ||
      !start ||
      !end ||
      end < start ||
      Date.parse(end) - Date.parse(start) > 365 * 86400000
    ) {
      setError("Укажи название и корректный период до 366 дней.");
      return;
    }
    const next = crypto.randomUUID();
    change((xs) => [
      { id: next, name, start, end, approved: false, tasks: [], coverId },
      ...xs,
    ]);
    setId(next);
    saveActiveCampaignId(next);
    setCreating(false);
    setError("");
  }
  function removeCampaign(target: { id: string; name: string }) {
    change((xs) => xs.filter((x) => x.id !== target.id));

    if (target.id === id || readActiveCampaignId() === target.id) {
      const remaining = items.filter(
        (x) => x.id !== target.id && x.end >= now,
      );
      const next =
        remaining.find((x) => x.start <= now) ?? remaining[0];

      if (next) {
        setId(next.id);
        saveActiveCampaignId(next.id);
      } else {
        setId("");
        clearActiveCampaignId();
      }
    }
  }

  function removeTask(taskId: string) {
    if (!c || c.end < today()) return;

    edit(c.id, (campaign) => ({
      ...campaign,
      tasks: campaign.tasks.filter((task) => task.id !== taskId),
    }));
  }

  function toggle(taskId: string, value: boolean) {
    if (!c || c.end < today()) return;

    const isLastTaskToday =
      value &&
      todayTasks.some((task) => task.id === taskId && !task.done) &&
      todayTasks.every((task) => task.id === taskId || task.done);
    edit(c.id, (campaign) => ({
      ...campaign,
      tasks: campaign.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              done: value,
              completedOn: value
                ? (task.completedOn ?? getDefaultCompletionDay(task))
                : undefined,
            }
          : task,
      ),
    }));

    if (isLastTaskToday) {
      setDayFlash({ campaignId: c.id, day: now });
    } else if (!value && todayTasks.some((task) => task.id === taskId)) {
      setDayFlash(null);
    }
  }
  return (
    <div className="space-y-6">
      <header className="grid gap-5 rounded-2xl border border-[#453227] bg-[#201711] bg-[radial-gradient(ellipse_at_top_right,#583420_0%,transparent_65%)] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#dfb694]">
            Журнал кампании
          </p>
          {c && (
            <div className="flex flex-wrap items-center gap-2">
              <DeleteCampaignButton
                name={c.name}
                onConfirm={() => removeCampaign(c)}
                className={secondary}
              />
              <button
                type="button"
                className={secondary}
                aria-expanded={creating}
                onClick={() => {
                  setCreating((v) => !v);
                  setError("");
                }}
              >
                {creating ? "Закрыть форму" : "+ Новый поход"}
              </button>
            </div>
          )}
        </div>
        <div>
          <h1 className="font-serif text-4xl text-[#f6e6d5] [overflow-wrap:anywhere] sm:text-5xl">
            {c ? (
              <Link
                className="hover:text-[#f4bd8e] hover:underline"
                href={`/campaigns/${c.id}`}
              >
                {c.name}
              </Link>
            ) : (
              "Походы"
            )}
          </h1>
          {c && (
            <p className="mt-2 text-sm text-[#cfb7a4]">
              {closed
                ? "Завершён"
                : index < 0
                  ? "Запланирован"
                  : `День ${index + 1} из ${dates.length}`}{" "}
              · {dateLabel(c.start)} — {dateLabel(c.end)}
            </p>
          )}
        </div>
        {c && (
          <div>
            <div className="mb-2 flex justify-between text-sm text-[#e6ceba]">
              <span>Прогресс похода</span>
              <span>
                {done} из {tasks.length}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-[#493126]"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-[#ff621d] to-[#e8b684] transition-[width]"
                style={{
                  width: `${tasks.length ? (done / tasks.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        )}
        {c && selectable.length > 1 && (
          <div className="max-w-xs">
            <Select
              label="Выбрать поход"
              value={c.id}
              onChange={(nextId) => {
                setId(nextId);
                saveActiveCampaignId(nextId);
              }}
              options={selectable.map((x) => ({
                value: x.id,
                label: x.name,
              }))}
            />
          </div>
        )}
      </header>
      <DailyRitual key={now} day={now} />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#453227] bg-[#1b1511] px-4 py-3">
        <span className="font-serif text-lg text-[#cfb7a4]">Привал</span>
        <span className="text-xs text-[#bda48e]">На доработке</span>
      </div>
      {(creating || !c) && (
        <form
          onSubmit={create}
          className={`${panel} flex flex-wrap items-end gap-3`}
        >
          <label className="grow text-sm">
            Название
            <input
              name="name"
              required
              maxLength={100}
              placeholder="Взятие Галикарнаса"
              className={`${input} mt-1 block w-full`}
            />
          </label>
          <label className="text-sm">
            Начало
            <input
              name="start"
              type="date"
              required
              className={`${input} mt-1 block`}
            />
          </label>
          <label className="text-sm">
            Конец
            <input
              name="end"
              type="date"
              required
              className={`${input} mt-1 block`}
            />
          </label>
          <label className="text-sm">
            Обложка
            <select
              name="coverId"
              defaultValue="dawn"
              className={`${input} mt-1 block`}
            >
              {Object.entries(campaignCovers).map(([id, cover]) => (
                <option key={id} value={id}>
                  {cover.label}
                </option>
              ))}
            </select>
          </label>
          <button className={button}>Создать поход</button>
          {error && (
            <p role="alert" className="w-full text-sm text-red-300">
              {error}
            </p>
          )}
        </form>
      )}
      {c && (
        <>
          {index >= 0 && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2
                  className={`font-serif text-2xl ${
                    showDayFlash
                      ? "text-[#ffd6a0] drop-shadow-[0_0_10px_#d6a06f] motion-safe:animate-pulse"
                      : "text-[#f6e6d5]"
                  }`}
                >
                  Сегодня{" "}
                  <span className="font-sans text-sm text-[#cfb7a4]">
                    ({dateLabel(now)})
                  </span>
                </h2>

                <span role="status" className="text-sm text-[#e8b684]">
                  {todayComplete ? "План дня выполнен" : ""}
                </span>
              </div>
              {todayTasks.length > 0 ? (
                <TaskGroups
                  tasks={todayTasks}
                  closed={closed}
                  onToggle={toggle}
                  onRemove={removeTask}
                  taskNumbers={taskNumbers}
                />
              ) : (
                <p className={`${panel} text-sm text-[#cfb7a4]`}>
                  На сегодня задач нет.
                </p>
              )}
            </section>
          )}
          {!closed && (
            <AddCampaignTask
              key={`${c.id}:${now}`}
              dates={dates}
              now={now}
              add={(title, zone, day, focus) => {
                if (c.end >= today())
                  edit(c.id, (x) => ({
                    ...x,
                    tasks: [
                      ...x.tasks,
                      {
                        id: crypto.randomUUID(),
                        title,
                        zone,
                        day,
                        focus,
                        done: false,
                      },
                    ],
                  }));
              }}
            />
          )}
          {[...olderDays, ""].map((day) => {
            const dayTasks = tasks.filter(
              (task) => task.day === day && !isTaskPlannedForDay(task, now),
            );
            if (dayTasks.length === 0) return null;

            return (
              <section key={day || "undated"} className="space-y-3">
                <h2 className="font-serif text-2xl text-[#f6e6d5]">
                  {day ? dateLabel(day) : "Без дня"}
                </h2>

                <TaskGroups
                  tasks={dayTasks}
                  closed={closed}
                  onToggle={toggle}
                  onRemove={removeTask}
                  taskNumbers={taskNumbers}
                />
              </section>
            );
          })}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#453227] pt-5">
            <p className="font-serif italic text-[#d8bba4]">{quote}</p>
            {c.approved ? (
              <span
                key={c.id}
                className={`inline-block -rotate-3 rounded border border-accent px-3 py-1 text-xs uppercase tracking-[.18em] text-accent ${
                  stampCampaignId === c.id ? "campaign-stamp-enter" : ""
                }`}
                onAnimationEnd={() => setStampCampaignId(null)}
              >
                Утверждено
              </span>
            ) : (
              !closed && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => {
                    edit(c.id, (item) => ({ ...item, approved: true }));
                    setStampCampaignId(c.id);
                  }}
                >
                  Утвердить поход
                </button>
              )
            )}
          </footer>
        </>
      )}
      <CampaignArchive campaigns={archived} onDelete={removeCampaign} />
    </div>
  );
}
