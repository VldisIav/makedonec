"use client";
import { zones, type Task, type Zone } from "@/entities/campaign";
import { TaskCheckbox } from "@/shared/ui/task-checkbox";
import { TaskTitle } from "@/entities/campaign/ui/task-title";
import { DeleteTaskButton } from "@/entities/campaign/ui/delete-task-button";

export const order: Zone[] = ["purple", "red", "gray", "green"];
export function sortZoneTasks(tasks: Task[], zone: Zone) {
  return tasks
    .filter((task) => task.zone === zone)
    .sort(
      (a, b) => Number(b.focus) - Number(a.focus) || a.day.localeCompare(b.day),
    );
}

export const labels: Record<Zone, string> = {
  purple: "Фиолетовая",
  red: "Красная",
  gray: "Серая",
  green: "Зелёная",
};
const formatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
export const dateLabel = (date: string) =>
  formatter.format(new Date(`${date}T00:00:00Z`));

export function TaskGroups({
  tasks,
  closed,
  onToggle,
  onRemove,
  taskNumbers,
}: {
  tasks: Task[];
  closed: boolean;
  onToggle: (id: string, done: boolean) => void;
  onRemove?: (id: string) => void;
  taskNumbers?: ReadonlyMap<string, number>;
}) {
  return (
    <div className="grid gap-3">
      {order.map((zone) => {
        const rows = sortZoneTasks(tasks, zone);
        if (!rows.length) return null;
        const color = zones[zone][1];
        return (
          <section
            key={zone}
            className="overflow-hidden rounded-xl border bg-[#1d1510]"
            style={{ borderColor: `${color}40` }}
          >
            <h3
              className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-xs font-semibold uppercase tracking-[.14em]"
              style={{
                color,
                backgroundColor: `${color}13`,
                borderColor: `${color}26`,
              }}
            >
              <span>{labels[zone]}</span>
              <span className="tabular-nums">
                {rows.filter((task) => task.done).length}/{rows.length}
              </span>
            </h3>
            <ul className="divide-y divide-[#392a20]">
              {rows.map((task) => (
                <li
                  key={task.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 border-l-2 px-4 py-3 transition-colors"
                  style={{
                    borderLeftColor: task.done ? color : "transparent",
                    backgroundColor: task.done ? `${color}19` : undefined,
                  }}
                >
                  <label
                    className={`flex min-w-0 flex-1 items-center gap-2 ${
                      closed ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    <TaskCheckbox
                      checked={task.done}
                      disabled={closed}
                      color={color}
                      onChange={(event) =>
                        onToggle(task.id, event.target.checked)
                      }
                    />
                    {taskNumbers?.has(task.id) && (
                      <span
                        aria-hidden="true"
                        className="min-w-6 shrink-0 text-right text-xs tabular-nums text-[#cfb7a4]"
                      >
                        {taskNumbers.get(task.id)}.
                      </span>
                    )}
                    <span
                      className="min-w-0"
                      style={{ color: task.done ? color : "#f4e7dc" }}
                    >
                      <TaskTitle title={task.title} done={task.done} />
                    </span>
                  </label>
                  {!closed && onRemove && (
                    <DeleteTaskButton
                      title={task.title}
                      onConfirm={() => onRemove(task.id)}
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#e6a297] hover:bg-[#e2968b]/10 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-[#e6a297]"
                    />
                  )}

                  {!task.done &&
                    (closed ? (
                      <span className="text-xs text-[#e2968b]">
                        × Не выполнено
                      </span>
                    ) : task.focus ? (
                      <span className="text-xs text-[#e1b48c]">★ Важно</span>
                    ) : null)}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
