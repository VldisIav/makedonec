import type { Task } from "@/entities/campaign";

type ChronicleTask = Task & { waiting?: boolean };

export function getChronicleTasks(tasks: readonly ChronicleTask[]) {
  return [...tasks]
    .sort((a, b) => {
      if (!a.day) return b.day ? 1 : 0;
      if (!b.day) return -1;
      return a.day.localeCompare(b.day);
    })
    .map((task, index) => {
      const status = task.waiting
        ? "waiting"
        : task.done
          ? "done"
          : "unfinished";

      const statusLabel =
        status === "waiting"
          ? "В ожидании"
          : status === "done"
            ? "Выполнено"
            : "Не выполнено";

      return { task, number: index + 1, status, statusLabel };
    });
}
