"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { CampaignChronicle } from "./campaign-chronicle";
import { getTaskNumbers } from "@/views/campaign/task-numbers";
import { CampaignCover } from "@/widgets/campaign-cover";
import { CampaignBackdrop } from "@/widgets/campaign-backdrop";
import { getCampaignCover } from "@/entities/campaign/covers";

import {
  Campaign,
  days,
  getDefaultCompletionDay,
  isTaskPlannedForDay,
  today,
  zones,
  type Task,
  type Zone,
} from "@/entities/campaign";
import { edit, useCampaigns } from "@/features/manage-expeditions";
import {
  AddCampaignTask,
  dateLabel,
  dayOptions,
  order,
  typeOptions,
} from "@/features/add-campaign-task";

import { input, panel } from "@/shared/ui";
import { Select } from "@/shared/ui/select";
import { TaskCheckbox } from "@/shared/ui/task-checkbox";
import { TaskDoneStamp, TaskTitle } from "@/entities/campaign/ui/task-title";
import { DeleteTaskButton } from "@/entities/campaign/ui/delete-task-button";

type Row = Task & { waiting?: boolean };
export function CampaignDetail({ id }: { id: string }) {
  const c = useCampaigns().find((x) => x.id === id);
  const [now, setNow] = useState("");
  const [all, setAll] = useState(true);
  const [operationName, setOperationName] = useState("");
  const [undo, setUndo] = useState<{
    id: string;
    campaignId: string;
    title: string;
  } | null>(null);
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
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 6500);
    return () => clearTimeout(timer);
  }, [undo]);
  if (!now) return <p>Загружаем поход…</p>;
  if (!c)
    return (
      <p>
        Поход не найден.{" "}
        <Link href="/" className="text-accent">
          Вернуться в журнал
        </Link>
      </p>
    );
  if (c.end < now) {
    return (
      <div className="relative isolate flex flex-col gap-3 pb-4 sm:pt-2">
        <CampaignBackdrop coverId={c.coverId} />
        <Link
          href="/"
          className="self-start rounded-md text-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          ← Журнал кампании
        </Link>
        <CampaignChronicle key={c.id} campaign={c} />
      </div>
    );
  }
  const campaignEnd = c.end;
  const campaignId = c.id;
  const operations = c.operations ?? [];
  const dates = days(c.start, c.end),
    closed = c.end < now,
    tasks: Row[] = c.tasks;
  const plan = tasks.filter((t) => !t.waiting),
    waiting = tasks.filter((t) => t.waiting),
    done = plan.filter((t) => t.done).length;
  const taskNumbers = getTaskNumbers(plan, dates, now);
  const bars = dates.map((d) => ({
    day: d.slice(8) + "." + d.slice(5, 7),
    plan: plan.filter((t) => t.day === d).length,
    done: plan.filter((t) => t.day === d && t.done).length,
  }));
  const displayDay = (task: Row) =>
    task.done && task.completedOn ? task.completedOn : task.day;

  const datedGroups = [
    ...new Set([...dates, ...plan.map(displayDay).filter(Boolean), now]),
  ].sort();

  const visibleDays = all
    ? [
        ...datedGroups.filter((day) => day <= now).reverse(),
        ...datedGroups.filter((day) => day > now),
        "",
      ].filter(
        (day) => day === now || plan.some((task) => displayDay(task) === day),
      )
    : [now];

  const options = dayOptions(dates, now);
  function mutate(fn: (rows: Row[]) => Row[]) {
    if (!c || c.end < today()) return false;
    edit(c.id, (x) => ({ ...x, tasks: fn(x.tasks) }));
    return true;
  }
  function rows(list: Row[]) {
    const sorted = [...list].sort(
      (a, b) =>
        order.indexOf(a.zone) - order.indexOf(b.zone) ||
        Number(b.focus) - Number(a.focus),
    );

    return (
      <div className="mt-2">
        {sorted.map((task) => (
          <TaskRow
            key={task.id}
            campaignEnd={campaignEnd}
            operations={operations}
            task={task}
            number={taskNumbers.get(task.id)}
            options={options}
            closed={closed}
            now={now}
            toggleWorkedToday={() => {
              const day = today();

              mutate((tasks) =>
                tasks.map((item) => {
                  if (item.id !== task.id || item.done || item.waiting)
                    return item;

                  const workedOn = item.workedOn ?? [];

                  return {
                    ...item,
                    workedOn: workedOn.includes(day)
                      ? workedOn.filter((date) => date !== day)
                      : [...workedOn, day],
                  };
                }),
              );
            }}
            toggle={(done) => {
              const updated = mutate((tasks) =>
                tasks.map((item) =>
                  item.id === task.id
                    ? {
                        ...item,
                        done,
                        completedOn: done
                          ? (item.completedOn ?? getDefaultCompletionDay(item))
                          : undefined,
                      }
                    : item,
                ),
              );

              if (updated) {
                setUndo(
                  done
                    ? { id: task.id, campaignId: id, title: task.title }
                    : null,
                );
              }
            }}
            save={(patch) =>
              mutate((tasks) =>
                tasks.map((item) =>
                  item.id === task.id ? { ...item, ...patch } : item,
                ),
              )
            }
            remove={() =>
              mutate((tasks) => tasks.filter((item) => item.id !== task.id))
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative isolate flex flex-col gap-3 pb-4 sm:pt-2">
      <CampaignBackdrop coverId={c.coverId} />
      <Link
        href="/"
        className="self-start rounded-md text-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        ← Журнал кампании
      </Link>
      <CampaignCover {...getCampaignCover(c.coverId)}>
        <div className="max-w-md">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#dfb694]">
            {c.start > now ? "Запланированный поход" : "Текущий поход"}
          </p>

          <h1 className="font-serif text-4xl text-[#f6e6d5] [overflow-wrap:anywhere]">
            {c.name}
          </h1>

          <p className="mt-2 text-sm text-[#e6ceba]">
            {dateLabel(c.start)} — {dateLabel(c.end)}
          </p>

          <div className="mt-5 max-w-xs rounded-xl border border-[#92633d]/60 bg-[#1d1510]/90 p-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs uppercase tracking-[.15em] text-[#d6a06f]">
                Прогресс похода
              </span>
              <span className="font-serif text-xl tabular-nums text-[#f4bd8e]">
                {plan.length
                  ? `${Math.round((done / plan.length) * 100)}%`
                  : "—"}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#493126]"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-[#a66841] to-[#edbf91] motion-safe:transition-[width]"
                style={{
                  width: `${plan.length ? (done / plan.length) * 100 : 0}%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs tabular-nums text-[#e6ceba]">
              {plan.length
                ? `${done} из ${plan.length} выполнено`
                : "В плане пока нет задач"}
            </p>
          </div>
        </div>
      </CampaignCover>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${panel} min-w-0`}>
          <h2>Прогресс похода</h2>
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { value: done },
                    { value: Math.max(1, plan.length) - done },
                  ]}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={79}
                  stroke="none"
                  isAnimationActive={false}
                >
                  <Cell fill="#e5a370" />
                  <Cell fill="#4d382b" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <span className="pointer-events-none absolute inset-0 grid place-items-center text-3xl text-accent">
              {plan.length ? `${Math.round((done / plan.length) * 100)}%` : "—"}
            </span>
          </div>
          <p className="text-center">
            {done} из {plan.length} выполнено
          </p>
        </section>
        <section className={`${panel} min-w-0`}>
          <h2 className="mb-3">План и факт по дням</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars}>
                <XAxis dataKey="day" tick={{ fill: "#ddcbb9", fontSize: 11 }} />
                <YAxis allowDecimals={false} width={27} />
                <Tooltip
                  shared={false}
                  cursor={false}
                  contentStyle={{
                    background: "#261b14",
                    border: "1px solid #674835",
                    borderRadius: 12,
                  }}
                />
                <Legend />
                <Bar
                  name="План"
                  dataKey="plan"
                  fill="#a59283"
                  radius={[4, 4, 0, 0]}
                  activeBar={{ fill: "#c8b5a5" }}
                />
                <Bar
                  name="Выполнено"
                  dataKey="done"
                  fill="#e5a370"
                  radius={[4, 4, 0, 0]}
                  activeBar={{ fill: "#ffc18e" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      {!closed && (
        <AddCampaignTask
          key={`${id}:${now}`}
          dates={dates}
          now={now}
          add={(title, zone, day, focus) => {
            mutate((ts) => [
              ...ts,
              { id: crypto.randomUUID(), title, zone, day, focus, done: false },
            ]);
          }}
        />
      )}
      <div className="flex gap-2">
        {[true, false].map((mode) => (
          <button
            key={String(mode)}
            type="button"
            aria-pressed={all === mode}
            onClick={() => setAll(mode)}
            className={`rounded-xl border px-4 py-2 ${all === mode ? "border-accent bg-accent/10 text-accent" : "border-[#50392a] text-[#cfb7a4]"}`}
          >
            {mode ? "Весь поход" : "Сегодня"}
          </button>
        ))}
      </div>
      <section className={panel}>
        <h2 className="font-serif text-xl">Операции</h2>

        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();

            const name = operationName.trim();
            if (!name || campaignEnd < today()) return;

            edit(campaignId, (campaign) => ({
              ...campaign,
              operations: [
                ...(campaign.operations ?? []),
                { id: crypto.randomUUID(), name },
              ],
            }));

            setOperationName("");
          }}
        >
          <input
            className={input}
            aria-label="Название операции"
            placeholder="Готовое резюме"
            maxLength={100}
            required
            value={operationName}
            onChange={(event) => setOperationName(event.target.value)}
          />
          <button type="submit" className="text-accent">
            Создать операцию
          </button>
        </form>

        {operations.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-[#cfb7a4]">
            {operations.map((operation) => {
              const members = plan.filter(
                (task) => task.operationId === operation.id,
              );
              const completed = members.filter((task) => task.done).length;

              return (
                <li key={operation.id}>
                  {operation.name} · {completed} из {members.length}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={panel} aria-labelledby="campaign-tasks-heading">
        <h2
          id="campaign-tasks-heading"
          className="mb-5 font-serif text-2xl text-[#f6e6d5]"
        >
          Задачи похода
        </h2>

        {visibleDays.length === 0 && (
          <p className="text-sm text-[#cfb7a4]">В плане пока нет задач.</p>
        )}

        <div className="space-y-6">
          {visibleDays.map((day) => {
            const list = plan.filter((task) => {
              if (all) return displayDay(task) === day;

              if (task.done && task.completedOn) {
                return task.completedOn === day;
              }

              return isTaskPlannedForDay(task, day);
            });
            const finished = list.filter((task) => task.done);

            const label =
              day === now
                ? `Сегодня (${dateLabel(now)})`
                : day
                  ? dateLabel(day)
                  : "Без дня";

            return (
              <div key={day || "undated"}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-[#e6ceba]">
                    {label}
                  </h3>
                  <span className="text-xs tabular-nums text-[#cfb7a4]">
                    {finished.length} из {list.length}
                  </span>
                </div>

                {list.length > 0 ? (
                  rows(list)
                ) : (
                  <p className="mt-2 text-sm text-[#cfb7a4]">
                    На сегодня задач нет.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
      {waiting.length > 0 && (
        <section className={panel}>
          <h2 className="font-serif text-xl">В ожидании</h2>
          {rows(waiting)}
        </section>
      )}
      {undo?.campaignId === id && !closed && (
        <div className="fixed right-5 bottom-5 z-50 flex max-w-[90vw] items-center gap-4 rounded-xl border border-accent/40 bg-[#261b14] p-4 shadow-xl">
          <span role="status">{undo.title} · +10 XP</span>
          <button
            type="button"
            className="text-accent"
            onClick={() => {
              mutate((ts) =>
                ts.map((t) =>
                  t.id === undo.id
                    ? { ...t, done: false, completedOn: undefined }
                    : t,
                ),
              );
              setUndo(null);
            }}
          >
            Отменить
          </button>
        </div>
      )}
    </div>
  );
}
function TaskRow({
  task: t,
  number,
  campaignEnd,
  operations,
  options,
  closed,
  toggle,
  now,
  toggleWorkedToday,
  save,
  remove,
}: {
  task: Row;
  number?: number;
  campaignEnd: string;
  now: string;
  operations: NonNullable<Campaign["operations"]>;
  toggleWorkedToday: () => void;
  options: ReturnType<typeof dayOptions>;
  closed: boolean;
  toggle: (done: boolean) => void;
  save: (patch: Partial<Row>) => void;
  remove: () => void;
}) {
  const [renaming, setRenaming] = useState(false);
  const color = zones[t.zone][1];
  const workedToday = t.workedOn?.includes(now) ?? false;
  const operation = operations.find((item) => item.id === t.operationId);

  const completionOptions = [
    ...new Set([
      ...options
        .map(({ value }) => value)
        .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && value <= now),
      now,
      ...(t.completedOn ? [t.completedOn] : []),
    ]),
  ]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a))
    .map((value) => ({
      value,
      label: value === now ? `Сегодня (${dateLabel(value)})` : dateLabel(value),
    }));

  return (
    <div
      className="border-t border-[#453227] px-3 py-2"
      style={t.done ? { color, backgroundColor: `${color}19` } : undefined}
    >
      <div className="flex flex-nowrap items-start gap-2">
        <TaskCheckbox
          aria-label={`Выполнена задача: ${t.title}`}
          checked={t.done}
          disabled={closed || Boolean(t.waiting)}
          color={color}
          onChange={(event) => toggle(event.target.checked)}
        />
        {number !== undefined && (
          <span className="mt-1 min-w-6 shrink-0 text-right text-xs tabular-nums text-[#cfb7a4]">
            {number}.
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-1">
          {renaming && !closed ? (
            <form
              className="flex min-w-0 flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const title = String(
                  new FormData(e.currentTarget).get("title") ?? "",
                ).trim();
                if (title) {
                  save({ title });
                  setRenaming(false);
                }
              }}
            >
              <input
                name="title"
                defaultValue={t.title}
                maxLength={150}
                required
                aria-label="Название"
                className={input}
              />
              <button type="submit" className="text-accent">
                Сохранить
              </button>
              <button type="button" onClick={() => setRenaming(false)}>
                Отмена
              </button>
            </form>
          ) : (
            <TaskTitle
              title={t.title}
              done={t.done}
              onRename={closed ? undefined : () => setRenaming(true)}
            />
          )}
          {t.done && renaming && !closed && <TaskDoneStamp />}

          {operation && (
            <span className="text-xs text-[#d6a06f]">
              Операция: {operation.name}
            </span>
          )}

          {t.focus && !t.done && !t.waiting && (
            <span className="text-xs text-accent">★ Приоритет дня</span>
          )}
          {closed && !t.done && !t.waiting && (
            <span className="text-xs text-red-300">× Не выполнено</span>
          )}
        </div>
      </div>

      {((t.plannedThrough && t.plannedThrough !== t.day) ||
        Boolean(t.workedOn?.length) ||
        Boolean(t.done && t.completedOn)) && (
        <p className="mt-1 ml-12 text-xs text-[#cfb7a4]">
          {[
            t.day && t.plannedThrough && t.plannedThrough !== t.day
              ? `План: ${dateLabel(t.day)} — ${dateLabel(t.plannedThrough)}`
              : null,
            t.workedOn?.length
              ? `Работал: ${[...t.workedOn].sort().map(dateLabel).join(", ")}`
              : null,
            t.done && t.completedOn
              ? `Завершено: ${dateLabel(t.completedOn)}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      {!closed && (
        <details className="ml-12 text-sm">
          <summary className="cursor-pointer text-[#cfb7a4]">Действия</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Select
              label="Тип"
              value={t.zone}
              options={typeOptions}
              onChange={(v) => save({ zone: v as Zone })}
            />
            <Select
              label="Первый день"
              value={t.day || "undated"}
              options={options}
              onChange={(value) => {
                const day = value === "undated" ? "" : value;

                save({
                  day,
                  plannedThrough:
                    day && t.plannedThrough && t.plannedThrough >= day
                      ? t.plannedThrough
                      : undefined,
                  waiting: false,
                });
              }}
            />

            {t.day && !t.waiting && (
              <Select
                label="Последний день"
                value={t.plannedThrough || "single"}
                options={[
                  { value: "single", label: "Только первый день" },
                  ...options.filter(
                    ({ value }) =>
                      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
                      value > t.day &&
                      value <= campaignEnd,
                  ),
                ]}
                onChange={(value) =>
                  save({
                    plannedThrough: value === "single" ? undefined : value,
                  })
                }
              />
            )}

            {t.done && (
              <Select
                label="Дата выполнения"
                value={t.completedOn ?? "unknown"}
                options={[
                  { value: "unknown", label: "Дата не указана" },
                  ...completionOptions,
                ]}
                onChange={(value) =>
                  save({ completedOn: value === "unknown" ? undefined : value })
                }
              />
            )}

            {operations.length > 0 && (
              <Select
                label="Операция"
                value={operation?.id ?? "none"}
                options={[
                  { value: "none", label: "Без операции" },
                  ...operations.map(({ id, name }) => ({
                    value: id,
                    label: name,
                  })),
                ]}
                onChange={(value) =>
                  save({ operationId: value === "none" ? undefined : value })
                }
              />
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-3">
            {!t.done && !t.waiting && (
              <button
                type="button"
                aria-pressed={workedToday}
                onClick={toggleWorkedToday}
                className={workedToday ? "text-accent" : "text-[#cfb7a4]"}
              >
                {workedToday ? "Убрать отметку за сегодня" : "Работал сегодня"}
              </button>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#cfb7a4]">
              <input
                type="checkbox"
                checked={t.includeInReport === true}
                onChange={(event) =>
                  save({ includeInReport: event.target.checked })
                }
              />
              В итоги похода
            </label>
            <button type="button" onClick={() => save({ focus: !t.focus })}>
              {t.focus ? "Убрать приоритет" : "В приоритет дня"}
            </button>
            {!t.done && (
              <button
                type="button"
                onClick={() => save({ waiting: !t.waiting })}
              >
                {t.waiting ? "Вернуть в план" : "В ожидание"}
              </button>
            )}
            <DeleteTaskButton title={t.title} onConfirm={remove} />
          </div>
        </details>
      )}
    </div>
  );
}
