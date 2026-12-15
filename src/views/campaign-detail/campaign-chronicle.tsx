"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { today, type Task } from "@/entities/campaign";
import { dateLabel } from "@/features/add-campaign-task";
import { change, useCampaigns } from "@/features/manage-expeditions";
import { button, input, panel } from "@/shared/ui";
import { downloadCampaignReport } from "./download-campaign-report";
import { TaskDoneStamp } from "@/entities/campaign/ui/task-title";
import { getChronicleTasks } from "./chronicle-tasks";

type ChronicleTask = Task & { waiting?: boolean };

type Props = {
  campaign: {
    name: string;
    start: string;
    end: string;
    tasks: ChronicleTask[];
  };
};

export function CampaignChronicle({ campaign }: Props) {
  const campaigns = useCampaigns();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [newCampaignId, setNewCampaignId] = useState("");

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  async function handleDownload() {
    if (exporting) return;

    setExporting(true);
    setExportError("");

    try {
      await downloadCampaignReport(campaign);
    } catch (error) {
      console.error("Не удалось подготовить отчёт похода", error);
      setExportError(
        "Не удалось скачать PDF. Попробуй ещё раз или нажми «Печать».",
      );
    } finally {
      setExporting(false);
    }
  }

  const plan = campaign.tasks.filter((task) => !task.waiting);
  const completed = plan.filter((task) => task.done).length;

  const unfinished = campaign.tasks.filter((task) => !task.done);
  const rows = getChronicleTasks(campaign.tasks);
  const percent = plan.length
    ? `${Math.round((completed / plan.length) * 100)}%`
    : "—";

  function createNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newCampaignId || unfinished.length === 0) return;

    const data = new FormData(event.currentTarget);
    const currentDay = today();
    const name = String(data.get("name") ?? "").trim();
    const start = String(data.get("start") ?? "");
    const end = String(data.get("end") ?? "");

    if (
      !name ||
      !start ||
      !end ||
      start < currentDay ||
      end < start ||
      Date.parse(end) - Date.parse(start) > 365 * 86_400_000
    ) {
      setError(
        "Укажи название и период до 366 дней, начиная не раньше сегодня.",
      );
      return;
    }

    if (campaigns.some((item) => item.start <= end && item.end >= start)) {
      setError("Даты пересекаются с другим походом.");
      return;
    }

    const accepted = window.confirm(
      `Скопировать ${unfinished.length} задач в поход «${name}»? ` +
        "В старом походе ничего не изменится.",
    );

    if (!accepted) return;

    const id = crypto.randomUUID();
    const tasks: ChronicleTask[] = unfinished.map((task) => ({
      id: crypto.randomUUID(),
      title: task.title,
      zone: task.zone,
      day: "",
      done: false,
      focus: false,
      waiting: false,
    }));

    change((items) => [
      { id, name, start, end, approved: false, tasks },
      ...items,
    ]);

    setNewCampaignId(id);
    setCreating(false);
    setError("");
  }

  return (
    <section className="space-y-4">
      <article
        id="campaign-print-report"
        className={`${panel} space-y-6 border-[#674835]`}
      >
        <header>
          <p className="text-xs uppercase tracking-[.22em] text-[#d6a06f]">
            Хроника похода
          </p>
          <h1 className="mt-2 font-serif text-4xl [overflow-wrap:anywhere]">
            {campaign.name}
          </h1>
          <p className="mt-2 text-sm text-[#cfb7a4]">
            <time dateTime={campaign.start}>{dateLabel(campaign.start)}</time>
            {" — "}
            <time dateTime={campaign.end}>{dateLabel(campaign.end)}</time>
          </p>
          <p className="mt-4 tabular-nums text-[#f4bd8e]">
            {completed} из {plan.length} выполнено · {percent}
          </p>
        </header>

        <div className="campaign-report-stamp mx-auto grid size-40 -rotate-6 place-items-center rounded-full border-2 border-[#b77b51] p-2 text-[#d6a06f]">
          <div className="grid size-full place-content-center gap-1 rounded-full border border-current text-center">
            <span className="text-[10px] uppercase tracking-[.2em]">
              Журнал кампании
            </span>
            <span className="font-serif text-lg uppercase tracking-wider">
              Завершено
            </span>
            <span className="text-[10px] uppercase tracking-[.2em]">
              Makedonec
            </span>
          </div>
        </div>

        <section aria-labelledby="chronicle-tasks-heading">
          <h2 id="chronicle-tasks-heading" className="font-serif text-xl">
            Список задач
          </h2>

          {rows.length ? (
            <ol className="mt-3 space-y-2">
              {rows.map(({ task, number, status, statusLabel }) => (
                <li
                  key={task.id}
                  className={`grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-xl border px-3 py-2.5 sm:grid-cols-[2rem_minmax(0,1fr)_auto] print:grid-cols-[2rem_minmax(0,1fr)_auto] print:border-[#d8c7b8] print:bg-transparent ${
                    status === "done"
                      ? "border-[#453227] bg-[#1b1511] text-[#cbb5a4]"
                      : status === "waiting"
                        ? "border-[#453227] bg-[#1d1510] text-[#cfb7a4]"
                        : "border-[#805638] bg-[#302017] text-[#f6e6d5]"
                  }`}
                >
                  <span aria-hidden="true" className="text-right tabular-nums">
                    {number}.
                  </span>

                  <span
                    className={`min-w-0 [overflow-wrap:anywhere] ${
                      status === "done"
                        ? "line-through decoration-current/50"
                        : ""
                    }`}
                  >
                    {task.title}
                  </span>

                  <span className="col-start-2 justify-self-start sm:col-start-3 sm:justify-self-end print:col-start-3 print:justify-self-end">
                    {status === "done" ? (
                      <span className="text-[#d6a06f]">
                        <TaskDoneStamp />
                      </span>
                    ) : (
                      <span
                        className={`inline-block rounded border border-current px-2 py-0.5 text-[10px] uppercase tracking-widest ${
                          status === "waiting"
                            ? "text-[#bda48e]"
                            : "text-[#f0c7a5]"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-[#cfb7a4]">
              В этом походе не было задач.
            </p>
          )}
        </section>
      </article>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={`${button} disabled:cursor-wait disabled:opacity-60`}
          disabled={exporting}
          onClick={handleDownload}
        >
          {exporting ? "Готовим PDF…" : "Скачать отчёт A4"}
        </button>

        <button
          type="button"
          className="cursor-pointer rounded-xl border border-[#674835] px-4 py-2 text-sm text-[#f0c7a5] hover:bg-[#35241a]"
          onClick={() => window.print()}
        >
          Печать
        </button>

        {exportError && (
          <p role="alert" className="basis-full text-sm text-red-300">
            {exportError}
          </p>
        )}
        {unfinished.length > 0 && !newCampaignId && (
          <button
            type="button"
            aria-expanded={creating}
            className="rounded-xl border border-[#674835] px-4 py-2 text-sm text-[#f0c7a5] hover:bg-[#35241a]"
            onClick={() => {
              setCreating((value) => !value);
              setError("");
            }}
          >
            {creating ? "Отмена" : "Перенести незакрытые в новый поход"}
          </button>
        )}

        {newCampaignId && (
          <Link
            href={`/campaigns/${newCampaignId}`}
            className="text-sm text-accent hover:underline"
          >
            Задачи скопированы · Открыть новый поход →
          </Link>
        )}
      </div>

      {creating && (
        <form onSubmit={createNext} className={`${panel} grid gap-3`}>
          <p className="text-sm text-[#cfb7a4]">
            Будет создан новый поход. Незакрытые задачи попадут в «Без дня»,
            включая задачи из ожидания. Старый отчёт останется без изменений.
          </p>

          <label className="grid gap-1 text-sm">
            Название похода
            <input name="name" required maxLength={100} className={input} />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Начало
              <input name="start" type="date" required className={input} />
            </label>
            <label className="grid gap-1 text-sm">
              Конец
              <input name="end" type="date" required className={input} />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}

          <button type="submit" className={`${button} justify-self-start`}>
            Создать поход и скопировать задачи
          </button>
        </form>
      )}
    </section>
  );
}
