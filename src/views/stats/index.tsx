"use client";
import { useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { isPlanned } from "@/entities/campaign/plan";
import { days, today } from "@/entities/campaign";
import { useCampaigns } from "@/features/manage-expeditions";
import { Heading, input, panel } from "@/shared/ui";
import { DayStatistics } from "@/widgets/day-statistics";
import { TaskDoneStamp } from "@/entities/campaign/ui/task-title";

export function Stats() {
  const campaigns = useCampaigns();

  const items = campaigns.map((campaign) => ({
    ...campaign,
    tasks: campaign.tasks.filter(isPlanned),
  }));

  const [id, setId] = useState("");
  const [mode, setMode] = useState("Поход");
  const [date, setDate] = useState("");
  const c =
    items.find((x) => x.id === id) ??
    items.find((x) => x.start <= today() && x.end >= today()) ??
    items[0];
  const allDays = c ? days(c.start, c.end) : [];
  const day = allDays.includes(date)
    ? date
    : allDays.includes(today())
      ? today()
      : allDays[0];
  const tasks =
    mode === "Общая"
      ? items.flatMap((x) => x.tasks)
      : (c?.tasks.filter((t) => mode !== "День" || t.day === day) ?? []);
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : null;

  const bars =
    mode === "Общая"
      ? items.map((x) => ({
          label: x.name,
          plan: x.tasks.length,
          done: x.tasks.filter((t) => t.done).length,
        }))
      : allDays.map((d) => ({
          label: d.slice(8) + "." + d.slice(5, 7),
          plan: c!.tasks.filter((t) => t.day === d).length,
          done: c!.tasks.filter((t) => t.day === d && t.done).length,
        }));
  return (
    <>
      <Heading label="Кампания / Отчёт">Статистика</Heading>

      <div className="space-y-5 pb-6">
        <div className="flex flex-wrap gap-3">
          {["Общая", "Поход", "День"].map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              className={`rounded-lg border px-3 py-2 ${mode === m ? "border-accent text-accent" : "border-stone-700"}`}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
          {c && mode !== "Общая" && (
            <select
              aria-label="Поход"
              className={input}
              value={c.id}
              onChange={(e) => {
                setId(e.target.value);
                setDate("");
              }}
            >
              {items.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
          {c && mode === "День" && (
            <select
              aria-label="День"
              className={input}
              value={day}
              onChange={(e) => setDate(e.target.value)}
            >
              {allDays.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          )}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={panel}>
            <h2 className="text-xl">Выполнение плана</h2>
            <div className="relative h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      tasks.length
                        ? [{ value: done }, { value: tasks.length - done }]
                        : [{ value: 0 }, { value: 1 }]
                    }
                    dataKey="value"
                    innerRadius={69}
                    outerRadius={87}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    <Cell fill="#d6a06f" />
                    <Cell fill="#49392e" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <p className="pointer-events-none absolute inset-0 grid place-items-center text-4xl text-accent">
                {pct === null ? "—" : `${pct}%`}
              </p>
            </div>
            <p className="text-center">
              {done} из {tasks.length} выполнено
            </p>
          </section>
          {mode !== "День" && bars.length > 0 && (
            <section className={panel}>
              <h2 className="mb-4 text-xl">
                {mode === "Поход" ? "План и факт по дням" : "Сравнение походов"}
              </h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bars}>
                    <CartesianGrid stroke="#3c3027" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#ddcbb9", fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#ddcbb9", fontSize: 12 }}
                      width={30}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#231c17",
                        borderColor: "#3c3027",
                      }}
                    />
                    <Legend />
                    <Bar
                      name="План"
                      dataKey="plan"
                      fill="#a49486"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      name="Выполнено"
                      dataKey="done"
                      fill="#d6a06f"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
        </div>

        {tasks.length > 0 && (
          <section className={panel}>
            <h2 className="mb-3 text-xl">Задачи</h2>
            <ol className="space-y-2.5">
              {tasks.map((t, index) => (
                <li
                  key={t.id}
                  className={`grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1.5 rounded-xl border px-3 py-2.5 sm:grid-cols-[1.75rem_minmax(0,1fr)_auto] ${
                    t.done
                      ? "border-[#453227] bg-[#1b1511] text-[#cbb5a4]"
                      : "border-[#805638] bg-[#302017] text-[#f6e6d5] transition-colors hover:border-[#a67852] hover:bg-[#38251b]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="text-right tabular-nums text-[#cfb7a4]"
                  >
                    {index + 1}.
                  </span>

                  <span
                    className={`min-w-0 [overflow-wrap:anywhere] ${
                      t.done ? "line-through decoration-current/50" : ""
                    }`}
                  >
                    {t.title}
                  </span>

                  <span className="col-start-2 justify-self-start sm:col-start-3 sm:justify-self-end">
                    {t.done ? (
                      <span className="text-[#d6a06f]">
                        <TaskDoneStamp />
                      </span>
                    ) : (
                      <span className="inline-block rounded border border-[#92633d] px-2 py-0.5 text-[10px] uppercase tracking-widest text-[#f0c7a5]">
                        Не выполнено
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <DayStatistics />
      </div>
    </>
  );
}
